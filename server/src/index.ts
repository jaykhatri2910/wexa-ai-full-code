import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { verifyConnectivity, closeDriver } from "./database/driver";
import apiRoutes from "./routes/api.routes";

import path from "path";

dotenv.config({ path: path.join(__dirname, "../../.env") });
if (!process.env.COGNODB_URI) {
  dotenv.config({ path: path.join(process.cwd(), "../.env") });
}
if (!process.env.COGNODB_URI) {
  dotenv.config({ path: path.join(process.cwd(), ".env") });
}

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL
      ? process.env.CLIENT_URL.split(",")
      : ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Request Logger ───────────────────────────────────────────────────────────
app.use((req, _res, next) => {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${req.method} ${req.url}`);
  next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.get("/api/health", async (_req, res) => {
  try {
    await verifyConnectivity();
    res.json({
      success: true,
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch {
    res
      .status(503)
      .json({
        success: false,
        status: "error",
        database: "disconnected",
        message: "Cannot connect to CognoDB",
      });
  }
});

app.use("/api", apiRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res
    .status(404)
    .json({
      success: false,
      error: "Not Found",
      message: "The requested endpoint does not exist",
    });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("[Global Error]", err);
    res
      .status(500)
      .json({
        success: false,
        error: "Internal Server Error",
        message: err.message,
      });
  },
);

// ─── Startup ──────────────────────────────────────────────────────────────────
async function start() {
  try {
    await verifyConnectivity();
    app.listen(PORT, () => {
      console.log(`\n🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 API Health: http://localhost:${PORT}/api/health`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}\n`);
    });
  } catch (err) {
    console.error("❌ Failed to connect to CognoDB:", err);
    console.error(
      "→ Check your COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD in .env",
    );
    process.exit(1);
  }
}

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
process.on("SIGINT", async () => {
  console.log("\n⏹ Shutting down gracefully...");
  await closeDriver();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await closeDriver();
  process.exit(0);
});

start();
