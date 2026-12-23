const { analyticsRepository } = require('../repositories/analyticsRepository');

const analyticsService = {
  async getDepartmentDashboard(departmentId, graduationYear = null) {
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
      employmentRateByGraduationYear,
      averageTimeToEmployment,
      commonEmploymentSectors
    ] = await Promise.all([
      analyticsRepository.getAlumniOverview(departmentId),
      analyticsRepository.getEmploymentDistribution(departmentId),
      analyticsRepository.getGraduationYearDistribution(departmentId),
      analyticsRepository.getDepartmentSurveyParticipation(departmentId),
      analyticsRepository.getDepartmentEmploymentRateByGraduationYear(departmentId),
      analyticsRepository.getAverageTimeToEmployment(departmentId, graduationYear),
      analyticsRepository.getCommonEmploymentSectors(departmentId, graduationYear)
    ]);

    return {
      overview,
      employment,
      graduationYears,
      surveyParticipation,
      employmentRateByGraduationYear,
      averageTimeToEmployment,
      commonEmploymentSectors
    };
  },

  async getAdminDashboard(departmentId = null, graduationYear = null) {
  const [
    overview,
    employment,
    graduationYears,
    departmentComparisons,
    averageTimeToEmployment,
    commonEmploymentSectors
  ] = await Promise.all([
    analyticsRepository.getUniversityOverview(),
    analyticsRepository.getUniversityEmploymentDistribution(),
    analyticsRepository.getUniversityGraduationYearDistribution(),
    analyticsRepository.getDepartmentComparisons(),
    analyticsRepository.getAverageTimeToEmployment(departmentId, graduationYear),
    analyticsRepository.getCommonEmploymentSectors(departmentId, graduationYear)
  ]);

  return {
    overview,
    employment,
    graduationYears,
    departmentComparisons,
    averageTimeToEmployment,
    commonEmploymentSectors
  };
}
};

module.exports = { analyticsService };