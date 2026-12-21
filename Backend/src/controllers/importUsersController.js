const { parseAndValidateFile } = require("../validators/importUserValidator");
const { bulkAlumniImport } = require("../services/importAlumniService");

async function importAlumni(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }
    const requiredCols = ["name", "email", "phone", "role_id","student_id","department_id","degree","graduation_year","address", "cgpa", "major_cgpa","exit_exam_score","profile_picture"];
    const rows = parseAndValidateFile(req.file.buffer, requiredCols);
    const result = await bulkAlumniImport(rows, req.user?.user_id || null);

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { importAlumni }; 