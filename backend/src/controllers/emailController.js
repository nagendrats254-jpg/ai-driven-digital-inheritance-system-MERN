const { z } = require('zod');
const EmailEvent = require('../models/EmailEvent');
const { EMAIL_TYPES } = require('../models/EmailEvent');
const { asyncHandler } = require('../utils/ApiError');
const { sendEmail } = require('../services/emailService');
const Nominee = require('../models/Nominee');

const simulateSchema = z.object({
  type: z.enum(EMAIL_TYPES),
  recipient: z.string().trim().email().optional(),
});

const listEvents = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' && req.query.all === 'true' ? {} : { user: req.user._id };
  const events = await EmailEvent.find(filter).populate('user', 'name email').sort('-createdAt').limit(100);
  res.json({ success: true, data: events });
});

const simulate = asyncHandler(async (req, res) => {
  const nominee = await Nominee.findOne({ user: req.user._id });
  const recipient = req.body.recipient || (req.body.type.startsWith('NOMINEE') ? nominee?.email : req.user.email) || req.user.email;
  const event = await sendEmail({
    user: req.user,
    type: req.body.type,
    recipient,
    context: {
      nomineeName: nominee?.name || 'Nominee',
      assetName: 'Registered Digital Asset',
      transactionId: 'TX-SIMULATED',
      lastActivity: new Date(req.user.lastActivityAt).toLocaleString(),
      inactiveForMinutes: 0,
    },
  });
  res.status(201).json({ success: true, data: event, message: 'Email notification generated (Prototype Mode)' });
});

module.exports = { listEvents, simulate, simulateSchema, EMAIL_TYPES };
