const pool = require("../config/db");
const { httpError } = require("../utils/httpError");

async function searchAccounts(searchTerm, limit, offset) {
  const result = await pool.query(
    `
      SELECT
        u.user_id,
        u.name,
        u.email,
        u.phone,
        u.status,
        r.role_name,
        a.student_id,
        a.department_id,
        a.graduation_year
      FROM users u
      JOIN roles r ON r.role_id = u.role_id
      LEFT JOIN alumni a ON a.user_id = u.user_id
      WHERE
        $1 = ''
        OR u.name ILIKE $1
        OR u.email ILIKE $1
        OR a.student_id ILIKE $1
      ORDER BY u.user_id
      LIMIT $2 OFFSET $3
    `,
    [`%${searchTerm}%`, limit, offset]
  );

  return result.rows;
}

async function countAccounts(searchTerm) {
  const result = await pool.query(
    `
      SELECT COUNT(*)::int AS total
      FROM users u
      LEFT JOIN alumni a ON a.user_id = u.user_id
      WHERE
        $1 = ''
        OR u.name ILIKE $1
        OR u.email ILIKE $1
        OR a.student_id ILIKE $1
    `,
    [`%${searchTerm}%`]
  );

  return result.rows[0].total;
}

async function deactivateAccount(userId, adminUserId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
        "SELECT pg_advisory_xact_lock($1)",
        [11001]
    );

    // Find and lock the target account.
    const accountResult = await client.query(
      `
        SELECT
          u.user_id,
          u.status,
          r.role_name
        FROM users u
        JOIN roles r ON r.role_id = u.role_id
        WHERE u.user_id = $1
        FOR UPDATE OF u
      `,
      [userId]
    );

    if (accountResult.rows.length === 0) {
      throw httpError(404, "User not found.");
    }

    const account = accountResult.rows[0];

    if (account.status === "DEACTIVATED") {
      throw httpError(409, "Account is already deactivated.");
    }

    if (Number(userId) === Number(adminUserId)) {
      throw httpError(400, "You cannot deactivate your own account.");
    }

    // Protect the last active Admin account.
    if (account.role_name === "ADMIN") {
      await client.query(
        `
          SELECT u.user_id
          FROM users u
          JOIN roles r ON r.role_id = u.role_id
          WHERE r.role_name = 'ADMIN'
            AND u.status = 'ACTIVE'
          FOR UPDATE OF u
        `
      );

      const activeAdmins = await client.query(
        `
          SELECT COUNT(*)::int AS total
          FROM users u
          JOIN roles r ON r.role_id = u.role_id
          WHERE r.role_name = 'ADMIN'
            AND u.status = 'ACTIVE'
        `
      );

      if (activeAdmins.rows[0].total <= 1) {
        throw httpError(400, "Cannot deactivate the last active Admin.");
      }
    }

    await client.query(
      `
        UPDATE users
        SET status = 'DEACTIVATED'
        WHERE user_id = $1
      `,
      [userId]
    );

    // Record the acting Admin and affected account.
    const auditResult = await client.query(
      `
        INSERT INTO audit_logs (user_id, action, target)
        VALUES ($1, $2, $3)
        RETURNING log_id, created_at
      `,
      [
        adminUserId,
        "DEACTIVATE_ACCOUNT",
        `user_id=${userId}`,
      ]
    );

    await client.query("COMMIT");

    return {
      user_id: Number(userId),
      status: "DEACTIVATED",
      audit: auditResult.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function bulkDeactivateAccounts(userIds, adminUserId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Serialize account status changes.
    await client.query(
      "SELECT pg_advisory_xact_lock($1)",
      [11001]
    );

    // Lock all selected accounts.
    const accountResult = await client.query(
      `
        SELECT
          u.user_id,
          u.status,
          r.role_name
        FROM users u
        JOIN roles r ON r.role_id = u.role_id
        WHERE u.user_id = ANY($1::int[])
        ORDER BY u.user_id
        FOR UPDATE OF u
      `,
      [userIds]
    );

    if (accountResult.rows.length !== userIds.length) {
      throw httpError(404, "One or more users were not found.");
    }

    if (accountResult.rows.some((account) =>
      account.status === "DEACTIVATED"
    )) {
      throw httpError(409, "One or more accounts are already deactivated.");
    }

    if (userIds.includes(Number(adminUserId))) {
      throw httpError(400, "You cannot deactivate your own account.");
    }

    // Protect the last active Admin.
    const selectedAdminCount = accountResult.rows.filter(
      (account) => account.role_name === "ADMIN"
    ).length;

    if (selectedAdminCount > 0) {
      const activeAdminsResult = await client.query(
        `
          SELECT COUNT(*)::int AS total
          FROM users u
          JOIN roles r ON r.role_id = u.role_id
          WHERE r.role_name = 'ADMIN'
            AND u.status = 'ACTIVE'
        `
      );
      await client.query(
        `
          SELECT u.user_id
          FROM users u
          JOIN roles r ON r.role_id = u.role_id
          WHERE r.role_name = 'ADMIN'
            AND u.status = 'ACTIVE'
          FOR UPDATE OF u
        `
      );

      if (
        activeAdminsResult.rows[0].total - selectedAdminCount < 1
      ) {
        throw httpError(400, "Cannot deactivate the last active Admin.");
      }
    }

    await client.query(
      `
        UPDATE users
        SET status = 'DEACTIVATED'
        WHERE user_id = ANY($1::int[])
      `,
      [userIds]
    );

    // Create one audit record for every affected account.
    const auditResult = await client.query(
      `
        INSERT INTO audit_logs (user_id, action, target)
        SELECT
          $1,
          'DEACTIVATE_ACCOUNT',
          'user_id=' || selected_id::text
        FROM unnest($2::int[]) AS ids(selected_id)
        RETURNING log_id, target, created_at
      `,
      [adminUserId, userIds]
    );

    await client.query("COMMIT");

    return {
      deactivated_count: userIds.length,
      status: "DEACTIVATED",
      accounts: accountResult.rows.map((account) => ({
        user_id: account.user_id,
        status: "DEACTIVATED",
      })),
      audits: auditResult.rows,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function reactivateAccount(userId, adminUserId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Serialize account status changes.
    await client.query(
      "SELECT pg_advisory_xact_lock($1)",
      [11001]
    );

    // Find and lock the target account.
    const accountResult = await client.query(
      `
        SELECT user_id, status
        FROM users
        WHERE user_id = $1
        FOR UPDATE
      `,
      [userId]
    );

    if (accountResult.rows.length === 0) {
      throw httpError(404, "User not found.");
    }

    const account = accountResult.rows[0];

    if (account.status === "ACTIVE") {
      throw httpError(409, "Account is already active.");
    }

    await client.query(
      `
        UPDATE users
        SET status = 'ACTIVE'
        WHERE user_id = $1
      `,
      [userId]
    );

    // Record the acting Admin and affected account.
    const auditResult = await client.query(
      `
        INSERT INTO audit_logs (user_id, action, target)
        VALUES ($1, $2, $3)
        RETURNING log_id, created_at
      `,
      [
        adminUserId,
        "REACTIVATE_ACCOUNT",
        `user_id=${userId}`,
      ]
    );

    await client.query("COMMIT");

    return {
      user_id: Number(userId),
      status: "ACTIVE",
      audit: auditResult.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function updateAcademicRecord(userId, adminUserId, academicData) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const accountResult = await client.query(
      `
        SELECT
          u.user_id,
          r.role_name,
          a.alumni_id
        FROM users u
        JOIN roles r ON r.role_id = u.role_id
        LEFT JOIN alumni a ON a.user_id = u.user_id
        WHERE u.user_id = $1
        FOR UPDATE OF u
      `,
      [userId]
    );

    if (accountResult.rows.length === 0) {
      throw httpError(404, "User not found.");
    }

    const account = accountResult.rows[0];

    if (account.role_name !== "ALUMNI" || !account.alumni_id) {
      throw httpError(400, "Academic records can only be updated for Alumni accounts.");
    }

    const allowedFields = ["cgpa", "major_cgpa", "exit_exam_score"];
    const fields = Object.keys(academicData);

    if (fields.length === 0 || fields.some((field) => !allowedFields.includes(field))) {
      throw httpError(400, "Provide at least one valid academic field.");
    }

    const ranges = {
      cgpa: [0, 4],
      major_cgpa: [0, 4],
      exit_exam_score: [0, 100],
    };

    for (const field of fields) {
      const value = academicData[field];

      if (value === null) {
        continue;
      }

      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < ranges[field][0] ||
        value > ranges[field][1]
      ) {
        throw httpError(400, `Invalid value for ${field}.`);
      }
    }

    const updateResult = await client.query(
      `
        UPDATE alumni
        SET
          cgpa = CASE WHEN $1 THEN $2 ELSE cgpa END,
          major_cgpa = CASE WHEN $3 THEN $4 ELSE major_cgpa END,
          exit_exam_score = CASE WHEN $5 THEN $6 ELSE exit_exam_score END
        WHERE user_id = $7
        RETURNING
          user_id,
          cgpa,
          major_cgpa,
          exit_exam_score,
          exit_exam_status
      `,
      [
        Object.hasOwn(academicData, "cgpa"),
        academicData.cgpa ?? null,
        Object.hasOwn(academicData, "major_cgpa"),
        academicData.major_cgpa ?? null,
        Object.hasOwn(academicData, "exit_exam_score"),
        academicData.exit_exam_score ?? null,
        userId,
      ]
    );

    const auditResult = await client.query(
      `
        INSERT INTO audit_logs (user_id, action, target)
        VALUES ($1, $2, $3)
        RETURNING log_id, created_at
      `,
      [
        adminUserId,
        "UPDATE_ALUMNI_ACADEMIC_RECORD",
        `user_id=${userId}`,
      ]
    );

    await client.query("COMMIT");

    return {
      ...updateResult.rows[0],
      audit: auditResult.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function initiatePasswordReset(userId, adminUserId, tokenHash, expiresAt) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const accountResult = await client.query(
      `
        SELECT user_id, name, email, status
        FROM users
        WHERE user_id = $1
        FOR UPDATE
      `,
      [userId]
    );

    if (accountResult.rows.length === 0) {
      throw httpError(404, "User not found.");
    }

    const account = accountResult.rows[0];

    if (account.status !== "ACTIVE") {
      throw httpError(400, "Cannot reset password for a deactivated account.");
    }

    await client.query(
      `
        UPDATE users
        SET reset_token_hash = $1,
            reset_token_expires_at = $2
        WHERE user_id = $3
      `,
      [tokenHash, expiresAt, userId]
    );

    const auditResult = await client.query(
      `
        INSERT INTO audit_logs (user_id, action, target)
        VALUES ($1, $2, $3)
        RETURNING log_id, created_at
      `,
      [
        adminUserId,
        "ADMIN_PASSWORD_RESET_REQUESTED",
        `user_id=${userId}`,
      ]
    );

    await client.query("COMMIT");

    return {
      user_id: account.user_id,
      name: account.name,
      email: account.email,
      audit: auditResult.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function invalidatePasswordReset(userId, tokenHash, adminUserId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `
        UPDATE users
        SET reset_token_hash = NULL,
            reset_token_expires_at = NULL
        WHERE user_id = $1
          AND reset_token_hash = $2
        RETURNING user_id
      `,
      [userId, tokenHash]
    );

    if (result.rows.length > 0) {
      await client.query(
        `
          INSERT INTO audit_logs (user_id, action, target)
          VALUES ($1, $2, $3)
        `,
        [
          adminUserId,
          "ADMIN_PASSWORD_RESET_EMAIL_FAILED",
          `user_id=${userId}`,
        ]
      );
    }

    await client.query("COMMIT");

    return result.rows.length > 0;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  searchAccounts,
  countAccounts,
  deactivateAccount,
  reactivateAccount,
  updateAcademicRecord,
  initiatePasswordReset,
  invalidatePasswordReset,
  bulkDeactivateAccounts,
};
