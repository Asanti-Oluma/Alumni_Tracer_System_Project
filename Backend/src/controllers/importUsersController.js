const { parseAndValidateFile } = require("../validators/importUserValidator");
const { bulkAlumniImport } = require("../services/importAlumniService");

async function importAlumni(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const rows = parseAndValidateFile(req.file.buffer);
    const result = await bulkAlumniImport(rows, req.user?.user_id || null);

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { importAlumni }; 