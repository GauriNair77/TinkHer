const express = require("express");
const router = express.Router();
const Report = require("../models/Report");
const { reportLimiter } = require("../middleware/rateLimiter");

// ─────────────────────────────────────
// Hardcoded zones with map coordinates
// (GeoJSON polygon centers for Mapbox)
// ─────────────────────────────────────
const ZONES = [
  {
    id: "Library",
    label: "Library",
    coordinates: [77.5946, 12.9716], // replace with your campus coords
  },
  {
    id: "Cafeteria",
    label: "Cafeteria",
    coordinates: [77.5956, 12.9726],
  },
  {
    id: "Sports Ground",
    label: "Sports Ground",
    coordinates: [77.5936, 12.9706],
  },
  {
    id: "Hostel",
    label: "Hostel",
    coordinates: [77.5966, 12.9736],
  },
  {
    id: "Main Building",
    label: "Main Building",
    coordinates: [77.5926, 12.9696],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Mood → stress score mapping (used for heatmap intensity)
// happy=0, bored=0.3, stressed=0.8, unsafe=1.0
// ─────────────────────────────────────────────────────────────────────────────
const MOOD_STRESS = { happy: 0, bored: 0.3, stressed: 0.8, unsafe: 1.0 };

// Helper: calculate dominant mood from an array of reports
function getDominantMood(reports) {
  if (!reports.length) return "happy";
  const counts = {};
  reports.forEach((r) => {
    counts[r.mood] = (counts[r.mood] || 0) + 1;
  });
  return Object.keys(counts).reduce((a, b) => (counts[a] > counts[b] ? a : b));
}

// Helper: calculate stress score (0–1) from an array of reports
function getStressScore(reports) {
  if (!reports.length) return 0;
  const total = reports.reduce((sum, r) => sum + (MOOD_STRESS[r.mood] || 0), 0);
  return parseFloat((total / reports.length).toFixed(2));
}

// ─────────────────────────────────────
// POST /api/report — submit a new vibe
// ─────────────────────────────────────
router.post("/report", reportLimiter, async (req, res) => {
  try {
    const { mood, crowdDensity, noiseLevel, zone } = req.body;

    if (!mood || !crowdDensity || !noiseLevel || !zone) {
      return res.status(400).json({ error: "All fields are required." });
    }

    const report = new Report({ mood, crowdDensity, noiseLevel, zone });
    await report.save();

    res.status(201).json({ message: "Vibe updated!", report });
  } catch (err) {
    console.error("POST /report error:", err.message);
    res.status(500).json({ error: "Server error. Try again." });
  }
});

// ─────────────────────────────────────────────────────────
// GET /api/zones — aggregated zone data for the heatmap
// ─────────────────────────────────────────────────────────
router.get("/zones", async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000); // last 24 hours

    // Fetch all recent reports in one query
    const allReports = await Report.find({ timestamp: { $gte: since } }).lean();

    const zoneData = ZONES.map((zone) => {
      const reports = allReports.filter((r) => r.zone === zone.id);
      const dominantMood = getDominantMood(reports);
      const stressScore = getStressScore(reports);

      // Crowd density aggregation
      const crowdCounts = { low: 0, medium: 0, high: 0 };
      reports.forEach((r) => crowdCounts[r.crowdDensity]++);
      const dominantCrowd = Object.keys(crowdCounts).reduce((a, b) =>
        crowdCounts[a] >= crowdCounts[b] ? a : b
      );

      return {
        id: zone.id,
        label: zone.label,
        coordinates: zone.coordinates,
        dominantMood,
        stressScore,
        dominantCrowd,
        reportCount: reports.length,
      };
    });

    res.json({ zones: zoneData, updatedAt: new Date() });
  } catch (err) {
    console.error("GET /zones error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/analytics — stats for the side panel
// ─────────────────────────────────────────────────────────────────────────────
router.get("/analytics", async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const allReports = await Report.find({ timestamp: { $gte: since } }).lean();

    if (!allReports.length) {
      return res.json({
        totalReports: 0,
        campusStressPercent: 0,
        topChillZone: "N/A",
        mostIntenseZone: "N/A",
        moodBreakdown: { happy: 0, bored: 0, stressed: 0, unsafe: 0 },
      });
    }

    // Overall campus stress %
    const stressedCount = allReports.filter(
      (r) => r.mood === "stressed" || r.mood === "unsafe"
    ).length;
    const campusStressPercent = Math.round(
      (stressedCount / allReports.length) * 100
    );

    // Per-zone analysis
    const ZONE_NAMES = ZONES.map((z) => z.id);
    let topChillZone = "N/A";
    let mostIntenseZone = "N/A";
    let minStress = Infinity;
    let maxStress = -Infinity;

    ZONE_NAMES.forEach((zoneName) => {
      const zoneReports = allReports.filter((r) => r.zone === zoneName);
      if (!zoneReports.length) return;
      const score = getStressScore(zoneReports);
      if (score < minStress) {
        minStress = score;
        topChillZone = zoneName;
      }
      if (score > maxStress) {
        maxStress = score;
        mostIntenseZone = zoneName;
      }
    });

    // Overall mood breakdown
    const moodBreakdown = { happy: 0, bored: 0, stressed: 0, unsafe: 0 };
    allReports.forEach((r) => {
      if (moodBreakdown[r.mood] !== undefined) moodBreakdown[r.mood]++;
    });

    res.json({
      totalReports: allReports.length,
      campusStressPercent,
      topChillZone,
      mostIntenseZone,
      moodBreakdown,
    });
  } catch (err) {
    console.error("GET /analytics error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

// Export zones list for reuse (e.g., frontend dropdown seed)
router.get("/zone-names", (req, res) => {
  res.json({ zones: ZONES.map((z) => z.id) });
});

module.exports = router;
