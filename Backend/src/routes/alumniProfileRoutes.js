
const express = require("express");
const controller = require("../controllers/alumniProfileController");

const {
  authenticateJWT,
  requireRole,
} = require("../middleware/auth");

const {
  handleProfilePictureUpload,
} = require("../middleware/upload");

const router = express.Router();

// Only authenticated alumni can access these routes.
router.use(authenticateJWT, requireRole("ALUMNI"));

// View own profile.
router.get("/me", controller.getMyProfile);

// Update profile and optionally upload a picture.
router.put(
  "/me",
  handleProfilePictureUpload,
  controller.updateMyProfile
);

module.exports = router;
