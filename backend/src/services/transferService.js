const Transfer = require('../models/Transfer');
const Asset = require('../models/Asset');
const Nominee = require('../models/Nominee');
const { evaluateUser } = require('./riskService');
const { recordTransfer } = require('./blockchainService');
const { sendEmail } = require('./emailService');
const { setState } = require('./inactivityService');
const { ApiError } = require('../utils/ApiError');

const STEPS = [
  { key: 'INACTIVITY_DETECTED', label: 'Inactivity Detected' },
  { key: 'USER_VERIFICATION', label: 'User Verification' },
  { key: 'NOMINEE_VERIFICATION', label: 'Nominee Verification' },
  { key: 'RISK_EVALUATION', label: 'Ethical Risk Evaluation' },
  { key: 'TRANSFER_APPROVED', label: 'Transfer Approved' },
  { key: 'TRANSFER_PENDING', label: 'Transfer Pending' },
  { key: 'BLOCKCHAIN_RECORD', label: 'Blockchain Record Created' },
  { key: 'TRANSFER_COMPLETED', label: 'Transfer Completed' },
];

const markStep = (transfer, key, status = 'DONE') => {
  const step = transfer.steps.find((s) => s.key === key);
  if (step) {
    step.status = status;
    step.at = new Date();
  }
};

/** Starts the transfer workflow for every registered asset of a user. */
async function startTransfers(user) {
  const [assets, nominee] = await Promise.all([
    Asset.find({ user: user._id }),
    Nominee.findOne({ user: user._id }),
  ]);
  if (!assets.length) throw new ApiError(400, 'No digital assets registered for transfer');
  if (!nominee) throw new ApiError(400, 'No nominee registered for this account');

  const evaluation = await evaluateUser(user);
  const approved = evaluation.ethical.decision === 'TRANSFER_APPROVED';

  const created = [];
  for (const asset of assets) {
    const existing = await Transfer.findOne({ asset: asset._id, status: { $in: ['PENDING', 'APPROVED', 'COMPLETED'] } });
    if (existing) {
      created.push(existing);
      continue;
    }
    const transfer = await Transfer.create({
      user: user._id,
      asset: asset._id,
      assetName: asset.name,
      previousOwner: `${user.name} <${user.email}>`,
      nomineeName: nominee.name,
      nomineeEmail: nominee.email,
      status: approved ? 'PENDING' : 'BLOCKED',
      riskEvaluation: evaluation._id,
      steps: STEPS.map((s) => ({ ...s, status: 'PENDING' })),
    });

    markStep(transfer, 'INACTIVITY_DETECTED');
    markStep(transfer, 'USER_VERIFICATION');
    markStep(transfer, 'NOMINEE_VERIFICATION', nominee.verificationStatus === 'VERIFIED' ? 'DONE' : 'BLOCKED');
    markStep(transfer, 'RISK_EVALUATION');
    markStep(transfer, 'TRANSFER_APPROVED', approved ? 'DONE' : 'BLOCKED');
    markStep(transfer, 'TRANSFER_PENDING', approved ? 'DONE' : 'BLOCKED');
    await transfer.save();

    if (approved) {
      asset.transferStatus = 'PENDING';
      await asset.save();
    }
    created.push(transfer);
  }

  if (approved) await setState(user, 'TRANSFER_PENDING', 'SYSTEM', 'Transfer workflow started');
  return { transfers: created, evaluation, approved };
}

/** Generates the simulated blockchain record and completes a transfer. */
async function completeTransfer(user, transferId) {
  const transfer = await Transfer.findOne({ _id: transferId, user: user._id });
  if (!transfer) throw new ApiError(404, 'Transfer not found');
  if (transfer.status === 'BLOCKED') throw new ApiError(400, 'Transfer is blocked by the ethical risk evaluation');
  if (transfer.status === 'COMPLETED') return transfer;

  const tx = await recordTransfer({ user, transfer });
  transfer.blockchainTransaction = tx._id;
  transfer.status = 'COMPLETED';
  markStep(transfer, 'BLOCKCHAIN_RECORD');
  markStep(transfer, 'TRANSFER_COMPLETED');
  await transfer.save();

  await Asset.findByIdAndUpdate(transfer.asset, { transferStatus: 'COMPLETED' });
  await sendEmail({
    user,
    type: 'ASSET_TRANSFER_NOTIFICATION',
    recipient: transfer.nomineeEmail,
    context: { nomineeName: transfer.nomineeName, assetName: transfer.assetName, transactionId: tx.transactionId },
  });

  const remaining = await Transfer.countDocuments({ user: user._id, status: { $in: ['PENDING', 'APPROVED'] } });
  if (remaining === 0) await setState(user, 'TRANSFER_COMPLETED', 'SYSTEM', 'All transfers completed');

  return transfer;
}

module.exports = { startTransfers, completeTransfer, STEPS };
