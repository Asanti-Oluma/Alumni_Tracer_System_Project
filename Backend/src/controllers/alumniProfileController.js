
const alumniProfileService = require("../services/alumniProfileService");
const { validateProfile } = require("../validators/alumniProfileValidator");

async function getMyProfile(req, res, next) {
  try {
    const profile = await alumniProfileService.getMyProfile(
      req.user.user_id
    );

    res.status(200).json({
      message: "Profile retrieved successfully.",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
}

async function updateMyProfile(req, res, next) {
  try {
    const errors = validateProfile(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        error: "Invalid input. Please correct and resubmit.",
        details: errors,
      });
    }

    const updatedProfile = await alumniProfileService.updateMyProfile(
      req.user.user_id,
      {
        email: req.body.email.trim(),
        phone: req.body.phone?.trim() || null,
        address: req.body.address?.trim() || null,
        profile_picture: req.file
          ? `/uploads/profile-pictures/${req.file.filename}`
          : req.body.profile_picture?.trim() || null
      }
    );

    res.status(200).json({
      message: "Profile updated successfully.",
      data: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyProfile,
  updateMyProfile,
};
