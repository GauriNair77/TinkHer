require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const reportsRouter = require("./routes/reports");
const groqRouter = require("./routes/groq");
const commentsRouter = require("./routes/comments");
const leaderboardRouter = require("./routes/leaderboard");

const app = express();
const PORT = process.env.PORT || 5000;

// ── Cached MongoDB connection (for serverless) ──────────────────
let isConnected = false;
async function connectDB() {
  if (isConnected) return;
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    isConnected = true;
    console.log("✅  MongoDB connected");
  } catch (err) {
    console.error("❌  MongoDB connection failed:", err.message);
    throw err;
  }
}

// ── Middleware ──────────────────────────────────────────────────
const isProd = process.env.NODE_ENV === "production";

app.use(
  cors({
    origin: isProd
      ? true
      : [
        "http://localhost:5173",
        "http://localhost:3000",
        process.env.FRONTEND_URL,
      ].filter(Boolean),
    methods: ["GET", "POST", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

// ── Ensure DB connection on every request (serverless) ──────────
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ error: "Database connection failed" });
  }
});

// ── Routes ──────────────────────────────────────────────────────
app.use("/api", reportsRouter);
app.use("/api/groq", groqRouter);
app.use("/api", commentsRouter);
app.use("/api", leaderboardRouter);

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "ok", timestamp: new Date() })
);

// ── Production: serve React build (non-Vercel only) ─────────────
if (isProd && !process.env.VERCEL) {
  const distPath = path.join(__dirname, "../frontend/dist");
  app.use(express.static(distPath));
  app.get(/^(?!\/api).*$/, (req, res) =>
    res.sendFile(path.join(distPath, "index.html"))
  );
} else if (!isProd) {
  app.use((req, res) => res.status(404).json({ error: "Route not found." }));
}

// ── Local development: listen on port ────────────────────────────
if (!process.env.VERCEL) {
  connectDB().then(() => {
    app.listen(PORT, () =>
      console.log(`🚀  AuraMap backend running on http://localhost:${PORT}`)
    );
  });
}

// ── Export for Vercel serverless ──────────────────────────────────
module.exports = app;
