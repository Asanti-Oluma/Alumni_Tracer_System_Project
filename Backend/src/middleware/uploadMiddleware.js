const multer = require("multer");

const uploadSheet = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!/\.(xlsx|csv)$/i.test(file.originalname)) {
      const err = new Error("Invalid file format. Only .xlsx and .csv are allowed.");
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

module.exports = { uploadSheet };