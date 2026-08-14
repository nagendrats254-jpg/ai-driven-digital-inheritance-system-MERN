require('dotenv').config();

const num = (v, d) => (v === undefined || v === '' ? d : Number(v));

module.exports = {
  port: num(process.env.PORT, 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/adats',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  thresholds: {
    warning: num(process.env.WARNING_AFTER_MINUTES, 5),
    finalVerification: num(process.env.FINAL_VERIFICATION_AFTER_MINUTES, 10),
    inactive: num(process.env.INACTIVE_AFTER_MINUTES, 15),
  },
  scanIntervalSeconds: num(process.env.INACTIVITY_SCAN_INTERVAL_SECONDS, 30),
  demoMode: String(process.env.DEMO_MODE || 'true') === 'true',
};
