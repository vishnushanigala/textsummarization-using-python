const User = require('../models/User');
const { signJwt } = require('../utils/jwt');
const dayjs = require('dayjs');

async function adminLogin(req, res, next) {
  try {
    const { phone, password } = req.body;
    const user = await User.findOne({ phone, role: 'admin' });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await user.validatePassword(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signJwt({ sub: user._id, role: user.role, name: user.name });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
  } catch (e) { next(e); }
}

async function retailerSignup(req, res, next) {
  try {
    const { name, phone, password, address } = req.body;
    let existing = await User.findOne({ phone });
    if (existing) return res.status(409).json({ error: 'Phone already registered' });
    const user = new User({ name, phone, role: 'retailer', isApproved: false, address });
    await user.setPassword(password);
    await user.save();
    res.status(201).json({ message: 'Signup successful. Pending admin approval.' });
  } catch (e) { next(e); }
}

async function retailerLogin(req, res, next) {
  try {
    const { phone, password } = req.body;
    const user = await User.findOne({ phone, role: 'retailer' });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    if (!user.isApproved) return res.status(403).json({ error: 'Awaiting admin approval' });
    const ok = await user.validatePassword(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signJwt({ sub: user._id, role: user.role, name: user.name });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
  } catch (e) { next(e); }
}

async function customerSignup(req, res, next) {
  try {
    const { name, phone, address, language } = req.body;
    let existing = await User.findOne({ phone });
    if (existing) return res.status(409).json({ error: 'Phone already registered' });
    const user = new User({ name, phone, role: 'customer', isApproved: true, address, language });
    await user.save();
    res.status(201).json({ message: 'Customer created. Please verify OTP to login.' });
  } catch (e) { next(e); }
}

function generateOtpCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function customerSendOtp(req, res, next) {
  try {
    const { phone } = req.body;
    const user = await User.findOne({ phone, role: 'customer' });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const code = generateOtpCode();
    const expiresAt = dayjs().add(5, 'minute').toDate();
    user.otp = { code, expiresAt };
    await user.save();
    // TODO: integrate Twilio here. For now, return masked message.
    res.json({ message: 'OTP sent', ttlSeconds: 300 });
  } catch (e) { next(e); }
}

async function customerVerifyOtp(req, res, next) {
  try {
    const { phone, code } = req.body;
    const user = await User.findOne({ phone, role: 'customer' });
    if (!user || !user.otp || !user.otp.code) return res.status(400).json({ error: 'Invalid OTP' });
    if (user.otp.expiresAt < new Date()) return res.status(400).json({ error: 'OTP expired' });
    if (user.otp.code !== code) return res.status(400).json({ error: 'Invalid OTP' });
    user.otp = undefined;
    await user.save();
    const token = signJwt({ sub: user._id, role: user.role, name: user.name });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
  } catch (e) { next(e); }
}

module.exports = {
  adminLogin,
  retailerSignup,
  retailerLogin,
  customerSignup,
  customerSendOtp,
  customerVerifyOtp,
};
