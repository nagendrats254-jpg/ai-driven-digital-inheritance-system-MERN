const env = require('../config/env');
const User = require('../models/User');
const { evaluateUserInactivity } = require('../services/inactivityService');

/**
 * Prototype inactivity scheduler.
 * A simple setInterval loop is enough for the academic prototype; in production
 * this becomes a real cron / managed scheduled job.
 */
function startInactivityJob() {
  const intervalMs = env.scanIntervalSeconds * 1000;
  const run = async () => {
    try {
      const users = await User.find({ inactivityState: { $nin: ['TRANSFER_PENDING', 'TRANSFER_COMPLETED'] } });
      for (const user of users) {
        const { changed } = await evaluateUserInactivity(user);
        if (changed) console.log(`[inactivity] ${user.email} -> ${user.inactivityState}`);
      }
    } catch (err) {
      console.error('[inactivity] scan failed', err.message);
    }
  };
  setInterval(run, intervalMs);
  console.log(`[inactivity] scanner started (every ${env.scanIntervalSeconds}s)`);
}

module.exports = { startInactivityJob };
