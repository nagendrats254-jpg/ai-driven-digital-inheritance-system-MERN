const { z } = require('zod');
const BlockchainTransaction = require('../models/BlockchainTransaction');
const Transfer = require('../models/Transfer');
const { asyncHandler, ApiError } = require('../utils/ApiError');
const { recordTransfer } = require('../services/blockchainService');

const simulateSchema = z.object({ transferId: z.string().min(1) });

const list = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' && req.query.all === 'true' ? {} : { user: req.user._id };
  const txs = await BlockchainTransaction.find(filter).populate('user', 'name email').sort('-createdAt');
  res.json({ success: true, data: txs });
});

/** Blockchain Transaction Simulation: creates a record without touching a real chain. */
const simulate = asyncHandler(async (req, res) => {
  const transfer = await Transfer.findOne({ _id: req.body.transferId, user: req.user._id });
  if (!transfer) throw new ApiError(404, 'Transfer not found');
  const tx = await recordTransfer({ user: req.user, transfer });
  transfer.blockchainTransaction = tx._id;
  const step = transfer.steps.find((s) => s.key === 'BLOCKCHAIN_RECORD');
  if (step) { step.status = 'DONE'; step.at = new Date(); }
  await transfer.save();
  res.status(201).json({ success: true, data: tx, message: 'Blockchain Transaction Simulation created' });
});

module.exports = { list, simulate, simulateSchema };
