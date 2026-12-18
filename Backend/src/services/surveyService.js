// SERVICE = the rules of the system ("what is allowed?").
// It decides, checks, and calls the repository to talk to the database.

const pool = require('../config/db');
const { surveyRepository } = require('../repositories/surveyRepository');
const { auditRepository } = require('../repositories/auditRepository'); // Person 1's file

// ---------- small helpers ----------

// Stops the work and tells the controller which HTTP status to send back.
function fail(status, message, errors) {
  const err = new Error(message);
  err.status = status;
  err.errors = errors;
  throw err;
}

// A TRANSACTION = "do all these database steps, or none of them".
// If any step fails we ROLLBACK, so we never keep half a survey.
async function inTransaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// The stored status can be old (nobody changed it yet), so we also look at the dates.
function currentStatus(survey) {
  if (survey.status === 'DRAFT' || survey.status === 'ARCHIVED') return survey.status;
  const now = new Date();
  if (now >= new Date(survey.close_date)) return 'CLOSED';
  if (now >= new Date(survey.open_date)) return 'OPEN';
  return 'SCHEDULED';
}

// Converts a database row (snake_case) to the JSON the frontend receives (camelCase).
function formatSurvey(s, extra) {
  return {
    id: s.survey_id, title: s.title, description: s.description, status: currentStatus(s),
    openDate: s.open_date, closeDate: s.close_date, createdBy: s.created_by, createdAt: s.created_at,
    ...extra,
  };
}

// ---------- steps used by several use cases ----------

// Saves the questions and targets of a survey (replacing any old ones).
async function saveQuestionsAndTargets(db, surveyId, adminId, body) {
  await surveyRepository.deleteQuestions(db, surveyId);
  await surveyRepository.deleteTargets(db, surveyId);

  for (const q of body.questions || []) {
    await surveyRepository.insertQuestion(db, surveyId, adminId, q);
  }

  if (body.targets) {
    let departmentIds = body.targets.departmentIds;
    if (departmentIds === 'ALL') {
      departmentIds = await surveyRepository.allDepartmentIds(db);
    } else {
      const found = await surveyRepository.existingDepartmentIds(db, departmentIds);
      const missing = departmentIds.filter((id) => !found.includes(id));
      if (missing.length) fail(400, `Unknown department id(s): ${missing.join(', ')}`);
    }
    await surveyRepository.insertTargets(db, surveyId, departmentIds, body.targets.graduationYears);
  }
}

// DRAFT -> SCHEDULED or OPEN, after checking that the survey is complete.
async function publish(db, survey) {
  if (survey.status !== 'DRAFT') fail(409, 'Only draft surveys can be published');
  const id = survey.survey_id;

  if ((await surveyRepository.countQuestions(db, id)) === 0) fail(400, 'Survey must have at least one question');
  if ((await surveyRepository.countTargets(db, id)) === 0) fail(400, 'Select at least one department and graduation year');
  if (new Date(survey.close_date) <= new Date()) fail(400, 'Close date has already passed');
  if ((await surveyRepository.countTargetedAlumni(db, id)) === 0) fail(400, 'The target group is empty: no active alumni match');

  const status = new Date(survey.open_date) <= new Date() ? 'OPEN' : 'SCHEDULED';
  await surveyRepository.setStatus(db, id, status);
}

// Person 1's login already puts admin_id inside req.user (null if the user is not an admin).
function requireAdminId(user) {
  if (!user.admin_id) fail(403, 'Only admins can manage surveys');
  return user.admin_id;
}

// ---------- the use cases (called by the controller) ----------

const surveyService = {
  // "Save draft" or "Publish survey" on a NEW survey.
  // `user` is req.user from Person 1's login (it has user_id and admin_id).
  async createSurvey(user, body) {
    const adminId = requireAdminId(user);

    const surveyId = await inTransaction(async (db) => {
      const id = await surveyRepository.insertSurvey(db, adminId, user.user_id, body);
      await saveQuestionsAndTargets(db, id, adminId, body);
      if (body.publish === true) await publish(db, await surveyRepository.findSurveyForUpdate(db, id));
      return id;
    });

    await auditRepository.recordAction(user.user_id, body.publish ? 'SURVEY_PUBLISHED' : 'SURVEY_CREATED', `survey:${surveyId}`);
    return surveyService.getSurvey(surveyId);
  },

  // Edit a DRAFT (and optionally publish it)
  async updateSurvey(user, surveyId, body) {
    const adminId = requireAdminId(user);

    await inTransaction(async (db) => {
      const survey = await surveyRepository.findSurveyForUpdate(db, surveyId);
      if (!survey) fail(404, 'Survey not found');
      if (survey.status !== 'DRAFT') fail(409, 'Only draft surveys can be edited');

      await surveyRepository.updateSurvey(db, surveyId, body);
      await saveQuestionsAndTargets(db, surveyId, adminId, body);
      if (body.publish === true) await publish(db, await surveyRepository.findSurveyForUpdate(db, surveyId));
    });

    await auditRepository.recordAction(user.user_id, body.publish ? 'SURVEY_PUBLISHED' : 'SURVEY_UPDATED', `survey:${surveyId}`);
    return surveyService.getSurvey(surveyId);
  },

  // Publish a draft that was already saved
  async publishSurvey(user, surveyId) {
    requireAdminId(user);

    await inTransaction(async (db) => {
      const survey = await surveyRepository.findSurveyForUpdate(db, surveyId);
      if (!survey) fail(404, 'Survey not found');
      await publish(db, survey);
    });

    await auditRepository.recordAction(user.user_id, 'SURVEY_PUBLISHED', `survey:${surveyId}`);
    return surveyService.getSurvey(surveyId);
  },

  async getAllSurveys() {
    const rows = await surveyRepository.listSurveys();
    return rows.map((s) => formatSurvey(s, {
      questionCount: Number(s.question_count),
      responseCount: Number(s.response_count),
    }));
  },

  async getSurvey(surveyId) {
    const survey = await surveyRepository.findSurvey(pool, surveyId);
    if (!survey) fail(404, 'Survey not found');
    const questions = await surveyRepository.getQuestions(pool, surveyId);
    const targets = await surveyRepository.getTargets(pool, surveyId);
    const targetedAlumniCount = await surveyRepository.countTargetedAlumni(pool, surveyId);

    return formatSurvey(survey, {
      targetedAlumniCount,
      questions: questions.map((q) => ({
        id: q.question_id, questionText: q.question_text, questionType: q.question_type,
        options: q.options, isRequired: q.is_required,
      })),
      targets: targets.map((t) => ({
        departmentId: t.department_id, departmentName: t.department_name, graduationYear: t.graduation_year,
      })),
    });
  },
};

module.exports = { surveyService };
