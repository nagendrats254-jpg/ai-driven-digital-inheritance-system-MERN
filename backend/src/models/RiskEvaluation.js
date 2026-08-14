const mongoose = require('mongoose');

const riskEvaluationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    activityScore: { type: Number, required: true },
    riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    features: { type: Object, default: {} },
    ethical: {
      userInactive: Boolean,
      nomineeVerified: Boolean,
      hasAssets: Boolean,
      verificationCompleted: Boolean,
      decision: { type: String, enum: ['TRANSFER_APPROVED', 'TRANSFER_BLOCKED'] },
      reasons: [String],
    },
    engine: { type: String, default: 'PROTOTYPE_RULE_BASED_SCORER_V1' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RiskEvaluation', riskEvaluationSchema);
