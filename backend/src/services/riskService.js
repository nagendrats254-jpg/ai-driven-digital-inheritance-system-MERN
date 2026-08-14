const RiskEvaluation = require('../models/RiskEvaluation');
const Asset = require('../models/Asset');
const Nominee = require('../models/Nominee');

/**
 * Prototype AI / Risk Evaluation Module.
 * This is an explainable, feature-weighted rule-based scorer — NOT a trained ML
 * model. It is intentionally modular so a real model (or a Python microservice)
 * can replace `computeActivityScore` without touching controllers or the UI.
 */
function computeActivityScore(features) {
  const { inactiveForMinutes, loginCount, actionCount, nomineeVerified, assetCount } = features;

  let score = 100;
  // Inactivity is the dominant signal.
  score -= Math.min(60, inactiveForMinutes * 4);
  // Engagement signals recover part of the score.
  score += Math.min(15, loginCount * 3);
  score += Math.min(15, actionCount);
  if (nomineeVerified) score += 5;
  if (assetCount === 0) score -= 5;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function riskLevelFor(score) {
  if (score <= 30) return 'HIGH';
  if (score <= 60) return 'MEDIUM';
  return 'LOW';
}

async function buildFeatures(user) {
  const [assetCount, nominee] = await Promise.all([
    Asset.countDocuments({ user: user._id }),
    Nominee.findOne({ user: user._id }),
  ]);
  const inactiveForMinutes = Math.floor((Date.now() - new Date(user.lastActivityAt).getTime()) / 60000);
  return {
    inactiveForMinutes,
    loginCount: user.loginCount,
    actionCount: user.actionCount,
    nomineeVerified: nominee?.verificationStatus === 'VERIFIED',
    assetCount,
    inactivityState: user.inactivityState,
  };
}

/** Ethical Risk Evaluation: decides whether a transfer may proceed, with reasons. */
function evaluateEthics(user, features, riskLevel) {
  const userInactive = ['INACTIVE', 'TRANSFER_PENDING', 'TRANSFER_COMPLETED'].includes(user.inactivityState);
  const verificationCompleted = ['FINAL_VERIFICATION', 'INACTIVE', 'TRANSFER_PENDING', 'TRANSFER_COMPLETED'].includes(
    user.inactivityState
  );
  const reasons = [];

  if (!userInactive) reasons.push('User is not confirmed inactive — transfer must not begin while the owner is active.');
  if (!features.nomineeVerified) reasons.push('Nominee is not verified — beneficiary identity is unconfirmed.');
  if (!features.assetCount) reasons.push('No digital assets are registered for transfer.');
  if (!verificationCompleted) reasons.push('Required verification stages have not been completed.');
  if (riskLevel === 'LOW' && userInactive) reasons.push('Activity risk is LOW despite inactive state — flagged for review.');

  const decision = reasons.length === 0 ? 'TRANSFER_APPROVED' : 'TRANSFER_BLOCKED';
  if (decision === 'TRANSFER_APPROVED') {
    reasons.push('User inactivity confirmed, nominee verified, verification stages completed.');
  }

  return {
    userInactive,
    nomineeVerified: features.nomineeVerified,
    hasAssets: features.assetCount > 0,
    verificationCompleted,
    decision,
    reasons,
  };
}

async function evaluateUser(user, { persist = true } = {}) {
  const features = await buildFeatures(user);
  const activityScore = computeActivityScore(features);
  const riskLevel = riskLevelFor(activityScore);
  const ethical = evaluateEthics(user, features, riskLevel);

  const payload = { user: user._id, activityScore, riskLevel, features, ethical };
  if (!persist) return payload;
  return RiskEvaluation.create(payload);
}

module.exports = { evaluateUser, computeActivityScore, riskLevelFor, buildFeatures, evaluateEthics };
