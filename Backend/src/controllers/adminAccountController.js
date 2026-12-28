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
};

module.exports = { adminAccountController };
