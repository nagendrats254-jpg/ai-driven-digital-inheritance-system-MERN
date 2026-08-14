const mongoose = require('mongoose');

const ASSET_TYPES = [
  'Bank Account',
  'Cryptocurrency',
  'Investment',
  'Digital Wallet',
  'Domain',
  'Digital Document',
  'Other',
];

const assetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, enum: ASSET_TYPES, default: 'Other' },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    estimatedValue: { type: Number, default: 0, min: 0 },
    // Prototype only: safe non-sensitive reference text. Never store credentials.
    referenceInfo: { type: String, trim: true, maxlength: 200, default: '' },
    transferStatus: {
      type: String,
      enum: ['NOT_STARTED', 'PENDING', 'COMPLETED'],
      default: 'NOT_STARTED',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Asset', assetSchema);
module.exports.ASSET_TYPES = ASSET_TYPES;
