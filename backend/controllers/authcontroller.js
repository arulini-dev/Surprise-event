const crypto              = require('crypto');
const bcrypt              = require('bcryptjs');
const User                = require('../models/User');
const OTPModel            = require('../models/OTP');
const { signAccessToken } = require('../utils/jwt');
const { sendOtpEmail }    = require('../utils/email');
const { successResponse, errorResponse } = require('../utils/response');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (await User.findByEmail(email))
      return errorResponse(res, 'Email already in use', 409);
    const result = await User.create({ name, email, password, role });
    const user   = await User.findById(result.insertId);
    return successResponse(res, 'Registration successful', { user }, 201);
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmail(email);
    if (!user || !await User.comparePassword(password, user.password))
      return errorResponse(res, 'Invalid credentials', 401);
    if (!user.is_active)
      return errorResponse(res, 'Account is disabled', 403);
    const accessToken = signAccessToken({ id: user.id, email: user.email, role: user.role });
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge:   15 * 60 * 1000,
    });
    const { password: _, ...safeUser } = user;
    return successResponse(res, 'Login successful', { accessToken, user: safeUser });
  } catch (err) { next(err); }
};

exports.logout = (_req, res) => {
  res.clearCookie('accessToken');
  return successResponse(res, 'Logged out successfully');
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return errorResponse(res, 'User not found', 404);
    return successResponse(res, 'User profile', { user });
  } catch (err) { next(err); }
};

// ── FORGOT PASSWORD ───────────────────────────────────────
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findByEmail(email);
    if (!user || !user.is_active)
      return errorResponse(res, 'Email not found', 404); // <-- temporarily show real error

    const otp       = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // ── DEBUG: print OTP + email config to terminal ───────
    console.log('====================================');
    console.log('OTP Generated  :', otp);
    console.log('Sending to     :', user.email);
    console.log('EMAIL_HOST     :', process.env.EMAIL_HOST);
    console.log('EMAIL_PORT     :', process.env.EMAIL_PORT);
    console.log('EMAIL_USER     :', process.env.EMAIL_USER);
    console.log('EMAIL_PASS     :', process.env.EMAIL_PASS ? '✅ set' : '❌ MISSING');
    console.log('EMAIL_FROM     :', process.env.EMAIL_FROM);
    console.log('====================================');

    const hashedOtp = await bcrypt.hash(otp, 10);
    await OTPModel.save(user.id, user.email, hashedOtp, expiresAt);

    await sendOtpEmail(user.email, otp); // will throw if smtp fails

    return successResponse(res, 'OTP sent to your email. Valid for 10 minutes.');
  } catch (err) {
    // Show full smtp error in response for debugging
    console.error('❌ forgotPassword error:', err.message);
    return errorResponse(res, 'Error: ' + err.message, 500);
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const record = await OTPModel.findByEmail(email);
    if (!record) return errorResponse(res, 'Invalid or expired OTP', 400);
    const isMatch = await bcrypt.compare(otp, record.otp);
    if (!isMatch) return errorResponse(res, 'Invalid or expired OTP', 400);
    return successResponse(res, 'OTP verified. You may now reset your password.');
  } catch (err) { next(err); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { email, otp, password } = req.body;
    const record = await OTPModel.findByEmail(email);
    if (!record) return errorResponse(res, 'Invalid or expired OTP', 400);
    const isMatch = await bcrypt.compare(otp, record.otp);
    if (!isMatch) return errorResponse(res, 'Invalid or expired OTP', 400);
    await User.updatePassword(record.user_id, password);
    await OTPModel.markUsed(record.id);
    return successResponse(res, 'Password reset successful. Please log in.');
  } catch (err) { next(err); }
};