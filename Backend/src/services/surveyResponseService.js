
const surveyResponseRepository = require(
  "../repositories/surveyResponseRepository"
);

// Get survey information and its submitted responses
async function getSurveyResponses(surveyId) {
  const survey =
    await surveyResponseRepository.findSurveyById(surveyId);

  if (!survey) {
    const error = new Error("Survey not found.");
    error.status = 404;
    throw error;
  }

  const summary =
    await surveyResponseRepository.getSurveyResponseSummary(
      surveyId
    );

  const responses =
    await surveyResponseRepository.listSurveyResponses(
      surveyId
    );

  return {
    survey,
    summary,
    responses,
  };
}

module.exports = {
  getSurveyResponses,
};
