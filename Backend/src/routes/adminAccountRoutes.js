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

module.exports = router;
