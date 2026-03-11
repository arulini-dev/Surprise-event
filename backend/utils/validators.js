const Joi = require('joi');

const passwordRules = Joi.string()
  .min(8)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
  .messages({
    'string.min':          'Password must be at least 8 characters',
    'string.pattern.base': 'Password must contain uppercase, lowercase and a number',
  });

const otpField = Joi.string()
  .length(6)
  .pattern(/^\d{6}$/)
  .messages({
    'string.length':       'OTP must be exactly 6 digits',
    'string.pattern.base': 'OTP must contain only numbers',
  });

exports.registerSchema = Joi.object({
  name:     Joi.string().trim().min(2).max(100).required(),
  email:    Joi.string().email().lowercase().required(),
  password: passwordRules.required(),
  role:     Joi.string().valid('user', 'admin').default('user'),
});

exports.loginSchema = Joi.object({
  email:    Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
});

exports.forgotPasswordSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
});

exports.verifyOtpSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
  otp:   otpField.required(),
});

exports.resetPasswordSchema = Joi.object({
  email:    Joi.string().email().lowercase().required(),
  otp:      otpField.required(),
  password: passwordRules.required(),
});

exports.adminEditUserSchema = Joi.object({
  name:      Joi.string().trim().min(2).max(100),
  email:     Joi.string().email().lowercase(),
  role:      Joi.string().valid('user', 'admin'),
  is_active: Joi.number().valid(0, 1),
  avatar:    Joi.string().uri().allow('', null),
}).min(1);

exports.adminChangePasswordSchema = Joi.object({
  password: passwordRules.required(),
});

exports.validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors:  error.details.map((d) => d.message),
    });
  }
  req.body = value;
  next();
};