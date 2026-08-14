/* Seeds demo accounts and sample data. Run: npm run seed */
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Asset = require('../models/Asset');
const Nominee = require('../models/Nominee');
const { sendEmail } = require('../services/emailService');

async function seed() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Asset.deleteMany({}), Nominee.deleteMany({})]);

  const passwordHash = await bcrypt.hash('Demo@1234', 10);
  const admin = await User.create({ name: 'System Admin', email: 'admin@demo.com', passwordHash, role: 'ADMIN' });
  const user = await User.create({ name: 'Demo User', email: 'user@demo.com', passwordHash, role: 'USER', loginCount: 4, actionCount: 9 });

  await Asset.create([
    { user: user._id, name: 'HDFC Savings Account', type: 'Bank Account', description: 'Primary savings account (demo reference only)', estimatedValue: 250000, referenceInfo: 'Ref: XXXX-4821' },
    { user: user._id, name: 'Bitcoin Wallet', type: 'Cryptocurrency', description: 'Cold wallet holding (demo reference only)', estimatedValue: 180000, referenceInfo: 'Wallet label: cold-01' },
    { user: user._id, name: 'portfolio-site.com', type: 'Domain', description: 'Personal domain registration', estimatedValue: 12000, referenceInfo: 'Registrar: DemoRegistrar' },
  ]);

  await Nominee.create({ user: user._id, name: 'Priya Sharma', email: 'nominee@example.com', phone: '+91 90000 00000', relationship: 'Sister' });
  await sendEmail({ user, type: 'ACCOUNT_VERIFICATION', recipient: user.email });

  console.log('Seed complete.');
  console.log('  ADMIN -> admin@demo.com / Demo@1234');
  console.log('  USER  -> user@demo.com  / Demo@1234');
  await mongoose.connection.close();
}

seed().catch(async (err) => {
  console.error(err);
  process.exit(1);
});
