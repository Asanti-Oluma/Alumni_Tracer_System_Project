const express = require("express");
const { uploadSheet } = require("../middleware/uploadMiddleware");
const { importAlumni } = require("../controllers/importUsersController");

const router = express.Router();

// Later, add auth/RBAC middleware before uploadSpreadsheet:
// router.post("/import", authenticateJWT, requireRole("Admin"), uploadSpreadsheet.single("file"), importUsers);
router.post("/import", uploadSheet.single("file"), importAlumni);

module.exports = router;