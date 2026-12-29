const crypto = require("crypto");
const adminAccountRepository = require("../repositories/adminAccountRepository");
const { emailService } = require("./emailService");
const { httpError } = require("../utils/httpError");

const sha256 = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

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

async function bulkDeactivateAccounts(userIds, adminUserId) {
  const parsedAdminId = Number(adminUserId);

  if (!Number.isInteger(parsedAdminId) || parsedAdminId < 1) {
    throw httpError(400, "Invalid Admin account ID.");
  }

  if (!Array.isArray(userIds) || userIds.length === 0) {
    throw httpError(400, "Provide at least one account ID.");
  }

  const parsedUserIds = userIds.map(Number);

  if (
    parsedUserIds.some(
      (id) => !Number.isInteger(id) || id < 1
    )
  ) {
    throw httpError(400, "Invalid account ID in the batch.");
  }

  if (new Set(parsedUserIds).size !== parsedUserIds.length) {
    throw httpError(400, "Duplicate account IDs are not allowed.");
  }

  return adminAccountRepository.bulkDeactivateAccounts(
    parsedUserIds,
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

async function resetAccountPassword(userId, adminUserId) {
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

  // Generate a secure random token.
  const rawToken = crypto.randomBytes(24).toString("hex");

  // Store an expiry time of one hour.
  const expiresAt = new Date(
    Date.now() + 60 * 60 * 1000
  ).toISOString();

  // Only the hash will be stored in the database.
  const tokenHash = sha256(rawToken);

  const account = await adminAccountRepository.initiatePasswordReset(
    parsedUserId,
    parsedAdminId,
    tokenHash,
    expiresAt
  );

  // Send the original token to the selected user's email.
  // Attempt to send the password reset email.
  try {
    await emailService.sendPasswordResetEmail({
      email: account.email,
      name: account.name,
      resetToken: rawToken,
    });
  } catch (emailError) {
    // Invalidate the token if email delivery fails.
    try {
      await adminAccountRepository.invalidatePasswordReset(
        parsedUserId,
        tokenHash,
        parsedAdminId
      );
    } catch (cleanupError) {
      // Preserve the original email error.
      console.error(
        "Failed to invalidate password reset token:",
        cleanupError
      );
    }

    throw httpError(
      502,
      "Password reset email could not be sent. Please try again."
    );
  }

  return {
    user_id: account.user_id,
    email: account.email,
    audit: account.audit,
  };
}

module.exports = {
  searchAccounts,
  deactivateAccount,
  reactivateAccount,
  updateAcademicRecord,
  resetAccountPassword,
  bulkDeactivateAccounts,
};
