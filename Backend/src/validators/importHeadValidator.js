const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

function validateHeadRow(raw, validDepartments, seenEmails){
    const name = String(raw.name || "").trim();
    const email = String(raw.email || "").trim().toLowerCase();
    const phone = String(raw.phone || "").trim();
    const departmentId = Number(raw.department_id);

    if(!name || !email || !departmentId){
        return {valid: false, email, reason: "Missing required field(s)."}
    }

    if (!isValidEmail(email)) {
        return { valid: false, email, reason: "Invalid email format" };
    }

    if(!validDepartments.has(departmentId)){
        return { valid: false, email, reason: "Invalid Department"}
    }

    if(seenEmails.has(email)) {
        return { valid: false, email, reason: "Duplicate email" };
    }

    return { valid: true, data: {name, email, phone: phone || null, departmentId}}

}

module.exports = {validateHeadRow}