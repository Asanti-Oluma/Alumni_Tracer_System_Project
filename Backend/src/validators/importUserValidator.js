const XLSX = require("xlsx");

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const requiredCols = ["name", "email", "phone", "role_id","student_id","department_id","degree","graduation_year","address", "cgpa", "major_cgpa","exit_exam_score","profile_picture"];

function parseAndValidateFile(buffer){
    let rows;
    // try{
    //     const workbook = XLSX.read(buffer, { type: "buffer" });
    //     const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    //     rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });
    // }catch{
    //     const err = new Error("Unreadable Excel/CSV file.");
    //     err.status = 400;
    //     throw err;
    // }

    try {
        const workbook = XLSX.read(buffer, { type: "buffer" });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });
    } catch(realerr) {
        console.log(realerr)
        const err = new Error("Unreadable Excel/CSV file.");
        err.status = 400;
        throw err;
    }

    if (!rows.length) {
        return res.status(400).json({ error: "The uploaded file is empty." });
    }

    const fileCols = Object.keys(rows[0]).map((c) => c.trim().toLowerCase());
    const missingCols = requiredCols.filter((col) => !fileCols.includes(col));
    if (missingCols.length) {
        const err = new Error(`Missing required columns: ${missingCols.join(", ")}`);
        err.status = 400;
        throw err
    }

    return rows;
}

function validateUserRow(raw, validRoles, validDepartments, existingStudentIds, seenEmails){
    const name = String(raw.name || "").trim();
    const email = String(raw.email || "").trim().toLowerCase();
    const phone = String(raw.phone || "").trim();
    const roleId = Number(raw.role_id);
    const studentId = String(raw.student_id || "").trim();
    const departmentId = Number(raw.department_id || 0);
    const degree = String(raw.degree || "").trim();
    const graduationYear = Number(raw.graduation_year || 0);
    const address = String(raw.address || "").trim();
    const cgpa = Number(raw.cgpa || 0);
    const majorCgpa = Number(raw.major_cgpa || 0);
    const exitExamScore = Number(raw.exit_exam_score || 0);
    const profilePicture = String(raw.profile_picture || "").trim();

    if (!name || !email || !raw.role_id || !studentId || !departmentId || !degree || !graduationYear || !address || !cgpa || !majorCgpa || !exitExamScore) {
        return { valid: false, email, reason: "Missing required field(s)" };
    }

    if (!isValidEmail(email)) {
        return { valid: false, email, reason: "Invalid email format" };
    }

    if (!validRoles.has(roleId)) {
        return { valid: false, email, reason: `Unknown role_id: ${roleId}` };
    }

    if (seenEmails.has(email)) {
        return { valid: false, email, reason: "Duplicate email" };
    }

    if(!validDepartments.has(departmentId)) {
        return { valid: false, email, reason: `Unknown department id: ${departmentId}`};
    }
    
    if(existingStudentIds.has(studentId)) {
        return {valid: false, email, reason: `Duplicated student id: ${studentId}`};
    }
    
    return { valid: true, data: { name, email, phone: phone || null, roleId, studentId, departmentId, degree, graduationYear, address, cgpa, majorCgpa, exitExamScore, profilePicture } };
}

module.exports = { parseAndValidateFile, validateUserRow };