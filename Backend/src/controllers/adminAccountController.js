const adminAccountService = require("../services/adminAccountService");

const adminAccountController = {
  async getAccounts(req, res, next) {
    try {
      const { search = "", page = 1, limit = 10 } = req.query;

      const result = await adminAccountService.searchAccounts(
        search,
        page,
        limit
      );

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async deactivateAccount(req, res, next) {
    try {
      const result = await adminAccountService.deactivateAccount(
        req.params.userId,
        req.user.user_id
      );

      return res.status(200).json({
        success: true,
        message: "Account deactivated successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async reactivateAccount(req, res, next) {
    try {
      const result = await adminAccountService.reactivateAccount(
        req.params.userId,
        req.user.user_id
      );

      return res.status(200).json({
        success: true,
        message: "Account reactivated successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateAcademicRecord(req, res, next) {
    try {
      const result = await adminAccountService.updateAcademicRecord(
        req.params.userId,
        req.user.user_id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Alumni academic record updated successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async resetAccountPassword(req, res, next) {
  try {
    const result = await adminAccountService.resetAccountPassword(
      req.params.userId,
      req.user.user_id
    );

    res.status(200).json({
      success: true,
      message: "Password reset email sent successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
},

async bulkDeactivateAccounts(req, res, next) {
    try {
      const result = await adminAccountService.bulkDeactivateAccounts(
        req.body.userIds,
        req.user.user_id
      );

      return res.status(200).json({
        success: true,
        message: "Accounts deactivated successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = { adminAccountController };
