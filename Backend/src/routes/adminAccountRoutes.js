const express = require("express");
const router = express.Router();

const { authenticateJWT, requireRole } = require("../middleware/auth");
const { adminAccountController } = require("../controllers/adminAccountController");

router.get(
  "/",
  authenticateJWT,
  requireRole("ADMIN"),
  adminAccountController.getAccounts
);

router.patch(
  "/:userId/deactivate",
  authenticateJWT,
  requireRole("ADMIN"),
  adminAccountController.deactivateAccount
);

router.post(
  "/bulk-deactivate",
  authenticateJWT,
  requireRole("ADMIN"),
  adminAccountController.bulkDeactivateAccounts
);

router.patch(
  "/:userId/reactivate",
  authenticateJWT,
  requireRole("ADMIN"),
  adminAccountController.reactivateAccount
);

router.post(
  "/:userId/reset-password",
  authenticateJWT,
  requireRole("ADMIN"),
  adminAccountController.resetAccountPassword
);

router.patch(
  "/:userId/academic-record",
  authenticateJWT,
  requireRole("ADMIN"),
  adminAccountController.updateAcademicRecord
);

module.exports = router;
