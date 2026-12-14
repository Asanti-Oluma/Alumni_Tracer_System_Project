const Joi = require('joi');

// At least 8 characters, with at least one letter and one number.
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
const PASSWORD_MSG =
  'Password must be at least 8 characters and include at least one letter and one number.';

const newPassword = Joi.string()
  .pattern(PASSWORD_RE)
  .required()
  .messages({ 'string.pattern.base': PASSWORD_MSG });

const confirmPassword = Joi.string()
  .valid(Joi.ref('newPassword'))
  .required()
  .messages({ 'any.only': 'Passwords do not match.' });

const loginSchema = Joi.object({
  identifier: Joi.string()
    .trim()
    .required()
    .messages({ 'any.required': 'Email or student ID is required.' }),
  password: Joi.string().required().messages({ 'any.required': 'Password is required.' }),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().email().required(),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword,
  confirmPassword,
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword,
  confirmPassword,
});

module.exports = {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
};
