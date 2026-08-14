const mongoose = require('mongoose');

const INACTIVITY_STATES = [
  'ACTIVE',
  'WARNING_SENT',
  'FINAL_VERIFICATION',
  'INACTIVE',
  'TRANSFER_PENDING',
  'TRANSFER_COMPLETED',
];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
    lastActivityAt: { type: Date, default: Date.now, index: true },
    inactivityState: { type: String, enum: INACTIVITY_STATES, default: 'ACTIVE', index: true },
    loginCount: { type: Number, default: 0 },
    actionCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const { _id, name, email, role, lastActivityAt, inactivityState, loginCount, actionCount, createdAt, updatedAt } = this;
  return { id: _id, name, email, role, lastActivityAt, inactivityState, loginCount, actionCount, createdAt, updatedAt };
};

module.exports = mongoose.model('User', userSchema);
module.exports.INACTIVITY_STATES = INACTIVITY_STATES;
