const express = require("express");
const { uploadSheet } = require("../middleware/uploadMiddleware");
const { importHead } = require("../controllers/importHeadController");

const router = express.Router();

// Later, add auth/RBAC middleware before uploadSpreadsheet:
// router.post("/import", authenticateJWT, requireRole("Admin"), uploadSpreadsheet.single("file"), importUsers);
router.post("/import", uploadSheet.single("file"), importHead);

module.exports = router;