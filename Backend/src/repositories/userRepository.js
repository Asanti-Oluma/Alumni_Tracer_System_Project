const pool = require("../config/db");

const userRepository = {
  // Login with email OR alumni student ID
  async findByLoginIdentifier(identifier) {
    const res = await pool.query(
      `SELECT u.*, r.role_name, dh.department_id AS head_department_id
       FROM users u
       JOIN roles r ON r.role_id = u.role_id
       LEFT JOIN alumni al ON al.user_id = u.user_id
       LEFT JOIN department_heads dh ON dh.user_id = u.user_id
       WHERE LOWER(u.email) = LOWER($1) OR LOWER(al.student_id) = LOWER($1)
       LIMIT 1`,
      [identifier.trim()]
    );
    return res.rows[0] || null;
  },

  async findByEmail(email) {
    const res = await pool.query(
      `SELECT u.*, r.role_name
       FROM users u
       JOIN roles r ON r.role_id = u.role_id
       WHERE LOWER(u.email) = LOWER($1)
       LIMIT 1`,
      [email.trim()]
    );
    return res.rows[0] || null;
  },

  async findById(userId) {
    const res = await pool.query(
      `SELECT u.*, r.role_name
       FROM users u
       JOIN roles r ON r.role_id = u.role_id
       WHERE u.user_id = $1`,
      [userId]
    );
    return res.rows[0] || null;
  },

  // Used by the JWT middleware: user + role + ids that scope what they can see
  async findSessionUser(userId) {
    const res = await pool.query(
      `SELECT u.user_id, u.name, u.email, u.phone, u.status, u.must_change_password,
              r.role_name,
              a.admin_id,
              u.password_changed_at,
              al.alumni_id, al.student_id, al.profile_picture, al.department_id AS alumni_department_id,
              dh.head_id, dh.department_id AS head_department_id
       FROM users u
       JOIN roles r ON r.role_id = u.role_id
       LEFT JOIN admin a ON a.user_id = u.user_id
       LEFT JOIN alumni al ON al.user_id = u.user_id
       LEFT JOIN department_heads dh ON dh.user_id = u.user_id
       WHERE u.user_id = $1`,
      [userId]
    );
    return res.rows[0] || null;
  },

  // Adds 1 failed attempt; sets locked_until once the limit is reached
  async recordFailedAttempt(userId, maxAttempts, lockMinutes) {
    const res = await pool.query(
      `UPDATE users
       SET failed_attempts = failed_attempts + 1,
           locked_until = CASE
             WHEN failed_attempts + 1 >= $2 THEN NOW() + make_interval(mins => $3::int)
             ELSE locked_until
           END
       WHERE user_id = $1
       RETURNING failed_attempts, locked_until`,
      [userId, maxAttempts, lockMinutes]
    );
    return res.rows[0];
  },

  async resetFailedAttempts(userId) {
    await pool.query(
      `UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE user_id = $1`,
      [userId]
    );
  },

  async setResetToken(userId, tokenHash, expiresAt) {
    await pool.query(
      `UPDATE users SET reset_token_hash = $2, reset_token_expires_at = $3 WHERE user_id = $1`,
      [userId, tokenHash, expiresAt]
    );
  },

  async findByResetTokenHash(tokenHash) {
    const res = await pool.query(
      `SELECT u.*, r.role_name
       FROM users u
       JOIN roles r ON r.role_id = u.role_id
       WHERE u.reset_token_hash = $1 
       AND u.status = 'ACTIVE'
       LIMIT 1`,
      [tokenHash]
    );
    return res.rows[0] || null;
  },

  async updatePassword(userId, passwordHash) {
    await pool.query(
      `UPDATE users
       SET password_hash = $2,
           must_change_password = FALSE,
           reset_token_hash = NULL,
           reset_token_expires_at = NULL,
           failed_attempts = 0,
           password_changed_at = NOW(),
           locked_until = NULL
       WHERE user_id = $1`,
      [userId, passwordHash]
    );
  },
};

module.exports = { userRepository };
