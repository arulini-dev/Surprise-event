const express = require('express');
const router  = express.Router();

const {
  register, login, logout, getMe,
  forgotPassword, verifyOtp, resetPassword,
} = require('../controllers/authcontroller');

const { protect } = require('../middleware/authMiddleware');

const {
  validate,
  registerSchema, loginSchema,
  forgotPasswordSchema, verifyOtpSchema, resetPasswordSchema,
} = require('../utils/validators');

// Public
router.post('/register',        validate(registerSchema),       register);
router.post('/login',           validate(loginSchema),          login);
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);
router.post('/verify-otp',      validate(verifyOtpSchema),      verifyOtp);
router.post('/reset-password',  validate(resetPasswordSchema),  resetPassword);

// Protected
router.post('/logout', protect, logout);
router.get('/me',      protect, getMe);

module.exports = router;