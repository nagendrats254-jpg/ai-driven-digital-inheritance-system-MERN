const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const { startInactivityJob } = require('./jobs/inactivityJob');

(async () => {
  try {
    await connectDB();
    startInactivityJob();
    app.listen(env.port, () => {
      console.log(`[server] API running on http://localhost:${env.port}/api  (PROTOTYPE MODE)`);
    });
  } catch (err) {
    console.error('[server] startup failed:', err.message);
    process.exit(1);
  }
})();
