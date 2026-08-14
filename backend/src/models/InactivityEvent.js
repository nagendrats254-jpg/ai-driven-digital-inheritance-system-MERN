const mongoose = require('mongoose');

const inactivityEventSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fromState: { type: String, required: true },
    toState: { type: String, required: true },
    trigger: { type: String, enum: ['SCHEDULER', 'USER_ACTIVITY', 'DEMO_CONTROL', 'SYSTEM'], default: 'SYSTEM' },
    inactiveForMinutes: { type: Number, default: 0 },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('InactivityEvent', inactivityEventSchema);
