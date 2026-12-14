const express = require('express');
const { authController } = require('../controllers/authController');
const { authenticateJWT } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} = require('../validators/authValidator');

const router = express.Router();

router.post('/login', validateBody(loginSchema), authController.login);
router.post('/logout', authenticateJWT, authController.logout);
router.get('/me', authenticateJWT, authController.me);
router.post('/forgot-password', validateBody(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', validateBody(resetPasswordSchema), authController.resetPassword);
router.post(
  '/change-password',
  authenticateJWT,
  validateBody(changePasswordSchema),
  authController.changePassword
);

module.exports = router;
