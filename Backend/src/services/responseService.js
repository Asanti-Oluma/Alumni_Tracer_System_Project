// SERVICE for Part C. Rules from SRS FR-08 / US-07:
//  the survey must be open, the alumnus must be targeted, no second submission,
//  required questions must be answered.

const pool = require('../config/db');
const { surveyRepository } = require('../repositories/surveyRepository');
const { responseRepository } = require('../repositories/responseRepository');

function fail(status, message, errors) {
  const err = new Error(message);
  err.status = status;
  err.errors = errors;
  throw err;
}

// Person 1's login puts alumni_id inside req.user (null if the user is not an alumnus).
function requireAlumniId(user) {
  if (!user.alumni_id) fail(403, 'Only alumni can answer surveys');
  return user.alumni_id;
}

// Runs all the "may this alumnus answer this survey?" checks, in the order of the SRS.
async function loadSurveyForAlumnus(alumniId, surveyId) {
  const survey = await responseRepository.findSurveyForAnswering(pool, surveyId);
  if (!survey || survey.status === 'DRAFT') fail(404, 'Survey not found'); // drafts are invisible to alumni
  if (!(await responseRepository.isTargeted(pool, surveyId, alumniId))) fail(403, 'This survey is not meant for you');
  if (survey.status === 'ARCHIVED' || survey.has_closed) fail(409, 'Survey closed');
  if (!survey.has_opened) fail(409, 'This survey is not open yet');
  return survey;
}

// ---------- checking the answers ----------

const isEmpty = (v) =>
  v === undefined || v === null || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);

// Checks ONE answer against its question. Returns { value } (cleaned) or { problem }.
function checkOneAnswer(q, v) {
  const options = q.options || [];

  switch (q.question_type) {
    case 'text':
      if (typeof v !== 'string' || v.length > 2000) return { problem: 'Answer must be text of up to 2000 characters' };
      return { value: v.trim() };

    case 'single choice':
      if (typeof v !== 'string' || !options.includes(v)) return { problem: 'Choose one of the listed options' };
      return { value: v };

    case 'multiple choice':
      if (!Array.isArray(v) || !v.every((x) => options.includes(x)) || new Set(v).size !== v.length)
        return { problem: 'Choose from the listed options only (each at most once)' };
      return { value: v };

    case 'number': {
      const n = typeof v === 'string' ? Number(v) : v;
      if (typeof n !== 'number' || !Number.isFinite(n)) return { problem: 'Answer must be a number' };
      return { value: n };
    }

    case 'rating': {
      const n = typeof v === 'string' ? Number(v) : v;
      if (!Number.isInteger(n) || n < 1 || n > 5) return { problem: 'Rating must be a whole number from 1 to 5' };
      return { value: n };
    }

    default:
      return { problem: 'Unknown question type' };
  }
}

// Checks every answer. Returns the answers to save as { "<questionId>": value }.
// Problems are collected in a list, so the page can highlight every bad question at once.
function checkAnswers(questions, answers) {
  const errors = [];
  const saved = {};
  const given = new Map();

  for (const a of answers) {
    if (!questions.some((q) => q.question_id === a.questionId)) {
      errors.push({ questionId: a.questionId, message: 'This question is not part of the survey' });
    } else if (given.has(a.questionId)) {
      errors.push({ questionId: a.questionId, message: 'This question was answered twice' });
    } else {
      given.set(a.questionId, a.answer);
    }
  }

  for (const q of questions) {
    const value = given.get(q.question_id);
    if (isEmpty(value)) {
      if (q.is_required) errors.push({ questionId: q.question_id, message: 'This question is required' });
      continue; // optional and unanswered: skip it
    }
    const result = checkOneAnswer(q, value);
    if (result.problem) errors.push({ questionId: q.question_id, message: result.problem });
    else saved[q.question_id] = result.value;
  }

  if (errors.length === 0 && Object.keys(saved).length === 0) {
    errors.push({ message: 'Please answer at least one question' });
  }
  return { errors, saved };
}

// ---------- the use cases ----------

const responseService = {
  // "My surveys" page
  async listMySurveys(user) {
    const alumniId = requireAlumniId(user);
    const rows = await responseRepository.listAvailable(pool, alumniId);
    return rows.map((s) => ({
      id: s.survey_id, title: s.title, description: s.description,
      openDate: s.open_date, closeDate: s.close_date,
      questionCount: Number(s.question_count),
      submitted: s.submitted, submittedAt: s.submitted_at,
    }));
  },

  // The survey form: questions to fill in
  async getSurveyToAnswer(user, surveyId) {
    const alumniId = requireAlumniId(user);
    const survey = await loadSurveyForAlumnus(alumniId, surveyId);
    const questions = await surveyRepository.getQuestions(pool, surveyId);
    const existing = await responseRepository.findResponse(pool, surveyId, alumniId);

    return {
      id: survey.survey_id, title: survey.title, description: survey.description,
      openDate: survey.open_date, closeDate: survey.close_date,
      alreadySubmitted: existing !== null,
      questions: questions.map((q) => ({
        id: q.question_id, questionText: q.question_text, questionType: q.question_type,
        options: q.options, isRequired: q.is_required,
      })),
    };
  },

  // "Submit" button
  async submitResponse(user, surveyId, body) {
    const alumniId = requireAlumniId(user);
    await loadSurveyForAlumnus(alumniId, surveyId);

    if (await responseRepository.findResponse(pool, surveyId, alumniId)) fail(409, 'Already submitted');

    const questions = await surveyRepository.getQuestions(pool, surveyId);
    const { errors, saved } = checkAnswers(questions, body.answers);
    if (errors.length) fail(400, 'Some answers are missing or invalid', errors);

    try {
      const row = await responseRepository.insertResponse(pool, surveyId, alumniId, saved);
      return { id: row.response_id, submittedAt: row.submitted_at };
    } catch (err) {
      // The database rule UNIQUE(survey_id, alumni_id) catches a double click or two tabs at once.
      if (err.code === '23505') fail(409, 'Already submitted');
      throw err;
    }
  },
};

module.exports = { responseService };
