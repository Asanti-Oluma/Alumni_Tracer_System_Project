const pool = require('../config/db');

const auditRepository = {
  async recordAction(userId, action, target) {
    const res = await pool.query(
      `INSERT INTO audit_logs (user_id, action, target)
       VALUES ($1, $2, $3)
       RETURNING log_id, user_id, action, target, created_at`,
      [userId, action, target]
    );
    return res.rows[0];
  },
};

module.exports = { auditRepository };
