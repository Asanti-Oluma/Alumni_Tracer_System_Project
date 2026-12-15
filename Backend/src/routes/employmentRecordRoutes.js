const express = require("express");
const controller = require("../controllers/employmentRecordController");
const { authenticateJWT, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(authenticateJWT, requireRole("ALUMNI"));

router.get("/me", controller.listMine);
router.post("/", controller.create);

// This test route also requires an ALUMNI login because router.use is above it.
router.get("/test", (req, res) => {
  res.json({ message: "Employment routes are mounted" });
});

module.exports = router;
