const service = require("../services/employmentRecordService");
const {
  validateEmploymentRecord,
} = require("../validators/employmentRecordValidator");

async function create(req, res, next) {
  const errors = validateEmploymentRecord(req.body);

  if (errors.length) {
    return res.status(400).json({ errors });
  }

  try {
    const record = await service.addRecord(req.user.user_id, req.body);
    return res.status(201).json({ data: record });
  } catch (error) {
    return next(error);
  }
}

async function listMine(req, res, next) {
  try {
    const records = await service.getMyRecords(req.user.user_id);
    return res.json({ data: records });
  } catch (error) {
    return next(error);
  }
}

module.exports = { create, listMine };
