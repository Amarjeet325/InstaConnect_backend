const Joi = require('joi');

const signupSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).trim().required(),
  email: Joi.string().email().trim().lowercase().required(),
  password: Joi.string().min(8).max(128).required(),
  bio: Joi.string().max(300).allow('').optional(),
  avatar: Joi.string().uri({ scheme: ['http', 'https'] }).allow('').optional()
});

const loginSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required(),
  password: Joi.string().required()
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(128).disallow(Joi.ref('currentPassword')).required().messages({
    'any.invalid': 'New password must be different from current password'
  })
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required()
});

const resetPasswordSchema = Joi.object({
  password: Joi.string().min(8).max(128).required()
});

module.exports = {
  signupSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema
};
