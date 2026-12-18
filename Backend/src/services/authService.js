const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { env } = require('../config/env');
const { signToken } = require('../middleware/auth');
const { userRepository } = require('../repositories/userRepository');
const { auditRepository } = require('../repositories/auditRepository');
const { emailService } = require('./emailService');
const { httpError } = require('../utils/httpError');

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

const authService = {
  async login(identifier, password) {
    const user = await userRepository.findByLoginIdentifier(identifier);

    // Same message for "no such user" and "wrong password" so attackers can't probe accounts
    if (!user) throw httpError(401, 'Incorrect username or password');

    if (user.status === 'DEACTIVATED') {
      throw httpError(403, 'Account is deactivated. Contact the Career Office.');
    }

    if (user.locked_until) {
      if (new Date(user.locked_until) > new Date()) {
        throw httpError(423, 'Account temporarily locked');
      }
      // Lock has expired: start counting from zero again
      await userRepository.resetFailedAttempts(user.user_id);
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const updated = await userRepository.recordFailedAttempt(
        user.user_id,
        env.maxLoginAttempts,
        env.lockDurationMinutes
      );
      if (updated.locked_until) {
        await auditRepository.recordAction(user.user_id, 'ACCOUNT_LOCKED', `user:${user.user_id}`);
        throw httpError(423, 'Account temporarily locked');
      }
      throw httpError(401, 'Incorrect username or password');
    }

    await userRepository.resetFailedAttempts(user.user_id);
    await auditRepository.recordAction(user.user_id, 'LOGIN', `user:${user.user_id}`);

    return {
      token: signToken(user),
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role_name,
        must_change_password: user.must_change_password,
        department_id: user.head_department_id || null,
      },
    };
  },

  async logout(userId) {
    await auditRepository.recordAction(userId, 'LOGOUT', `user:${userId}`);
  },

  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email);

    // Only act if the account exists, but never tell the caller whether it did
    if (user && user.status === 'ACTIVE') {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour
      // Only the hash is stored; the raw token only ever exists in the email
      await userRepository.setResetToken(user.user_id, sha256(rawToken), expiresAt);
      await emailService.sendPasswordResetEmail({
        email: user.email,
        name: user.name,
        resetToken: rawToken,
      });
      await auditRepository.recordAction(
        user.user_id,
        'PASSWORD_RESET_REQUESTED',
        `user:${user.user_id}`
      );
    }
  },

  async resetPassword(token, newPassword) {
    const user = await userRepository.findByResetTokenHash(sha256(token));
  if (!user) throw httpError(400, 'Invalid or already-used reset link');
  if (new Date(user.reset_token_expires_at) < new Date()) {
  throw httpError(400, 'Reset link has expired');
  }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await userRepository.updatePassword(user.user_id, passwordHash);
    await auditRepository.recordAction(
      user.user_id,
      'PASSWORD_RESET_COMPLETED',
      `user:${user.user_id}`
    );
  },

  async changePassword(userId, currentPassword, newPassword) {
    const user = await userRepository.findById(userId);
    if (!user) throw httpError(404, 'User not found.');

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) throw httpError(400, 'Current password is incorrect.');
    const isSame = await bcrypt.compare(newPassword, user.password_hash);
    if (isSame) throw httpError(400, 'New password must be different from the current password.');


    const passwordHash = await bcrypt.hash(newPassword, 10);
    await userRepository.updatePassword(userId, passwordHash);
    await auditRepository.recordAction(userId, 'PASSWORD_CHANGED', `user:${userId}`);
  },
};

module.exports = { authService };
