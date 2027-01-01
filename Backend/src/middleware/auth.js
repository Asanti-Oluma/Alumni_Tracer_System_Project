const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { userRepository } = require("../repositories/userRepository");

function signToken(user) {
  return jwt.sign(
    { user_id: user.user_id, role: user.role_name },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
    }
  );
}

// Put on any route that needs a logged-in user. Sets req.user.
async function authenticateJWT(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: "Authentication required." });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await userRepository.findSessionUser(decoded.user_id);

    if (!user) {
      return res.status(401).json({ error: "Invalid session." });
    }
    if (
      user.password_changed_at &&
      decoded.iat <
        Math.floor(new Date(user.password_changed_at).getTime() / 1000)
    ) {
      return res
        .status(401)
        .json({ error: "Session expired. Please log in again." });
    }
    if (user.status !== "ACTIVE") {
      return res.status(403).json({ error: "Account is not active." });
    }

    req.user = {
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role_name,
      must_change_password: user.must_change_password,
      admin_id: user.admin_id || null,
      alumni_id: user.alumni_id || null,
      student_id: user.student_id || null,
      profile_picture: user.profile_picture || null,
      // Used to limit department heads / alumni to their own department
      department_id:
        user.head_department_id || user.alumni_department_id || null,
    };

    // First-login users may only change their password
    const allowed = [
      "/api/auth/change-password",
      "/api/auth/me",
      "/api/auth/logout",
    ];
    if (
      req.user.must_change_password &&
      !allowed.includes(req.originalUrl.split("?")[0])
    ) {
      return res.status(403).json({
        code: "MUST_CHANGE_PASSWORD",
        error: "You must change your password before continuing.",
      });
    }

    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

// Use after authenticateJWT: requireRole('ADMIN') or requireRole('ADMIN', 'DEPARTMENT_HEAD')
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Access Denied." });
    }
    next();
  };
}

module.exports = { signToken, authenticateJWT, requireRole };
