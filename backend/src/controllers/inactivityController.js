const { z } = require('zod');
const { asyncHandler, ApiError } = require('../utils/ApiError');
const svc = require('../services/inactivityService');
const InactivityEvent = require('../models/InactivityEvent');
const env = require('../config/env');

const simulateSchema = z.object({ state: z.enum(svc.ORDER) });

const status = asyncHandler(async (req, res) => {
  await svc.evaluateUserInactivity(req.user);
  const events = await InactivityEvent.find({ user: req.user._id }).sort('-createdAt').limit(20);
  res.json({ success: true, data: { ...svc.statusFor(req.user), events } });
});

const confirmActivity = asyncHandler(async (req, res) => {
  const user = await svc.registerActivity(req.user, "User clicked I'm Still Active");
  res.json({ success: true, data: svc.statusFor(user), message: 'Activity recorded — workflow reset' });
});

/** Prototype Demonstration Control: jump the state machine to any state. */
const simulate = asyncHandler(async (req, res) => {
  if (!env.demoMode && req.user.role !== 'ADMIN') throw new ApiError(403, 'Demo controls disabled');
  const { state } = req.body;
  if (state === 'ACTIVE') {
    await svc.registerActivity(req.user, 'Demo control: simulate activity');
  } else {
    // Back-date lastActivityAt so the computed inactivity matches the demo state.
    const offsets = { WARNING_SENT: env.thresholds.warning, FINAL_VERIFICATION: env.thresholds.finalVerification };
    const mins = offsets[state] ?? env.thresholds.inactive;
    req.user.lastActivityAt = new Date(Date.now() - mins * 60000);
    await req.user.save();
    await svc.setState(req.user, state, 'DEMO_CONTROL', 'Prototype Demonstration Control');
  }
  res.json({ success: true, data: svc.statusFor(req.user), message: `State set to ${state} (Prototype Demonstration Control)` });
});

module.exports = { status, confirmActivity, simulate, simulateSchema };
