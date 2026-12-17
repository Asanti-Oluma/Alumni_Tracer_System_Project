
function validateProfile(profile) {
  const errors = [];

    // Only these fields are allowed to be updated.
  const allowedFields = [
    "email",
    "phone",
    "address",
    "profile_picture",
  ];

  // Reject read-only fields and any unexpected fields.
  Object.keys(profile).forEach((field) => {
    if (!allowedFields.includes(field)) {
      errors.push(`Field "${field}" cannot be updated.`);
    }
  });

  // Validate email
  if (!profile.email || typeof profile.email !== "string") {
    errors.push("Email is required.");
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(profile.email.trim())) {
      errors.push("Enter a valid email address.");
    }
  }

  // Validate phone number
  if (
    profile.phone !== null &&
    profile.phone !== undefined &&
    profile.phone !== ""
  ) {
    if (typeof profile.phone !== "string") {
      errors.push("Phone number must be text.");
    } else {
      const phoneRegex = /^\+?[0-9\s()-]{7,20}$/;

      if (!phoneRegex.test(profile.phone.trim())) {
        errors.push("Enter a valid phone number.");
      }
    }
  }

  // Validate address
  if (
    profile.address !== null &&
    profile.address !== undefined &&
    typeof profile.address !== "string"
  ) {
    errors.push("Address must be text.");
  }

  if (
    typeof profile.address === "string" &&
    profile.address.length > 1000
  ) {
    errors.push("Address cannot exceed 1000 characters.");
  }

  // Validate profile picture URL (optional)
  if (
    profile.profile_picture !== null &&
    profile.profile_picture !== undefined &&
    profile.profile_picture !== ""
  ) {
    if (typeof profile.profile_picture !== "string") {
      errors.push("Profile picture must be a valid URL.");
    } else {
      try {
        const url = new URL(profile.profile_picture);

        if (!["http:", "https:"].includes(url.protocol)) {
          errors.push("Profile picture must use HTTP or HTTPS.");
        }
      } catch {
        errors.push("Profile picture must be a valid URL.");
      }
    }
  }

  return errors;
}

module.exports = { validateProfile };
