const express = require('express');
const router = express.Router();

const { authenticateJWT, requireRole } = require('../middleware/auth');
const { analyticsController } = require('../controllers/analyticsController');

router.get(
  '/department',
  authenticateJWT,
  requireRole('DEPARTMENT_HEAD'),
  analyticsController.getDepartmentDashboard
);

router.get(
  '/admin',
  authenticateJWT,
  requireRole('ADMIN'),
  analyticsController.getAdminDashboard
);

router.get(
  '/department/export',
  authenticateJWT,
  requireRole('DEPARTMENT_HEAD'),
  analyticsController.exportDepartmentDashboard
);

router.get(
  '/admin/export',
  authenticateJWT,
  requireRole('ADMIN'),
  analyticsController.exportAdminDashboard
);

router.get(
  '/department/export/pdf',
  authenticateJWT,
  requireRole('DEPARTMENT_HEAD'),
  analyticsController.exportDepartmentDashboardPdf
);

router.get(
  '/admin/export/pdf',
  authenticateJWT,
  requireRole('ADMIN'),
  analyticsController.exportAdminDashboardPdf
);

module.exports = router;
