const pool = require("../config/db");

async function findAlumniIdByUserId(userId) {
  const result = await pool.query(
    "SELECT alumni_id FROM alumni WHERE user_id = $1",
    [userId]
  );

  return result.rows[0]?.alumni_id ?? null;
}

async function createEmploymentRecord(alumniId, record) {
  const result = await pool.query(
    `INSERT INTO employment_records (
       alumni_id,
       status,
       employer,
       job_title,
       sector,
       start_date,
       employer_email,
       months_to_find_job
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING record_id, alumni_id, status, employer, job_title, sector,
               start_date, employer_email, months_to_find_job, recorded_at`,
    [
      alumniId,
      record.status,
      record.employer ?? null,
      record.job_title ?? null,
      record.sector ?? null,
      record.start_date ?? null,
      record.employer_email ?? null,
      record.months_to_find_job ?? null,
    ]
  );

  return result.rows[0];
}

async function listEmploymentRecords(alumniId) {
  const result = await pool.query(
    `SELECT record_id, alumni_id, status, employer, job_title, sector,
            start_date, employer_email, months_to_find_job, recorded_at
     FROM employment_records
     WHERE alumni_id = $1
     ORDER BY recorded_at DESC, record_id DESC`,
    [alumniId]
  );

  return result.rows;
}

module.exports = {
  findAlumniIdByUserId,
  createEmploymentRecord,
  listEmploymentRecords,
};
