const adminAccountRepository = require("../repositories/adminAccountRepository");
const { httpError } = require("../utils/httpError");

async function searchAccounts(searchTerm = "", page = 1, limit = 10) {
  const normalizedSearch = String(searchTerm).trim();

  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (
    !Number.isInteger(parsedPage) ||
    parsedPage < 1 ||
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > 100
  ) {
    throw httpError(400, "Invalid pagination parameters.");
  }

  const offset = (parsedPage - 1) * parsedLimit;

  const [accounts, total] = await Promise.all([
    adminAccountRepository.searchAccounts(
      normalizedSearch,
      parsedLimit,
      offset
    ),
    adminAccountRepository.countAccounts(normalizedSearch),
  ]);

  return {
    accounts,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit),
    },
  };
}

async function deactivateAccount(userId, adminUserId) {
  const parsedUserId = Number(userId);
  const parsedAdminId = Number(adminUserId);

  if (
    !Number.isInteger(parsedUserId) ||
    parsedUserId < 1 ||
    !Number.isInteger(parsedAdminId) ||
    parsedAdminId < 1
  ) {
    throw httpError(400, "Invalid account ID.");
  }

  return adminAccountRepository.deactivateAccount(
    parsedUserId,
    parsedAdminId
  );
}

async function reactivateAccount(userId, adminUserId) {
  const parsedUserId = Number(userId);
  const parsedAdminId = Number(adminUserId);

  if (
    !Number.isInteger(parsedUserId) ||
    parsedUserId < 1 ||
    !Number.isInteger(parsedAdminId) ||
    parsedAdminId < 1
  ) {
    throw httpError(400, "Invalid account ID.");
  }

  return adminAccountRepository.reactivateAccount(
    parsedUserId,
    parsedAdminId
  );
}

async function updateAcademicRecord(userId, adminUserId, academicData) {
  const parsedUserId = Number(userId);
  const parsedAdminId = Number(adminUserId);

  if (
    !Number.isInteger(parsedUserId) ||
    parsedUserId < 1 ||
    !Number.isInteger(parsedAdminId) ||
    parsedAdminId < 1
  ) {
    throw httpError(400, "Invalid account ID.");
  }

  if (
    !academicData ||
    typeof academicData !== "object" ||
    Array.isArray(academicData)
  ) {
    throw httpError(400, "Invalid academic record data.");
  }

  return adminAccountRepository.updateAcademicRecord(
    parsedUserId,
    parsedAdminId,
    academicData
  );
}

module.exports = {
  searchAccounts,
  deactivateAccount,
  reactivateAccount,
  updateAcademicRecord,
};
