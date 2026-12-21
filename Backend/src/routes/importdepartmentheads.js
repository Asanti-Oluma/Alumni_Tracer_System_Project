const express = require("express");
const { uploadSheet } = require("../middleware/uploadMiddleware");
const { importHead } = require("../controllers/importHeadController");
const { authenticateJWT, requireRole } = require("../middleware/auth");

const router = express.Router();

router.post("/import",authenticateJWT, requireRole("admin"), uploadSheet.single("file"), importHead);

module.exports = router;