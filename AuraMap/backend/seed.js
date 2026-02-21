/**
 * AuraMap – Sahrdaya College Demo Seed Script
 * ─────────────────────────────────────────────────────────────────────────────
 * Run:  node seed.js
 *
 * Inserts ~130 realistic, time-distributed reports across the last 24 hours
 * plus anonymous confessions so the campus vibe looks alive for judges.
 * ─────────────────────────────────────────────────────────────────────────────
 */

require("dotenv").config();
const mongoose = require("mongoose");
const Report = require("./models/Report");

let Comment;
try { Comment = require("./models/Comment"); } catch { Comment = null; }

// ── Zone personality profiles — Sahrdaya College, Kodakara ────────────────
const ZONE_PROFILES = [
  {
    zone: "Library",
    count: 30,
    // Exam season: mostly stressed, some bored, rare happy
    moodWeights: { stressed: 0.50, bored: 0.30, happy: 0.12, unsafe: 0.08 },
    crowdWeights: { low: 0.15, medium: 0.45, high: 0.40 },
    noiseWeights: { quiet: 0.60, normal: 0.35, loud: 0.05 },
  },
  {
    zone: "Cafeteria",
    count: 32,
    // Post-lab happiness, occasional food fight vibes
    moodWeights: { happy: 0.50, bored: 0.25, stressed: 0.18, unsafe: 0.07 },
    crowdWeights: { low: 0.10, medium: 0.35, high: 0.55 },
    noiseWeights: { quiet: 0.03, normal: 0.40, loud: 0.57 },
  },
  {
    zone: "Sports Ground",
    count: 20,
    // Stress-free zone, mostly happy
    moodWeights: { happy: 0.62, bored: 0.18, stressed: 0.10, unsafe: 0.10 },
    crowdWeights: { low: 0.25, medium: 0.50, high: 0.25 },
    noiseWeights: { quiet: 0.08, normal: 0.42, loud: 0.50 },
  },
  {
    zone: "Hostel",
    count: 28,
    // 2am study panic + boredom + occasional unsafe vibes
    moodWeights: { stressed: 0.42, bored: 0.32, happy: 0.15, unsafe: 0.11 },
    crowdWeights: { low: 0.35, medium: 0.45, high: 0.20 },
    noiseWeights: { quiet: 0.35, normal: 0.45, loud: 0.20 },
  },
  {
    zone: "Main Building",
    count: 20,
    // Attendance anxiety + faculty fear
    moodWeights: { stressed: 0.52, bored: 0.25, happy: 0.15, unsafe: 0.08 },
    crowdWeights: { low: 0.12, medium: 0.38, high: 0.50 },
    noiseWeights: { quiet: 0.18, normal: 0.52, loud: 0.30 },
  },
];

// ── Sahrdaya confessions for demo ─────────────────────────────────────────
const DEMO_COMMENTS = [
  { zone: "Library",       mood: "stressed",  text: "Been here for 6 hours and only finished 2 pages of Networks notes. Send help. 😭" },
  { zone: "Library",       mood: "stressed",  text: "Someone keeps breathing loudly in the reference section. I will find you." },
  { zone: "Library",       mood: "bored",     text: "Opened 7 textbooks, read none. Peak academic performance." },
  { zone: "Cafeteria",     mood: "happy",     text: "Tapioca + fish curry hit different at 12:30. Peak Sahrdaya experience." },
  { zone: "Cafeteria",     mood: "bored",     text: "Same menu since 2019. We should petition for at least ONE new item." },
  { zone: "Cafeteria",     mood: "stressed",  text: "KTU result dropped while I was eating. Lost my appetite immediately." },
  { zone: "Sports Ground", mood: "happy",     text: "Finally touched grass after 3 days of lab submission hell. 10/10 recommend." },
  { zone: "Sports Ground", mood: "happy",     text: "Cricket at 5pm > any DSP lecture. I said what I said." },
  { zone: "Hostel",        mood: "stressed",  text: "It's 2AM, half the block is screaming and the other half is crying over CGPA." },
  { zone: "Hostel",        mood: "bored",     text: "WiFi cut at 11pm AGAIN. This hostel is a data detox camp." },
  { zone: "Hostel",        mood: "stressed",  text: "Tomorrow: 3 internals, 1 viva, 0 sleep. Living the Sahrdaya dream." },
  { zone: "Main Building", mood: "stressed",  text: "HOD spotted walking towards the department. Entire corridor went silent. 💀" },
  { zone: "Main Building", mood: "stressed",  text: "Short attendance notice on the board. 14 names. I am one of them." },
  { zone: "Main Building", mood: "bored",     text: "Theory class. Professor reading from the same 2018 slides. We suffer together." },
];

// ── Weighted random pick ───────────────────────────────────────────────────
function weightedRandom(weights) {
  const entries = Object.entries(weights);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let rand = Math.random() * total;
  for (const [key, weight] of entries) {
    rand -= weight;
    if (rand <= 0) return key;
  }
  return entries[entries.length - 1][0];
}

// ── Random timestamp within the last N hours ──────────────────────────────
function randomTimestamp(hoursBack = 24) {
  const now = Date.now();
  const offset = Math.random() * hoursBack * 60 * 60 * 1000;
  return new Date(now - offset);
}

// ── Build all fake reports ─────────────────────────────────────────────────
function buildReports() {
  const reports = [];
  for (const profile of ZONE_PROFILES) {
    for (let i = 0; i < profile.count; i++) {
      reports.push({
        zone: profile.zone,
        mood: weightedRandom(profile.moodWeights),
        crowdDensity: weightedRandom(profile.crowdWeights),
        noiseLevel: weightedRandom(profile.noiseWeights),
        timestamp: randomTimestamp(24),
      });
    }
  }
  return reports;
}

// ── Main ───────────────────────────────────────────────────────────────────
async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅  MongoDB connected");

    // Clear existing data (safe for demo)
    await Report.deleteMany({});
    console.log("🗑️   Cleared existing reports");

    const reports = buildReports();
    await Report.insertMany(reports);

    console.log(`🌱  Seeded ${reports.length} Sahrdaya vibe reports across 5 zones:`);
    const grouped = {};
    reports.forEach((r) => { grouped[r.zone] = (grouped[r.zone] || 0) + 1; });
    Object.entries(grouped).forEach(([zone, count]) => {
      console.log(`     • ${zone}: ${count} reports`);
    });

    // Seed comments if model available
    if (Comment) {
      await Comment.deleteMany({});
      const commentDocs = DEMO_COMMENTS.map((c) => ({
        ...c,
        anonName: ['CaffeinatedStudent#420','SleepyEngineer#69','PanickingNerd#007','ExistentialGoblin#42','OverstressedHuman#13','BasedCoder#88','Vibing Entity#55','CookedSoul#33'][Math.floor(Math.random()*8)],
        likes: Math.floor(Math.random() * 25),
        timestamp: randomTimestamp(12),
      }));
      await Comment.insertMany(commentDocs);
      console.log(`💬  Seeded ${commentDocs.length} anonymous Sahrdaya confessions`);
    }

    console.log("\n🚀  Sahrdaya AuraMap demo is ready! Start the backend and judge the vibes.");
  } catch (err) {
    console.error("❌  Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
