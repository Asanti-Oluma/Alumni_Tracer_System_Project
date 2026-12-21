// Creates the first admin so you can test login.
// Usage: node scripts/create-admin.js "Admin Name" admin@example.com Admin1234
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

async function main() {
  const [, , name, email, password] = process.argv;
  if (!name || !email || !password) {
    console.log('Usage: node scripts/create-admin.js "Name" email password');
    process.exit(1);
  }

  const role = await pool.query(`SELECT role_id FROM roles WHERE role_name = 'ADMIN'`);
  if (role.rows.length === 0) {
    console.error('ADMIN role not found. Did you run seed.sql?');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 10);
  const user = await pool.query(
    `INSERT INTO users (name, email, password_hash, role_id, must_change_password) VALUES ($1, $2, $3, $4, $5) RETURNING user_id`,
    [name, email, hash, role.rows[0].role_id, false]
  );
  await pool.query(`INSERT INTO admin (user_id) VALUES ($1)`, [user.rows[0].user_id]);

  console.log(`Admin created: ${email}`);
  await pool.end();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
