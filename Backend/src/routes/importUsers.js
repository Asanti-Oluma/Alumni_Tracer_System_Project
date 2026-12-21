const express = require("express");
const { uploadSheet } = require("../middleware/uploadMiddleware");
const { importAlumni } = require("../controllers/importUsersController");
const { authenticateJWT, requireRole } = require("../middleware/auth");

const router = express.Router();

router.post("/import", authenticateJWT, requireRole("admin"), uploadSheet.single("file"), importAlumni);

module.exports = router;