const pool = require("../config/db");

async function searchAccounts(searchTerm, limit, offset) {
  const result = await pool.query(
    `
      SELECT
        u.user_id,
        u.name,
        u.email,
        u.phone,
        u.status,
        r.role_name,
        a.student_id,
        a.department_id,
        a.graduation_year
      FROM users u
      JOIN roles r ON r.role_id = u.role_id
      LEFT JOIN alumni a ON a.user_id = u.user_id
      WHERE
        $1 = ''
        OR u.name ILIKE $1
        OR u.email ILIKE $1
        OR a.student_id ILIKE $1
      ORDER BY u.user_id
      LIMIT $2 OFFSET $3
    `,
    [`%${searchTerm}%`, limit, offset]
  );

  return result.rows;
}

async function countAccounts(searchTerm) {
  const result = await pool.query(
    `
      SELECT COUNT(*)::int AS total
      FROM users u
      LEFT JOIN alumni a ON a.user_id = u.user_id
      WHERE
        $1 = ''
        OR u.name ILIKE $1
        OR u.email ILIKE $1
        OR a.student_id ILIKE $1
    `,
    [`%${searchTerm}%`]
  );

  return result.rows[0].total;
}

module.exports = {
  searchAccounts,
  countAccounts,
};
