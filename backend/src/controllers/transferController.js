const { z } = require('zod');
const Transfer = require('../models/Transfer');
const { asyncHandler } = require('../utils/ApiError');
const { startTransfers, completeTransfer } = require('../services/transferService');

const completeSchema = z.object({ transferId: z.string().min(1) });

const list = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' && req.query.all === 'true' ? {} : { user: req.user._id };
  const transfers = await Transfer.find(filter)
    .populate('riskEvaluation')
    .populate('blockchainTransaction')
    .populate('user', 'name email')
    .sort('-createdAt');
  res.json({ success: true, data: transfers });
});

const start = asyncHandler(async (req, res) => {
  const result = await startTransfers(req.user);
  res.status(201).json({
    success: true,
    data: result,
    message: result.approved ? 'Transfer workflow started' : 'Transfer blocked by ethical risk evaluation',
  });
});

const complete = asyncHandler(async (req, res) => {
  const transfer = await completeTransfer(req.user, req.body.transferId);
  res.json({ success: true, data: transfer, message: 'Transfer completed (Blockchain Transaction Simulation)' });
});

module.exports = { list, start, complete, completeSchema };
