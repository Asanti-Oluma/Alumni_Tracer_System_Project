const pool = require("../config/db");

async function findProfileByUserId(userId) {
  const result = await pool.query(
    `SELECT
       u.user_id,
       u.name,
       u.email,
       u.phone,
       a.alumni_id,
       a.student_id,
       a.department_id,
       a.degree,
       a.graduation_year,
       a.cgpa,
       a.major_cgpa,
       a.exit_exam_score,
       a.exit_exam_status,
       a.address,
       a.profile_picture
     FROM users u
     JOIN alumni a ON u.user_id = a.user_id
     WHERE u.user_id = $1`,
    [userId]
  );

  return result.rows[0] ?? null;
}

async function updateProfile(userId, profile) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Update email and phone in the users table
    const userResult = await client.query(
      `UPDATE users
       SET email = $1,
           phone = COALESCE($2, phone)
       WHERE user_id = $3
       RETURNING user_id`,
      [profile.email, profile.phone, userId]
    );

    if (userResult.rowCount === 0) {
      throw new Error("User not found.");
    }

    // Update address and profile picture in the alumni table
    const alumniResult = await client.query(
      `UPDATE alumni
       SET address = $1,
           profile_picture = COALESCE($2, profile_picture)
       WHERE user_id = $3
       RETURNING alumni_id`,
      [profile.address, profile.profile_picture, userId]
    );

    if (alumniResult.rowCount === 0) {
      throw new Error("Alumni profile not found.");
    }

    // Record the profile update in the audit log
    await client.query(
      `INSERT INTO audit_logs (user_id, action, target)
       VALUES ($1, $2, $3)`,
      [userId, "UPDATE_PROFILE", "Alumni Profile"]
    );

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  findProfileByUserId,
  updateProfile,
};
