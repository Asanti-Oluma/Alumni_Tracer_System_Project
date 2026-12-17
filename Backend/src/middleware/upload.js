
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Location where profile pictures will be stored.
const uploadDirectory = path.join(
  __dirname,
  "../../uploads/profile-pictures"
);

// Create the directory if it does not exist.
fs.mkdirSync(uploadDirectory, { recursive: true });

// Configure where and how uploaded files are stored.
const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const uniqueName =
      `profile-${req.user.user_id}-${Date.now()}` +
      path.extname(file.originalname).toLowerCase();

    callback(null, uniqueName);
  },
});

// Allow only supported image types.
function imageFileFilter(req, file, callback) {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new Error("Only JPG, PNG, and WEBP images are allowed."));
  }
}

// Configure Multer.
const uploadProfilePicture = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 300 * 1024,
  },
});

// Handle Multer errors and return clear API responses.
function handleProfilePictureUpload(req, res, next) {
  uploadProfilePicture.single("profile_picture")(
    req,
    res,
    (error) => {
      if (error) {
        if (error instanceof multer.MulterError &&
            error.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            error: "Profile picture must not exceed 300 KB.",
          });
        }

        return res.status(400).json({
          error: error.message || "Invalid profile picture.",
        });
      }

      next();
    }
  );
}

module.exports = { handleProfilePictureUpload };
