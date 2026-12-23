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
      commonEmploymentSectors,
      educationRelevanceRatings
    ] = await Promise.all([
      analyticsRepository.getAlumniOverview(departmentId, graduationYear),
      analyticsRepository.getEmploymentDistribution(departmentId, graduationYear),
      analyticsRepository.getGraduationYearDistribution(departmentId, graduationYear),
      analyticsRepository.getDepartmentSurveyParticipation(departmentId, graduationYear),
      analyticsRepository.getDepartmentEmploymentRateByGraduationYear(departmentId, graduationYear),
      analyticsRepository.getAverageTimeToEmployment(departmentId, graduationYear),
      analyticsRepository.getCommonEmploymentSectors(departmentId, graduationYear),
      analyticsRepository.getEducationRelevanceRatings(departmentId, graduationYear)
    ]);

    return {
      overview,
      employment,
      graduationYears,
      surveyParticipation,
      employmentRateByGraduationYear,
      averageTimeToEmployment,
      commonEmploymentSectors,
      educationRelevanceRatings
    };
  },

  async getAdminDashboard(departmentId = null, graduationYear = null, faculty = null ) {
  const [
    overview,
    employment,
    graduationYears,
    departmentComparisons,
    employmentRateByDepartmentAndGraduationYear,
    averageTimeToEmployment,
    commonEmploymentSectors,
    educationRelevanceRatings
  ] = await Promise.all([
    analyticsRepository.getUniversityOverview(departmentId, graduationYear, faculty),
    analyticsRepository.getUniversityEmploymentDistribution(departmentId, graduationYear, faculty),
    analyticsRepository.getUniversityGraduationYearDistribution(departmentId, graduationYear, faculty),
    analyticsRepository.getDepartmentComparisons(departmentId, graduationYear, faculty),
    analyticsRepository.getUniversityEmploymentRateByDepartmentAndGraduationYear(departmentId, graduationYear, faculty),
    analyticsRepository.getAverageTimeToEmployment(departmentId, graduationYear, faculty),
    analyticsRepository.getCommonEmploymentSectors(departmentId, graduationYear, faculty),
    analyticsRepository.getEducationRelevanceRatings(departmentId, graduationYear, faculty)
  ]);

  return {
    overview,
    employment,
    graduationYears,
    departmentComparisons,
    employmentRateByDepartmentAndGraduationYear,
    averageTimeToEmployment,
    commonEmploymentSectors,
    educationRelevanceRatings
  };
}
};

module.exports = { analyticsService };