function escapeCsvValue(value) {
  const text = String(value === null || value === undefined ? '' : value);
  return '"' + text.replace(/"/g, '""') + '"';
}

function dashboardToCsv(dashboard) {
  const rows = [['Section', 'Metric', 'Value']];

  function addRows(value, section, path) {
    if (Array.isArray(value)) {
      if (value.length === 0) {
        rows.push([
          escapeCsvValue(section),
          escapeCsvValue(path || 'Data'),
          escapeCsvValue('No data available')
        ]);
        return;
      }

      value.forEach(function(item, index) {
        addRows(item, section, (path ? path + '.' : '') + 'Row ' + (index + 1));
      });
      return;
    }

    if (value !== null && typeof value === 'object') {
      Object.keys(value).forEach(function(key) {
        const nextPath = path ? path + '.' + key : key;
        addRows(value[key], section, nextPath);
      });
      return;
    }

    rows.push([
      escapeCsvValue(section),
      escapeCsvValue(path || 'Value'),
      escapeCsvValue(value)
    ]);
  }

  Object.keys(dashboard).forEach(function(section) {
    addRows(dashboard[section], section, '');
  });

  return '\uFEFF' + rows.map(function(row) {
    return row.join(',');
  }).join('\r\n');
}
const { analyticsService } = require('../services/analyticsService');

const analyticsController = {
  async getDepartmentDashboard(req, res, next) {
    try {
      const departmentId = req.user.department_id;
      const requestedDepartmentId = req.query.department_id !== undefined
  ? Number(req.query.department_id)
  : null;

if (
  requestedDepartmentId !== null &&
  (!Number.isInteger(requestedDepartmentId) || requestedDepartmentId <= 0)
) {
  return res.status(400).json({
    success: false,
    message: 'Invalid department ID.'
  });
}

if (
  requestedDepartmentId !== null &&
  requestedDepartmentId !== departmentId
) {
  return res.status(403).json({
    success: false,
    message: 'Access Denied.'
  });
}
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

  async exportDepartmentDashboard(req, res, next) {
  try {
    const departmentId = req.user.department_id;

    const requestedDepartmentId = req.query.department_id !== undefined
      ? Number(req.query.department_id)
      : null;

    if (
      requestedDepartmentId !== null &&
      (!Number.isInteger(requestedDepartmentId) || requestedDepartmentId <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department ID.'
      });
    }

    if (
      requestedDepartmentId !== null &&
      requestedDepartmentId !== departmentId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied.'
      });
    }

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

    const dashboard = await analyticsService.getDepartmentDashboard(
      departmentId,
      graduationYear
    );

    const csv = dashboardToCsv(dashboard);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="department-analytics.csv"'
    );

    return res.status(200).send(csv);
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
  },

  async exportAdminDashboard(req, res, next) {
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

    if (faculty !== null && faculty.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid faculty.'
      });
    }

    const dashboard = await analyticsService.getAdminDashboard(
      departmentId,
      graduationYear,
      faculty
    );

    const csv = dashboardToCsv(dashboard);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="admin-analytics.csv"'
    );

    return res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
}
};

module.exports = { analyticsController };
