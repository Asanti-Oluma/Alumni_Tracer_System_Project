const ALLOWED_STATUSES = [
  "employed",
  "self-employed",
  "unemployed",
  "further study",
];

const ALLOWED_SECTORS = ["government", "private", "NGO", "other"];

function validateEmploymentRecord(input) {
  const errors = [];

  if (!ALLOWED_STATUSES.includes(input.status)) {
    errors.push(
      "status must be employed, self-employed, unemployed, or further study"
    );
  }

  if (input.sector != null && !ALLOWED_SECTORS.includes(input.sector)) {
    errors.push("sector must be government, private, NGO, or other");
  }

  if (
    input.months_to_find_job != null &&
    (!Number.isInteger(input.months_to_find_job) ||
      input.months_to_find_job < 0)
  ) {
    errors.push("months_to_find_job must be a non-negative integer");
  }

  if (input.start_date != null) {
    const parsedDate = new Date(`${input.start_date}T00:00:00Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== input.start_date
    ) {
      errors.push("start_date must be a valid date in YYYY-MM-DD format");
    } else if (parsedDate > new Date()) {
      errors.push("start_date cannot be in the future");
    }
  }

  if (["employed", "self-employed"].includes(input.status)) {
    for (const field of ["employer", "job_title", "sector", "start_date"]) {
      if (typeof input[field] !== "string" || input[field].trim() === "") {
        errors.push(`${field} is required for ${input.status} status`);
      }
    }
  }

  if (
    input.employer_email != null &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.employer_email)
  ) {
    errors.push("employer_email must be a valid email address");
  }

  return errors;
}

module.exports = { validateEmploymentRecord };
