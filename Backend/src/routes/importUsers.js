const express = require("express");
const multer = require("multer");
const XLSX = require("xlsx");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const pool = require("../config/db");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!/\.(xlsx|csv)$/i.test(file.originalname)) {
      const err = new Error("Invalid file format. Only .xlsx and .csv are allowed.");
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

function generateTempPassword(length = 10) {
  return crypto.randomBytes(length).toString("base64url").slice(0, length);
}

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

router.post("/import", upload.single("file"), async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded." });
  }

  let rows;
  try {
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });
  } catch (err) {
    return res.status(400).json({ error: "Unreadable Excel/CSV file." });
  }

  if (!rows.length) {
    return res.status(400).json({ error: "The uploaded file is empty." });
  }

  const requiredCols = ["name", "email", "phone", "role_id"];
  const fileCols = Object.keys(rows[0]).map((c) => c.trim().toLowerCase());
  const missingCols = requiredCols.filter((col) => !fileCols.includes(col));
  if (missingCols.length) {
    return res.status(400).json({
      error: `Missing required columns: ${missingCols.join(", ")}`,
    });
  }

  const client = await pool.connect();
  const imported = [];
  const rejected = [];
  const emailsToSend = [];

  try {
    await client.query("BEGIN");

    const roleRes = await client.query("SELECT role_id FROM roles");
    const validRoles = new Set(roleRes.rows.map((r) => r.role_id));

    const existingRes = await client.query("SELECT LOWER(email) AS email FROM users");
    const seenEmails = new Set(existingRes.rows.map((u) => u.email));

    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 2;
      const raw = rows[i];

      const name = String(raw.name || "").trim();
      const email = String(raw.email || "").trim().toLowerCase();
      const phone = String(raw.phone || "").trim();
      const roleId = Number(raw.role_id);

      if (!name || !email || !raw.role_id) {
        rejected.push({ row: rowNum, email, reason: "Missing required field(s)" });
        continue;
      }
      if (!isValidEmail(email)) {
        rejected.push({ row: rowNum, email, reason: "Invalid email format" });
        continue;
      }
      if (!validRoles.has(roleId)) {
        rejected.push({ row: rowNum, email, reason: `Unknown role_id: ${raw.role_id}` });
        continue;
      }
      if (seenEmails.has(email)) {
        rejected.push({ row: rowNum, email, reason: "Duplicate email" });
        continue;
      }

      const tempPassword = generateTempPassword(10);
      const passwordHash = await bcrypt.hash(tempPassword, 10);

      const result = await client.query(
        `INSERT INTO users (name, email, password_hash, phone, role_id, status, failed_attempts, locked_until, created_at)
         VALUES ($1, $2, $3, $4, $5, 'ACTIVE', 0, NULL, NOW())
         RETURNING user_id, name, email, role_id, status, failed_attempts, locked_until, created_at`,
        [name, email, passwordHash, phone || null, roleId]
      );

      seenEmails.add(email);
      imported.push(result.rows[0]);
      emailsToSend.push({ email, name, tempPassword });
    }

    if (req.user?.user_id) {
      await client.query(
        `INSERT INTO audit_logs (user_id, action, target) VALUES ($1, $2, $3)`,
        [req.user.user_id, "BULK_IMPORT_USERS", `Imported ${imported.length}, Rejected ${rejected.length}`]
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err); // Handled by app.js central error handler
  } finally {
    client.release();
  }

  const emailFailures = [];
  for (const item of emailsToSend) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: item.email,
        subject: "AAU Alumni Tracer System - Your Account Credentials",
        text: `Hello ${item.name},\n\nYour account has been created.\nEmail: ${item.email}\nTemporary Password: ${item.tempPassword}\n\nYou will be required to change this password on your first login.`,
      });
    } catch (mailErr) {
        console.error(`Failed to send email to ${item.email}:`, mailErr);
      emailFailures.push(item.email);
    }
  }

  return res.status(201).json({
    summary: {
      total_rows: rows.length,
      imported_count: imported.length,
      rejected_count: rejected.length,
      email_failures: emailFailures,
    },
    imported,
    rejected,
  });
});

module.exports = router;