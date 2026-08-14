const { asyncHandler } = require('../utils/ApiError');
const User = require('../models/User');
const Asset = require('../models/Asset');
const Nominee = require('../models/Nominee');
const InactivityEvent = require('../models/InactivityEvent');
const EmailEvent = require('../models/EmailEvent');
const Transfer = require('../models/Transfer');
const RiskEvaluation = require('../models/RiskEvaluation');
const BlockchainTransaction = require('../models/BlockchainTransaction');

const stats = asyncHandler(async (_req, res) => {
  const [users, assets, activeUsers, inactiveUsers, pendingTransfers, completedTransfers, riskAlerts, emails] =
    await Promise.all([
      User.countDocuments(),
      Asset.countDocuments(),
      User.countDocuments({ inactivityState: 'ACTIVE' }),
      User.countDocuments({ inactivityState: { $in: ['INACTIVE', 'FINAL_VERIFICATION', 'WARNING_SENT'] } }),
      Transfer.countDocuments({ status: { $in: ['PENDING', 'APPROVED'] } }),
      Transfer.countDocuments({ status: 'COMPLETED' }),
      RiskEvaluation.countDocuments({ riskLevel: 'HIGH' }),
      EmailEvent.countDocuments(),
    ]);
  res.json({
    success: true,
    data: { users, assets, activeUsers, inactiveUsers, pendingTransfers, completedTransfers, riskAlerts, simulatedEmails: emails },
  });
});

const users = asyncHandler(async (_req, res) => {
  const list = await User.find().sort('-createdAt').limit(200);
  const withCounts = await Promise.all(
    list.map(async (u) => ({
      ...u.toSafeJSON(),
      assetCount: await Asset.countDocuments({ user: u._id }),
      nominee: await Nominee.findOne({ user: u._id }).select('name verificationStatus'),
    }))
  );
  res.json({ success: true, data: withCounts });
});

const events = asyncHandler(async (_req, res) => {
  const [inactivityEvents, emailEvents, riskEvaluations, blockchainTransactions] = await Promise.all([
    InactivityEvent.find().populate('user', 'name email').sort('-createdAt').limit(100),
    EmailEvent.find().populate('user', 'name email').sort('-createdAt').limit(100),
    RiskEvaluation.find().populate('user', 'name email').sort('-createdAt').limit(100),
    BlockchainTransaction.find().populate('user', 'name email').sort('-createdAt').limit(100),
  ]);
  res.json({ success: true, data: { inactivityEvents, emailEvents, riskEvaluations, blockchainTransactions } });
});

const transfers = asyncHandler(async (_req, res) => {
  const list = await Transfer.find()
    .populate('user', 'name email')
    .populate('riskEvaluation')
    .populate('blockchainTransaction')
    .sort('-createdAt')
    .limit(200);
  res.json({ success: true, data: list });
});

module.exports = { stats, users, events, transfers };
