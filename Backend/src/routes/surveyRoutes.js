// ROUTES = the list of URLs. Each line reads left to right:
//   URL -> must be logged in -> must be an ADMIN -> data must be valid -> run the controller function

const express = require('express');
const router = express.Router();

const { authenticateJWT, requireRole } = require('../middleware/auth');   // Person 1
const { validateBody } = require('../middleware/validate');               // Person 1
const { saveSurveySchema } = require('../validators/surveyValidator');    // mine
const { surveyController } = require('../controllers/surveyController');  // mine

router.post('/',            authenticateJWT, requireRole('ADMIN'), validateBody(saveSurveySchema), surveyController.create);
router.get('/',             authenticateJWT, requireRole('ADMIN'), surveyController.list);
router.get('/:id',          authenticateJWT, requireRole('ADMIN'), surveyController.getOne);
router.put('/:id',          authenticateJWT, requireRole('ADMIN'), validateBody(saveSurveySchema), surveyController.update);
router.post('/:id/publish', authenticateJWT, requireRole('ADMIN'), surveyController.publish);

module.exports = router;
