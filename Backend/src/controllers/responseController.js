// CONTROLLER for Part C: reads the request, calls the service, sends the answer.
// req.user comes from Person 1's authenticateJWT (it has alumni_id for alumni).

const { responseService } = require('../services/responseService');

// Same helper as in surveyController.js
function sendError(res, err) {
  if (err.status) {
    const body = { error: err.message };
    if (err.errors) body.errors = err.errors;
    return res.status(err.status).json(body);
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}

function getSurveyId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const responseController = {
  async list(req, res) {
    try {
      res.json({ surveys: await responseService.listMySurveys(req.user) });
    } catch (err) { sendError(res, err); }
  },

  async getOne(req, res) {
    const id = getSurveyId(req);
    if (!id) return res.status(400).json({ error: 'Invalid survey id' });
    try {
      res.json({ survey: await responseService.getSurveyToAnswer(req.user, id) });
    } catch (err) { sendError(res, err); }
  },

  async submit(req, res) {
    const id = getSurveyId(req);
    if (!id) return res.status(400).json({ error: 'Invalid survey id' });
    try {
      const response = await responseService.submitResponse(req.user, id, req.body);
      res.status(201).json({ message: 'Survey submitted. Thank you.', response });
    } catch (err) { sendError(res, err); }
  },
};

module.exports = { responseController };
