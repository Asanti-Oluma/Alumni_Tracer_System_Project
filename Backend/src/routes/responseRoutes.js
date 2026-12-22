// ROUTES for Part C. Mounted at /api/my-surveys. Only ALUMNI may use them.

const express = require('express');
const router = express.Router();

const { authenticateJWT, requireRole } = require('../middleware/auth');   // Person 1
const { validateBody } = require('../middleware/validate');               // Person 1
const { submitResponseSchema } = require('../validators/responseValidator');
const { responseController } = require('../controllers/responseController');

router.get('/',             authenticateJWT, requireRole('ALUMNI'), responseController.list);
router.get('/:id',          authenticateJWT, requireRole('ALUMNI'), responseController.getOne);
router.post('/:id/response', authenticateJWT, requireRole('ALUMNI'), validateBody(submitResponseSchema), responseController.submit);

module.exports = router;
