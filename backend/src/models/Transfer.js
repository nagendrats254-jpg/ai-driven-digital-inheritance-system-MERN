const mongoose = require('mongoose');

const transferSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
    assetName: { type: String, required: true },
    previousOwner: { type: String, required: true },
    nomineeName: { type: String, required: true },
    nomineeEmail: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'BLOCKED', 'COMPLETED'], default: 'PENDING' },
    riskEvaluation: { type: mongoose.Schema.Types.ObjectId, ref: 'RiskEvaluation' },
    blockchainTransaction: { type: mongoose.Schema.Types.ObjectId, ref: 'BlockchainTransaction' },
    steps: [
      {
        key: String,
        label: String,
        status: { type: String, enum: ['PENDING', 'DONE', 'BLOCKED'], default: 'PENDING' },
        at: Date,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transfer', transferSchema);
