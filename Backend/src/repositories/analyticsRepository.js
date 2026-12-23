const pool = require('../config/db');

const analyticsRepository = {
  async getAlumniOverview(departmentId) {
    const result = await pool.query(
      "SELECT COUNT(*)::int AS total_alumni, " +
      "COUNT(*) FILTER (WHERE graduation_year = EXTRACT(YEAR FROM CURRENT_DATE))::int AS graduating_this_year " +
      "FROM alumni WHERE department_id = $1",
      [departmentId]
    );

    return result.rows[0];
  },

  async getEmploymentDistribution(departmentId) {
    const result = await pool.query(
      "WITH latest_employment AS (" +
      "SELECT DISTINCT ON (alumni_id) alumni_id, status " +
      "FROM employment_records " +
      "ORDER BY alumni_id, recorded_at DESC, record_id DESC) " +
      "SELECT COALESCE(le.status, 'not recorded') AS status, " +
      "COUNT(*)::int AS total " +
      "FROM alumni a " +
      "LEFT JOIN latest_employment le ON le.alumni_id = a.alumni_id " +
      "WHERE a.department_id = $1 " +
      "GROUP BY COALESCE(le.status, 'not recorded') " +
      "ORDER BY status",
      [departmentId]
    );

    return result.rows;
  },
  async getDepartmentEmploymentRateByGraduationYear(departmentId) {
    const result = await pool.query(
      "WITH latest_employment AS (" +
      "SELECT DISTINCT ON (alumni_id) alumni_id, status " +
      "FROM employment_records " +
      "ORDER BY alumni_id, recorded_at DESC, record_id DESC) " +
      "SELECT a.graduation_year, " +
      "COUNT(*) FILTER (WHERE le.status IN ('employed', 'self-employed'))::int AS employed_alumni, " +
      "COUNT(*) FILTER (WHERE le.status = 'unemployed')::int AS unemployed_alumni, " +
      "COUNT(*) FILTER (WHERE le.status = 'further study')::int AS further_study_alumni, " +
      "COUNT(*) FILTER (WHERE le.status IN ('employed', 'self-employed', 'unemployed'))::int AS eligible_alumni, " +
      "ROUND(" +
      "COUNT(*) FILTER (WHERE le.status IN ('employed', 'self-employed'))::numeric * 100 / " +
      "NULLIF(COUNT(*) FILTER (WHERE le.status IN ('employed', 'self-employed', 'unemployed')), 0), " +
      "2) AS employment_rate " +
      "FROM alumni a " +
      "JOIN latest_employment le ON le.alumni_id = a.alumni_id " +
      "WHERE a.department_id = $1 " +
      "GROUP BY a.graduation_year " +
      "ORDER BY a.graduation_year",
      [departmentId]
    );

    return result.rows;
  },

  async getAverageTimeToEmployment(departmentId = null, graduationYear = null) {
    const result = await pool.query(
      "WITH latest_employment AS (" +
      "SELECT DISTINCT ON (alumni_id) " +
      "alumni_id, status, months_to_find_job " +
      "FROM employment_records " +
      "ORDER BY alumni_id, recorded_at DESC, record_id DESC) " +
      "SELECT a.department_id, a.graduation_year, " +
      "ROUND(AVG(le.months_to_find_job), 2) AS average_months, " +
      "COUNT(*)::int AS alumni_count " +
      "FROM alumni a " +
      "JOIN latest_employment le ON le.alumni_id = a.alumni_id " +
      "WHERE le.status IN ('employed', 'self-employed') " +
      "AND le.months_to_find_job IS NOT NULL " +
      "AND ($1::int IS NULL OR a.department_id = $1) " +
      "AND ($2::int IS NULL OR a.graduation_year = $2) " +
      "GROUP BY a.department_id, a.graduation_year " +
      "ORDER BY a.department_id, a.graduation_year",
      [departmentId, graduationYear]
    );

    return result.rows;
  },
  async getCommonEmploymentSectors(departmentId = null, graduationYear = null) {
  const result = await pool.query(
    "WITH latest_employment AS (" +
    "SELECT DISTINCT ON (alumni_id) " +
    "alumni_id, status, sector " +
    "FROM employment_records " +
    "ORDER BY alumni_id, recorded_at DESC, record_id DESC) " +
    "SELECT a.department_id, a.graduation_year, " +
    "le.sector, COUNT(*)::int AS total_alumni " +
    "FROM alumni a " +
    "JOIN latest_employment le ON le.alumni_id = a.alumni_id " +
    "WHERE le.status IN ('employed', 'self-employed') " +
    "AND le.sector IS NOT NULL " +
    "AND TRIM(le.sector) <> '' " +
    "AND ($1::int IS NULL OR a.department_id = $1) " +
    "AND ($2::int IS NULL OR a.graduation_year = $2) " +
    "GROUP BY a.department_id, a.graduation_year, le.sector " +
    "ORDER BY a.department_id, a.graduation_year, total_alumni DESC",
    [departmentId, graduationYear]
  );

  return result.rows;
},

  async getUniversityOverview() {
    const result = await pool.query(
      "SELECT COUNT(*)::int AS total_alumni, " +
      "COUNT(*) FILTER (WHERE graduation_year = EXTRACT(YEAR FROM CURRENT_DATE))::int AS graduating_this_year " +
      "FROM alumni"
    );

    return result.rows[0];
  },

  async getGraduationYearDistribution(departmentId) {
    const result = await pool.query(
      "SELECT graduation_year, COUNT(*)::int AS total " +
      "FROM alumni " +
      "WHERE department_id = $1 " +
      "GROUP BY graduation_year " +
      "ORDER BY graduation_year",
      [departmentId]
    );

    return result.rows;
  },

  async getUniversityEmploymentDistribution() {
    const result = await pool.query(
      "WITH latest_employment AS (" +
      "SELECT DISTINCT ON (alumni_id) alumni_id, status " +
      "FROM employment_records " +
      "ORDER BY alumni_id, recorded_at DESC, record_id DESC) " +
      "SELECT COALESCE(le.status, 'not recorded') AS status, " +
      "COUNT(*)::int AS total " +
      "FROM alumni a " +
      "LEFT JOIN latest_employment le ON le.alumni_id = a.alumni_id " +
      "GROUP BY COALESCE(le.status, 'not recorded') " +
      "ORDER BY status"
    );

    return result.rows;
  },

  async getUniversityGraduationYearDistribution() {
    const result = await pool.query(
      "SELECT graduation_year, COUNT(*)::int AS total " +
      "FROM alumni " +
      "GROUP BY graduation_year " +
      "ORDER BY graduation_year"
    );

    return result.rows;
  },

  async getDepartmentComparisons() {
    const result = await pool.query(
      "SELECT d.department_id, d.department_name, " +
      "COUNT(a.alumni_id)::int AS total_alumni " +
      "FROM departments d " +
      "LEFT JOIN alumni a ON a.department_id = d.department_id " +
      "GROUP BY d.department_id, d.department_name " +
      "ORDER BY total_alumni DESC"
    );

    return result.rows;
  },

    async getDepartmentSurveyParticipation(departmentId) {
        const result = await pool.query(
            "SELECT " +
            "s.survey_id, " +
            "s.title, " +
            "COUNT(DISTINCT a.alumni_id)::int AS eligible_alumni, " +
            "COUNT(DISTINCT sr.alumni_id)::int AS responses, " +
            "CASE " +
            "WHEN COUNT(DISTINCT a.alumni_id) = 0 THEN 0 " +
            "ELSE ROUND(" +
            "COUNT(DISTINCT sr.alumni_id)::numeric * 100 / " +
            "COUNT(DISTINCT a.alumni_id), " +
            "2 " +
            ") " +
            "END AS participation_rate " +
            "FROM surveys s " +
            "JOIN survey_targets st ON st.survey_id = s.survey_id " +
            "LEFT JOIN alumni a " +
            "ON a.department_id = st.department_id " +
            "AND a.graduation_year = st.graduation_year " +
            "LEFT JOIN survey_responses sr " +
            "ON sr.survey_id = s.survey_id " +
            "AND sr.alumni_id = a.alumni_id " +
            "WHERE st.department_id = $1 " +
            "GROUP BY s.survey_id, s.title " +
            "ORDER BY s.survey_id",
            [departmentId]
        );
        return result.rows;
}
};

module.exports = { analyticsRepository };