
const express = require("express");

const controller = require(
  "../controllers/surveyResponseController"
);

const {
  authenticateJWT,
  requireRole,
} = require("../middleware/auth");

const router = express.Router();

// Only authenticated administrators can view survey responses
router.use(authenticateJWT, requireRole("ADMIN"));

// GET /api/survey-responses/:surveyId
router.get("/:surveyId", controller.getSurveyResponses);

module.exports = router;
