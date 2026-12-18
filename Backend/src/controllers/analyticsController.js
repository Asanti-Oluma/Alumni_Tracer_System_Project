const { analyticsService } = require('../services/analyticsService');

const analyticsController = {
  async getDepartmentDashboard(req, res, next) {
    try {
      const departmentId = req.user.department_id;

      const dashboard =
        await analyticsService.getDepartmentDashboard(departmentId);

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
        const dashboard = await analyticsService.getAdminDashboard();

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