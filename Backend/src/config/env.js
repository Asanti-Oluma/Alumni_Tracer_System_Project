// Auth-related settings. Database settings stay in config/db.js (not here).
require('dotenv').config();

const env = {
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',

  maxLoginAttempts: 5,
  lockDurationMinutes: 15,

  // Base URL used in password-reset links. Falls back to the first CORS origin.
  frontendUrl:
    process.env.FRONTEND_URL ||
    (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',')[0].trim(),

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'Alumni Tracer System <no-reply@example.com>',
  },
};

if (!env.jwtSecret) {
  throw new Error('JWT_SECRET is missing. Add it to backend/.env');
}

module.exports = { env };
