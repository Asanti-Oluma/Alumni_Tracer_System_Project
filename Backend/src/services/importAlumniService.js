const pool = require("../config/db")

const { generateTempPassword, hashPassword } = require("../utils/passwordUtil");
const { validateUserRow } = require("../validators/importUserValidator");
const { sendCredentialsEmail } = require("./SignupEmailService");

async function bulkAlumniImport(rows, adminUserId = null) {
    const client = await pool.connect();
    const imported = [];
    const rejected = [];
    const emailsToSend = [];
    
    try {
        await client.query("BEGIN");

        const roleRes = await client.query("SELECT role_id FROM roles");
        const validRoles = new Set(roleRes.rows.map((r) => r.role_id));

        const departmentRes = await client.query("SELECT department_id FROM departments");
        const validDepartments = new Set(departmentRes.rows.map((d) => d.department_id));

        const studentIdRes = await client.query("SELECT student_id FROM alumni");
        const existingStudentIds = new Set(studentIdRes.rows.map((s) => s.student_id));

        const existingRes = await client.query("SELECT LOWER(email) AS email FROM users");
        const seenEmails = new Set(existingRes.rows.map((u) => u.email));

        for (let i = 0; i < rows.length; i++) {
            const rowNum = i + 2;
            const raw = Object.fromEntries(
                Object.entries(rows[i]).map(([key, value]) => [key.trim().toLowerCase(), value])
            );
            const check = validateUserRow(raw, validRoles, validDepartments, existingStudentIds, seenEmails);

            if(!check.valid){
                 rejected.push({ row: rowNum, email: check.email, reason: check.reason });
                continue;
            }

            const {name, email, phone, roleId, studentId, departmentId, degree, graduationYear, address, cgpa, majorCgpa, exitExamScore, profilePicture} = check.data;
            const tempPassword = generateTempPassword(10);
            const passwordHash = await hashPassword(tempPassword);

            const userQuery = await client.query(
                `INSERT INTO users (name, email, password_hash, phone, role_id, status, failed_attempts, locked_until, created_at)
                VALUES ($1, $2, $3, $4, $5, 'ACTIVE', 0, NULL, NOW())
                RETURNING user_id, name, email, role_id, status, failed_attempts, locked_until, created_at`,
                [name, email, passwordHash, phone || null, roleId]
            );
            const alumniQuery = await client.query(
                `INSERT INTO alumni (user_id, student_id, department_id, degree, graduation_year, address, cgpa, major_cgpa, exit_exam_score, profile_picture)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                RETURNING *`,
                [userQuery.rows[0].user_id, studentId, departmentId, degree, graduationYear, address, cgpa, majorCgpa, exitExamScore, profilePicture || null]
            );

            seenEmails.add(email);
            imported.push(alumniQuery.rows[0]);
            emailsToSend.push({ email, name, tempPassword });
        }

        if (adminUserId) {
            await client.query(
                `INSERT INTO audit_logs (user_id, action, target) VALUES ($1, $2, $3)`,
                [adminUserId, "BULK_IMPORT_USERS", `Imported ${imported.length}, Rejected ${rejected.length}`]
            );
        }

        await client.query("COMMIT");
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }

    const emailFailures = [];
    for(const item of emailsToSend){
        try {
            await sendCredentialsEmail(item);
        } catch (mailErr) {
            console.error(`Email failed for ${item.email}:`, mailErr.message);
            emailFailures.push(item.email);
        }
    }

    return {
        summary: {
        total_rows: rows.length,
        imported_count: imported.length,
        rejected_count: rejected.length,
        email_failures: emailFailures,
        },
        imported,
        rejected,
    };

}

module.exports = {bulkAlumniImport};