
const surveyResponseService = require(
  "../services/surveyResponseService"
);

// Get survey responses
async function getSurveyResponses(req, res, next) {
  try {
    const surveyId = Number(req.params.surveyId);

    if (!Number.isInteger(surveyId) || surveyId <= 0) {
      return res.status(400).json({
        error: "Invalid survey ID.",
      });
    }

    const result =
      await surveyResponseService.getSurveyResponses(surveyId);

    return res.status(200).json({
      message: "Survey responses retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSurveyResponses,
};
