require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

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

// ── Middleware ──────────────────────────────────────────────────
const isProd = process.env.NODE_ENV === "production";

app.use(
  cors({
    origin: isProd
      ? true                               // same-origin in prod (express serves frontend)
      : [
        "http://localhost:5173",          // Vite dev server
        "http://localhost:3000",
        process.env.FRONTEND_URL,
      ].filter(Boolean),
    methods: ["GET", "POST", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────
app.use("/api", reportsRouter);
app.use("/api/groq", groqRouter);
app.use("/api", commentsRouter);
app.use("/api", leaderboardRouter);

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "ok", timestamp: new Date() })
);

// ── Production: serve React build ───────────────────────────────
if (isProd) {
  const distPath = path.join(__dirname, "../frontend/dist");
  app.use(express.static(distPath));
  // SPA fallback — any non-API route returns index.html
  app.get(/^(?!\/api).*$/, (req, res) =>
    res.sendFile(path.join(distPath, "index.html"))
  );
} else {
  // 404 for API-only dev mode
  app.use((req, res) => res.status(404).json({ error: "Route not found." }));
}

// ── Database + Server ────────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅  MongoDB connected");
    app.listen(PORT, () =>
      console.log(`🚀  AuraMap backend running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌  MongoDB connection failed:", err.message);
    process.exit(1);
  });
