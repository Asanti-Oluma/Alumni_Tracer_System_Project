const nodemailer = require('nodemailer');
const { env } = require('../config/env');

const transporter = env.smtp.host
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    })
  : null;

const emailService = {
  async sendPasswordResetEmail({ email, name, resetToken }) {
    const resetUrl = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

    // No SMTP configured (local dev): print the link instead of emailing it
    if (!transporter) {
      console.log(`[DEV] Password reset link for ${email}: ${resetUrl}`);
      return;
    }

    await transporter.sendMail({
      from: env.smtp.from,
      to: email,
      subject: 'Alumni Tracer System - Password Reset',
      text: `Hello ${name},\n\nOpen this link to set a new password (valid for 1 hour):\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
    });
  },
};

module.exports = { emailService };
