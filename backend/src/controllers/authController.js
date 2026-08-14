const bcrypt = require('bcryptjs');
const { z } = require('zod');
const User = require('../models/User');
const { signToken } = require('../utils/token');
const { ApiError, asyncHandler } = require('../utils/ApiError');
const { sendEmail } = require('../services/emailService');
const { registerActivity, statusFor } = require('../services/inactivityService');

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(72),
  role: z.enum(['USER', 'ADMIN']).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role: role === 'ADMIN' ? 'ADMIN' : 'USER', loginCount: 1 });
  await sendEmail({ user, type: 'ACCOUNT_VERIFICATION', recipient: user.email });

  res.status(201).json({ success: true, data: { token: signToken(user), user: user.toSafeJSON() } });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  user.loginCount += 1;
  await registerActivity(user, 'Login');
  res.json({ success: true, data: { token: signToken(user), user: user.toSafeJSON() } });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeJSON(), inactivity: statusFor(req.user) } });
});

module.exports = { register, login, me, registerSchema, loginSchema };
