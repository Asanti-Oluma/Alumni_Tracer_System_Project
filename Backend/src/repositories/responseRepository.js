// REPOSITORY for Part C (alumni answering surveys). Only SQL lives here.
// (Reading a survey's questions reuses surveyRepository.getQuestions.)

const responseRepository = {
  // Surveys this alumnus can answer RIGHT NOW:
  //  - published (SCHEDULED/OPEN) and between its open and close dates
  //  - meant for this alumnus (their department + graduation year is a target)
  // "submitted" tells the page whether to show "Start survey" or "Completed".
  async listAvailable(db, alumniId) {
    const res = await db.query(
      `SELECT s.survey_id, s.title, s.description, s.open_date, s.close_date,
              (SELECT count(*) FROM survey_questions q WHERE q.survey_id = s.survey_id) AS question_count,
              (r.response_id IS NOT NULL) AS submitted,
              r.submitted_at
       FROM surveys s
       LEFT JOIN survey_responses r ON r.survey_id = s.survey_id AND r.alumni_id = $1
       WHERE s.status IN ('SCHEDULED', 'OPEN')
         AND s.open_date <= now() AND s.close_date > now()
         AND EXISTS (
           SELECT 1 FROM survey_targets t
           JOIN alumni a ON a.alumni_id = $1
                        AND a.department_id = t.department_id
                        AND a.graduation_year = t.graduation_year
           WHERE t.survey_id = s.survey_id)
       ORDER BY s.close_date`,
      [alumniId]
    );
    return res.rows;
  },

  // The survey plus two true/false flags, worked out with the database clock.
  async findSurveyForAnswering(db, surveyId) {
    const res = await db.query(
      `SELECT *, (now() >= open_date) AS has_opened, (now() >= close_date) AS has_closed
       FROM surveys WHERE survey_id = $1`,
      [surveyId]
    );
    return res.rows[0] || null;
  },

  // Is this alumnus in the survey's target group?
  async isTargeted(db, surveyId, alumniId) {
    const res = await db.query(
      `SELECT 1 FROM survey_targets t
       JOIN alumni a ON a.alumni_id = $2
                    AND a.department_id = t.department_id
                    AND a.graduation_year = t.graduation_year
       WHERE t.survey_id = $1 LIMIT 1`,
      [surveyId, alumniId]
    );
    return res.rows.length > 0;
  },

  async findResponse(db, surveyId, alumniId) {
    const res = await db.query(
      'SELECT response_id, submitted_at FROM survey_responses WHERE survey_id = $1 AND alumni_id = $2',
      [surveyId, alumniId]
    );
    return res.rows[0] || null;
  },

  // One row holds ALL the answers (as JSON), so the save is all-or-nothing by itself.
  async insertResponse(db, surveyId, alumniId, answers) {
    const res = await db.query(
      `INSERT INTO survey_responses (survey_id, alumni_id, answers)
       VALUES ($1, $2, $3::jsonb)
       RETURNING response_id, submitted_at`,
      [surveyId, alumniId, JSON.stringify(answers)]
    );
    return res.rows[0];
  },
};

module.exports = { responseRepository };
