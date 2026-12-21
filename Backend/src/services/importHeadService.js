const pool = require("../config/db")

const { generateTempPassword, hashPassword } = require("../utils/passwordUtil");
const { validateHeadRow } = require("../validators/importHeadValidator");
const { sendCredentialsEmail } = require("./SignupEmailService");

async function bulkHeadImport(rows, adminUserId = null) {
    const client = await pool.connect();
    const imported = [];
    const rejected = [];
    const emailsToSend = [];

    try {
        await client.query("BEGIN");

        const departmentRes = await client.query("SELECT department_id FROM departments");
        const validDepartments = new Set(departmentRes.rows.map((d) => d.department_id));

        const existingRes = await client.query("SELECT LOWER(email) AS email FROM users");
        const seenEmails = new Set(existingRes.rows.map((u) => u.email));

        for(let i = 0; i < rows.length; i++){
            const rowNum = i + 2;
            const raw = Object.fromEntries(
                Object.entries(rows[i]).map(([key, value]) => [key.trim().toLowerCase(), value])
            );

            const check = validateHeadRow(raw, validDepartments, seenEmails);

            if(!check.valid){
                rejected.push({row: rowNum, email: check.email, reason: check.reason});
                continue;
            }

            const {name, email, phone, departmentId} = check.data;
            const tempPassword = generateTempPassword(10);
            const passwordHash = await hashPassword(tempPassword);

            const userQuery = await client.query(
                `INSERT INTO users (name, email, password_hash, phone, role_id, status, failed_attempts, locked_until, created_at)
                VALUES ($1, $2, $3, $4, 3, 'ACTIVE', 0, NULL, NOW())
                RETURNING user_id, name, email, role_id, status, failed_attempts, locked_until, created_at`,
                [name, email, passwordHash, phone || null]
            );

            const HeadQuery = await client.query(
                `INSERT INTO department_heads (user_id, department_id)
                VALUES ($1, $2)
                RETURNING *`,
                [userQuery.rows[0].user_id, departmentId]
            )

            seenEmails.add(email);
            imported.push(HeadQuery.rows[0]);
            emailsToSend.push({email, name, tempPassword});

        }

        if(adminUserId) {
            await client.query(
                `INSERT INTO audit_logs (user_id, action, target) VALUES ($1, $2, $3)`,
                [adminUserId, "BULK_IMPORT_USERS", `Imported ${imported.length}, Rejected ${rejected.length}`]
            );
        }
        
        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
    
    const emailFailures = [];
    for(const item of emailsToSend){
        try {
            await sendCredentialsEmail(item);
        } catch (error) {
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

module.exports = {bulkHeadImport}