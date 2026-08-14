const env = require('../config/env');
const InactivityEvent = require('../models/InactivityEvent');
const { sendEmail } = require('./emailService');
const Nominee = require('../models/Nominee');

const ORDER = ['ACTIVE', 'WARNING_SENT', 'FINAL_VERIFICATION', 'INACTIVE', 'TRANSFER_PENDING', 'TRANSFER_COMPLETED'];

const minutesInactive = (user) => Math.floor((Date.now() - new Date(user.lastActivityAt).getTime()) / 60000);

/** Server-side truth only: computed from the DB timestamp, never from the browser. */
function expectedState(user) {
  const mins = minutesInactive(user);
  const { warning, finalVerification, inactive } = env.thresholds;
  if (mins >= inactive) return 'INACTIVE';
  if (mins >= finalVerification) return 'FINAL_VERIFICATION';
  if (mins >= warning) return 'WARNING_SENT';
  return 'ACTIVE';
}

async function logTransition(user, fromState, toState, trigger, note = '') {
  return InactivityEvent.create({
    user: user._id,
    fromState,
    toState,
    trigger,
    inactiveForMinutes: minutesInactive(user),
    note,
  });
}

async function sideEffectsFor(user, toState) {
  if (toState === 'WARNING_SENT') {
    await sendEmail({
      user,
      type: 'INACTIVITY_WARNING',
      recipient: user.email,
      context: { lastActivity: new Date(user.lastActivityAt).toLocaleString() },
    });
  }
  if (toState === 'FINAL_VERIFICATION') {
    await sendEmail({
      user,
      type: 'FINAL_VERIFICATION',
      recipient: user.email,
      context: { inactiveForMinutes: minutesInactive(user) },
    });
  }
  if (toState === 'INACTIVE') {
    const nominee = await Nominee.findOne({ user: user._id });
    if (nominee) {
      await sendEmail({
        user,
        type: 'NOMINEE_NOTIFICATION',
        recipient: nominee.email,
        context: { nomineeName: nominee.name },
      });
    }
  }
}

/** Moves a user to a target state, logging the event and firing simulated emails. */
async function setState(user, toState, trigger = 'SYSTEM', note = '') {
  if (!ORDER.includes(toState)) throw new Error(`Unknown inactivity state: ${toState}`);
  const fromState = user.inactivityState;
  if (fromState === toState) return { user, changed: false };

  user.inactivityState = toState;
  await user.save();
  await logTransition(user, fromState, toState, trigger, note);
  await sideEffectsFor(user, toState);
  return { user, changed: true };
}

/** Records real user activity and resets the workflow. */
async function registerActivity(user, note = 'User confirmed activity') {
  const fromState = user.inactivityState;
  user.lastActivityAt = new Date();
  user.actionCount += 1;
  user.inactivityState = 'ACTIVE';
  await user.save();
  if (fromState !== 'ACTIVE') await logTransition(user, fromState, 'ACTIVE', 'USER_ACTIVITY', note);
  return user;
}

/** Scheduler pass: advances a user one step if thresholds are crossed. */
async function evaluateUserInactivity(user, trigger = 'SCHEDULER') {
  if (['TRANSFER_PENDING', 'TRANSFER_COMPLETED'].includes(user.inactivityState)) return { user, changed: false };
  const target = expectedState(user);
  if (ORDER.indexOf(target) <= ORDER.indexOf(user.inactivityState)) return { user, changed: false };
  return setState(user, target, trigger, `Threshold crossed after ${minutesInactive(user)} minutes`);
}

function statusFor(user) {
  const mins = minutesInactive(user);
  const { warning, finalVerification, inactive } = env.thresholds;
  return {
    inactivityState: user.inactivityState,
    lastActivityAt: user.lastActivityAt,
    inactiveForMinutes: mins,
    thresholds: { warning, finalVerification, inactive },
    nextThresholdInMinutes: Math.max(0, [warning, finalVerification, inactive].find((t) => t > mins) - mins) || 0,
    serverTime: new Date(),
    prototypeMode: env.demoMode,
  };
}

module.exports = { setState, registerActivity, evaluateUserInactivity, statusFor, minutesInactive, expectedState, ORDER };
