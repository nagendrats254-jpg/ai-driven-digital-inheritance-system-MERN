const { z } = require('zod');
const Nominee = require('../models/Nominee');
const { ApiError, asyncHandler } = require('../utils/ApiError');
const { sendEmail } = require('../services/emailService');

const nomineeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(20).optional().default(''),
  relationship: z.string().trim().max(50).optional().default(''),
});

const get = asyncHandler(async (req, res) => {
  const nominee = await Nominee.findOne({ user: req.user._id });
  res.json({ success: true, data: nominee });
});

const upsert = asyncHandler(async (req, res) => {
  const existing = await Nominee.findOne({ user: req.user._id });
  let nominee;
  if (existing) {
    Object.assign(existing, req.body);
    if (existing.isModified('email')) {
      existing.verificationStatus = 'PENDING';
      existing.verifiedAt = null;
    }
    nominee = await existing.save();
  } else {
    nominee = await Nominee.create({ ...req.body, user: req.user._id });
    await sendEmail({ user: req.user, type: 'NOMINEE_NOTIFICATION', recipient: nominee.email, context: { nomineeName: nominee.name } });
  }
  res.status(existing ? 200 : 201).json({ success: true, data: nominee });
});

/** Prototype Simulation: nominee identity verification is approved in-app. */
const verify = asyncHandler(async (req, res) => {
  const nominee = await Nominee.findOne({ user: req.user._id });
  if (!nominee) throw new ApiError(404, 'No nominee registered');
  nominee.verificationStatus = 'VERIFIED';
  nominee.verifiedAt = new Date();
  await nominee.save();
  res.json({ success: true, data: nominee, message: 'Nominee verified (Prototype Simulation)' });
});

module.exports = { get, upsert, verify, nomineeSchema };
