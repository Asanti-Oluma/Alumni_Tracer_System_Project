require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const analyticsRoutes = require("./routes/analyticsRoutes.js");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const employmentRecordRoutes = require("./routes/employmentRecordRoutes");
const alumniProfileRoutes = require("./routes/alumniProfileRoutes");
const surveyResponseRoutes = require("./routes/surveyResponseRoutes");
const importUserRoutes = require("./routes/importUsers");
const importDepartmentHeadRoutes = require("./routes/importdepartmentheads");

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header, such as local health checks.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS"));
    },
  })
);

app.use(express.json({ limit: "1mb" }));
const path = require("path");

app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"))
);

app.get("/api/health", async (req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    next(error);
  }
});

// FR owners: mount feature routers here after agreeing on each route prefix.
// Example:
// app.use("/api/employment-records", employmentRecordRoutes);
app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/employment-records", employmentRecordRoutes);

app.use("/api/alumni-profile", alumniProfileRoutes);
// FR-09: View survey responses
app.use("/api/survey-responses", surveyResponseRoutes);

app.use("/api/surveys", require("./routes/surveyRoutes"));
app.use("/api/my-surveys", require("./routes/responseRoutes"));
app.use("/api/analytics", analyticsRoutes);

app.use("/api/admin/alumni", importUserRoutes);
app.use("/api/admin/heads", importDepartmentHeadRoutes);

app.use("/api/admin/accounts", require("./routes/adminAccountRoutes"));

app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found" });
});

// Central error handler. Keep this after all routes.
app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  const status = error.status || 500;

  res.status(status).json({
    error: status >= 500 ? "Internal server error" : error.message,
  });
});

module.exports = app;
