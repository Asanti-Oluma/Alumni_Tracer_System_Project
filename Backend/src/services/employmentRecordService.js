const repository = require("../repositories/employmentRecordRepository");

async function addRecord(userId, record) {
  const alumniId = await repository.findAlumniIdByUserId(userId);

  if (!alumniId) {
    const error = new Error("No alumni profile is linked to this account");
    error.status = 404;
    throw error;
  }

  return repository.createEmploymentRecord(alumniId, record);
}

async function getMyRecords(userId) {
  const alumniId = await repository.findAlumniIdByUserId(userId);

  if (!alumniId) {
    const error = new Error("No alumni profile is linked to this account");
    error.status = 404;
    throw error;
  }

  return repository.listEmploymentRecords(alumniId);
}

module.exports = { addRecord, getMyRecords };
