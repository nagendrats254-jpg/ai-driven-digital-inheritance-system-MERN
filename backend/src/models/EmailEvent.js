const mongoose = require('mongoose');

const EMAIL_TYPES = [
  'ACCOUNT_VERIFICATION',
  'INACTIVITY_WARNING',
  'FINAL_VERIFICATION',
  'NOMINEE_NOTIFICATION',
  'ASSET_TRANSFER_NOTIFICATION',
];

const emailEventSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recipient: { type: String, required: true },
    type: { type: String, enum: EMAIL_TYPES, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    // Prototype Simulation: no real provider is contacted.
    status: { type: String, enum: ['SIMULATED_SENT', 'FAILED'], default: 'SIMULATED_SENT' },
    provider: { type: String, default: 'PROTOTYPE_SIMULATION' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmailEvent', emailEventSchema);
module.exports.EMAIL_TYPES = EMAIL_TYPES;
