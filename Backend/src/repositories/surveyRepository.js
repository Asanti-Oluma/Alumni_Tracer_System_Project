// REPOSITORY = the only place that contains SQL for surveys.
// It does no thinking. It just asks the database and returns rows.
//
// Every function takes `db` first. `db` is either the normal `pool`, or a
// "client" that is inside a transaction (see surveyService.js).

const pool = require('../config/db');

const surveyRepository = {
  async insertSurvey(db, adminId, userId, s) {
    const res = await db.query(
      `INSERT INTO surveys (admin_id, created_by, title, description, open_date, close_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'DRAFT')
       RETURNING survey_id`,
      [adminId, userId, s.title, s.description || null, s.openDate, s.closeDate]
    );
    return res.rows[0].survey_id;
  },

  async updateSurvey(db, surveyId, s) {
    await db.query(
      `UPDATE surveys SET title = $2, description = $3, open_date = $4, close_date = $5
       WHERE survey_id = $1`,
      [surveyId, s.title, s.description || null, s.openDate, s.closeDate]
    );
  },

  // FOR UPDATE = "lock this row until I finish", so two admins can't change it at once.
  async findSurveyForUpdate(db, surveyId) {
    const res = await db.query('SELECT * FROM surveys WHERE survey_id = $1 FOR UPDATE', [surveyId]);
    return res.rows[0] || null;
  },

  async findSurvey(db, surveyId) {
    const res = await db.query('SELECT * FROM surveys WHERE survey_id = $1', [surveyId]);
    return res.rows[0] || null;
  },

  async setStatus(db, surveyId, status) {
    await db.query('UPDATE surveys SET status = $2 WHERE survey_id = $1', [surveyId, status]);
  },

  async deleteQuestions(db, surveyId) {
    await db.query('DELETE FROM survey_questions WHERE survey_id = $1', [surveyId]);
  },

  async insertQuestion(db, surveyId, adminId, q) {
    // options is a list like ["Yes","No"]; the database stores it as JSON text.
    const options = q.options ? JSON.stringify(q.options) : null;
    await db.query(
      `INSERT INTO survey_questions (admin_id, survey_id, question_text, question_type, options, is_required)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [adminId, surveyId, q.questionText, q.questionType, options, q.isRequired === true]
    );
  },

  async deleteTargets(db, surveyId) {
    await db.query('DELETE FROM survey_targets WHERE survey_id = $1', [surveyId]);
  },

  // One row for every (department, year) pair. unnest + CROSS JOIN makes all the pairs.
  async insertTargets(db, surveyId, departmentIds, years) {
    await db.query(
      `INSERT INTO survey_targets (survey_id, department_id, graduation_year)
       SELECT $1, d, y FROM unnest($2::int[]) AS d CROSS JOIN unnest($3::int[]) AS y`,
      [surveyId, departmentIds, years]
    );
  },

  async allDepartmentIds(db) {
    const res = await db.query('SELECT department_id FROM departments');
    return res.rows.map((r) => r.department_id);
  },

  async existingDepartmentIds(db, ids) {
    const res = await db.query(
      'SELECT department_id FROM departments WHERE department_id = ANY($1::int[])', [ids]);
    return res.rows.map((r) => r.department_id);
  },

  async countQuestions(db, surveyId) {
    const res = await db.query('SELECT count(*) FROM survey_questions WHERE survey_id = $1', [surveyId]);
    return Number(res.rows[0].count);
  },

  async countTargets(db, surveyId) {
    const res = await db.query('SELECT count(*) FROM survey_targets WHERE survey_id = $1', [surveyId]);
    return Number(res.rows[0].count);
  },

  // How many ACTIVE alumni match the survey's departments + graduation years?
  async countTargetedAlumni(db, surveyId) {
    const res = await db.query(
      `SELECT count(DISTINCT a.alumni_id)
       FROM survey_targets t
       JOIN alumni a ON a.department_id = t.department_id AND a.graduation_year = t.graduation_year
       JOIN users u  ON u.user_id = a.user_id AND u.status = 'ACTIVE'
       WHERE t.survey_id = $1`,
      [surveyId]
    );
    return Number(res.rows[0].count);
  },

  async getQuestions(db, surveyId) {
    const res = await db.query(
      'SELECT * FROM survey_questions WHERE survey_id = $1 ORDER BY question_id', [surveyId]);
    return res.rows;
  },

  async getTargets(db, surveyId) {
    const res = await db.query(
      `SELECT t.department_id, d.department_name, t.graduation_year
       FROM survey_targets t JOIN departments d ON d.department_id = t.department_id
       WHERE t.survey_id = $1 ORDER BY d.department_name, t.graduation_year`,
      [surveyId]
    );
    return res.rows;
  },

  async listSurveys(db = pool) {
    const res = await db.query(
      `SELECT s.*,
         (SELECT count(*) FROM survey_questions q WHERE q.survey_id = s.survey_id) AS question_count,
         (SELECT count(*) FROM survey_responses r WHERE r.survey_id = s.survey_id) AS response_count
       FROM surveys s ORDER BY s.survey_id DESC`
    );
    return res.rows;
  },
};

module.exports = { surveyRepository };
