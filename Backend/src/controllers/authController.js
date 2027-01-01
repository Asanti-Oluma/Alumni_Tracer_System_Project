const { authService } = require("../services/authService");
const { asyncHandler } = require("../utils/asyncHandler");

const authController = {
  login: asyncHandler(async (req, res) => {
    const { identifier, password } = req.body;
    const result = await authService.login(identifier, password);
    res.json(result);
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.user.user_id);
    res.json({ message: "Logged out successfully." });
  }),

  me: (req, res) => {
    res.json({ user: req.user });
  },

  forgotPassword: asyncHandler(async (req, res) => {
    await authService.forgotPassword(req.body.email);
    res.json({
      message:
        "If an account exists for that email, a reset link has been sent",
    });
  }),

  resetPassword: asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    res.json({ message: "Password updated successfully" });
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(
      req.user.user_id,
      currentPassword,
      newPassword
    );
    res.json({ message: "Password updated successfully" });
  }),
};

module.exports = { authController };
