require("dotenv").config();

const app = require("./app");
const pool = require("./config/db");

const port = Number(process.env.PORT || 3000);

async function startServer() {
  try {
    // Confirm the DB is reachable before accepting API requests.
    await pool.query("SELECT 1");

    const server = app.listen(port, () => {
      console.log(`Backend listening on http://localhost:${port}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Could not start backend:", error.message);
    await pool.end();
    process.exit(1);
  }
}

startServer();
