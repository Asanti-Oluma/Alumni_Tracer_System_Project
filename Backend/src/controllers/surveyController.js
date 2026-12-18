// CONTROLLER = the "receptionist". It reads the request, calls the service,
// and sends the answer back. No rules and no SQL here.
// req.user is filled in by Person 1's authenticateJWT (it has user_id and admin_id).

const { surveyService } = require('../services/surveyService');

// Sends the right error response. Errors use the key "error", like Person 1's code.
function sendError(res, err) {
  if (err.status) {
    const body = { error: err.message };
    if (err.errors) body.errors = err.errors;
    return res.status(err.status).json(body);
  }
  // errors that come straight from PostgreSQL (e.g. a CHECK rule was broken)
  if (err.code === '23505') return res.status(409).json({ error: 'Duplicate record' });
  if (err.code === '23503' || err.code === '23514') return res.status(400).json({ error: 'Invalid data' });
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}

// Turns "/api/surveys/5" into the number 5 (or null if it is not a number).
function getSurveyId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const surveyController = {
  async create(req, res) {
    try {
      const survey = await surveyService.createSurvey(req.user, req.body);
      const message = req.body.publish === true ? 'Survey published successfully' : 'Survey saved as draft';
      res.status(201).json({ message, survey });
    } catch (err) { sendError(res, err); }
  },

  async update(req, res) {
    const id = getSurveyId(req);
    if (!id) return res.status(400).json({ error: 'Invalid survey id' });
    try {
      const survey = await surveyService.updateSurvey(req.user, id, req.body);
      res.json({ message: req.body.publish === true ? 'Survey published successfully' : 'Draft updated', survey });
    } catch (err) { sendError(res, err); }
  },

  async publish(req, res) {
    const id = getSurveyId(req);
    if (!id) return res.status(400).json({ error: 'Invalid survey id' });
    try {
      const survey = await surveyService.publishSurvey(req.user, id);
      res.json({ message: 'Survey published successfully', survey });
    } catch (err) { sendError(res, err); }
  },

  async list(req, res) {
    try {
      res.json({ surveys: await surveyService.getAllSurveys() });
    } catch (err) { sendError(res, err); }
  },

  async getOne(req, res) {
    const id = getSurveyId(req);
    if (!id) return res.status(400).json({ error: 'Invalid survey id' });
    try {
      res.json({ survey: await surveyService.getSurvey(id) });
    } catch (err) { sendError(res, err); }
  },
};

module.exports = { surveyController };
