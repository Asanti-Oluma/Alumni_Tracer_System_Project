
const pool = require("../config/db");

// Find one survey by its ID
async function findSurveyById(surveyId) {
  const result = await pool.query(
    `SELECT
       survey_id,
       title,
       description,
       status,
       open_date,
       close_date
     FROM surveys
     WHERE survey_id = $1`,
    [surveyId]
  );

  return result.rows[0] ?? null;
}

// Calculate survey response statistics
async function getSurveyResponseSummary(surveyId) {
  const result = await pool.query(
    `SELECT
       COUNT(DISTINCT a.alumni_id) AS total_targeted,
       COUNT(DISTINCT sr.alumni_id) AS total_responded

     FROM survey_targets st

     JOIN alumni a
       ON a.department_id = st.department_id
       AND a.graduation_year = st.graduation_year

     LEFT JOIN survey_responses sr
       ON sr.survey_id = st.survey_id
       AND sr.alumni_id = a.alumni_id

     WHERE st.survey_id = $1`,
    [surveyId]
  );

  const totalTargeted = Number(result.rows[0].total_targeted);
  const totalResponded = Number(result.rows[0].total_responded);

  const totalNonResponders = totalTargeted - totalResponded;

  const completionRate =
    totalTargeted === 0
      ? 0
      : Number(
          ((totalResponded / totalTargeted) * 100).toFixed(2)
        );

  return {
    totalTargeted,
    totalResponded,
    totalNonResponders,
    completionRate,
  };
}

// Get submitted responses for a survey
async function listSurveyResponses(surveyId) {
  const result = await pool.query(
    `SELECT
       sr.response_id,
       sr.survey_id,
       sr.alumni_id,
       sr.answers,
       sr.submitted_at,
       u.name AS alumni_name,
       u.email AS alumni_email,
       a.student_id,
       a.graduation_year,
       d.department_name

     FROM survey_responses sr

     JOIN alumni a
       ON sr.alumni_id = a.alumni_id

     JOIN users u
       ON a.user_id = u.user_id

     LEFT JOIN departments d
       ON a.department_id = d.department_id

     WHERE sr.survey_id = $1

     AND EXISTS (
       SELECT 1
       FROM survey_targets st
       WHERE st.survey_id = sr.survey_id
         AND st.department_id = a.department_id
         AND st.graduation_year = a.graduation_year
     )

     ORDER BY sr.submitted_at DESC`,
    [surveyId]
  );

  return result.rows;
}

module.exports = {
  findSurveyById,
  getSurveyResponseSummary,
  listSurveyResponses,
};
