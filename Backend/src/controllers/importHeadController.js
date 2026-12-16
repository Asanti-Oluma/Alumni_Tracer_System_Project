const { parseAndValidateFile } = require("../validators/importUserValidator");
const { bulkHeadImport } = require("../services/importHeadService");

async function importHead(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }
    const requiredCols = ["name", "email", "phone", "department_id"]
    const rows = parseAndValidateFile(req.file.buffer, requiredCols);
    const result = await bulkHeadImport(rows, req.user?.user_id || null);

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { importHead }; 
