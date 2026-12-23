const { analyticsRepository } = require('../repositories/analyticsRepository');

const analyticsService = {
  async getDepartmentDashboard(departmentId) {
    if (!departmentId) {
      const error = new Error('Department access is not configured.');
      error.statusCode = 403;
      throw error;
    }
    
    const [
      overview,
      employment,
      graduationYears,
      surveyParticipation,
      employmentRateByGraduationYear
    ] = await Promise.all([
      analyticsRepository.getAlumniOverview(departmentId),
      analyticsRepository.getEmploymentDistribution(departmentId),
      analyticsRepository.getGraduationYearDistribution(departmentId),
      analyticsRepository.getDepartmentSurveyParticipation(departmentId),
      analyticsRepository.getDepartmentEmploymentRateByGraduationYear(departmentId)
    ]);
    
    return {
      overview,
      employment,
      graduationYears,
      surveyParticipation,
      employmentRateByGraduationYear
    };
  },

  async getAdminDashboard() {
    const [
      overview,
      employment,
      graduationYears,
      departmentComparisons
    ] = await Promise.all([
      analyticsRepository.getUniversityOverview(),
      analyticsRepository.getUniversityEmploymentDistribution(),
      analyticsRepository.getUniversityGraduationYearDistribution(),
      analyticsRepository.getDepartmentComparisons()
    ]);

    return {
      overview,
      employment,
      graduationYears,
      departmentComparisons
    };
  }
};

module.exports = { analyticsService };