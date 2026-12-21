const nodemailer = require("nodemailer")

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

async function sendCredentialsEmail({email, name, tempPassword}) {
    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "AAU Alumni Tracer System - Your Account Credentials",
        text: `Hello ${name},\n\nYour account has been created.\nEmail: ${email}\nTemporary Password: ${tempPassword}\n\nYou will be required to change this password on your first login.`,
    });
};

module.exports = { transporter, sendCredentialsEmail };