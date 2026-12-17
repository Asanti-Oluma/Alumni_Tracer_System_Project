
const alumniProfileRepository = require("../repositories/alumniProfileRepository");

async function getMyProfile(userId) {
  const profile =
    await alumniProfileRepository.findProfileByUserId(userId);

  if (!profile) {
    const error = new Error("Alumni profile not found.");
    error.status = 404;
    throw error;
  }

  return profile;
}

async function updateMyProfile(userId, profileData) {
  // Check that the logged-in user has an alumni profile.
  const existingProfile =
    await alumniProfileRepository.findProfileByUserId(userId);

  if (!existingProfile) {
    const error = new Error("Alumni profile not found.");
    error.status = 404;
    throw error;
  }

  try {
    await alumniProfileRepository.updateProfile(userId, profileData);
  } catch (error) {
    // PostgreSQL unique violation: duplicate email.
    if (error.code === "23505") {
      const duplicateError = new Error(
        "This email address is already in use."
      );
      duplicateError.status = 409;
      throw duplicateError;
    }

    throw error;
  }

  return getMyProfile(userId);
}

module.exports = {
  getMyProfile,
  updateMyProfile,
};
