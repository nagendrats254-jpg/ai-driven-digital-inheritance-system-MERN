const { asyncHandler, ApiError } = require('../utils/ApiError');
const RiskEvaluation = require('../models/RiskEvaluation');
const User = require('../models/User');
const { evaluateUser } = require('../services/riskService');

/** Live (non-persisted) score for dashboards. */
const preview = asyncHandler(async (req, res) => {
  const data = await evaluateUser(req.user, { persist: false });
  res.json({ success: true, data });
});

const evaluate = asyncHandler(async (req, res) => {
  const evaluation = await evaluateUser(req.user);
  res.status(201).json({ success: true, data: evaluation });
});

const history = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (req.user.role !== 'ADMIN' && String(req.user._id) !== userId) throw new ApiError(403, 'Forbidden');
  const target = String(req.user._id) === userId ? req.user : await User.findById(userId);
  if (!target) throw new ApiError(404, 'User not found');
  const [current, evaluations] = await Promise.all([
    evaluateUser(target, { persist: false }),
    RiskEvaluation.find({ user: userId }).sort('-createdAt').limit(20),
  ]);
  res.json({ success: true, data: { current, evaluations } });
});

module.exports = { preview, evaluate, history };
