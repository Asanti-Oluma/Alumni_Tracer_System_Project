const { analyticsService } = require('../services/analyticsService');

const analyticsController = {
  async getDepartmentDashboard(req, res, next) {
    try {
      const departmentId = req.user.department_id;
      const graduationYear = req.query.graduation_year
        ? Number(req.query.graduation_year)
        : null;
      if (
        graduationYear !== null &&
        (!Number.isInteger(graduationYear) || graduationYear <= 0)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid graduation year.'
        });
      }

      const dashboard =
        await analyticsService.getDepartmentDashboard(
          departmentId,
          graduationYear
        );

      return res.status(200).json({
        success: true,
        data: dashboard
      });
    } catch (error) {
      next(error);
    }
  },

  async getAdminDashboard(req, res, next) {
    try {
      const departmentId = req.query.department_id
        ? Number(req.query.department_id)
        : null;

      const graduationYear = req.query.graduation_year
        ? Number(req.query.graduation_year)
        : null;

      const faculty = req.query.faculty
        ? req.query.faculty.trim()
        : null;

      if (
        departmentId !== null &&
        (!Number.isInteger(departmentId) || departmentId <= 0)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid department ID.'
        });
      }

      if (
        graduationYear !== null &&
        (!Number.isInteger(graduationYear) || graduationYear <= 0)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid graduation year.'
        });
      }

      if (
        faculty !== null && faculty.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid faculty.'
        });
      }

      const dashboard =
        await analyticsService.getAdminDashboard(
          departmentId,
          graduationYear,
          faculty
        );

      return res.status(200).json({
        success: true,
        data: dashboard
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = { analyticsController };