
const express = require("express");
const router = express.Router();
const Comment = require("../models/Comment");
const rateLimit = require("express-rate-limit");

const commentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 8,
  message: { error: "Too many comments! Take a breath." },
});

// Funny anon name generator
const ADJ = ["Caffeinated","Sleepy","Panicking","Existential","Confused","Chaotic",
  "Overstressed","Vibing","Underprepared","Based","Gigachad","Cooked","Done","Fried"];
const NOUNS = ["Student","Engineer","Coder","Soul","Human","Entity","Creature",
  "Specimen","Individual","Being","Nerd","Goblin","Gremlin","Philosopher"];
function randomAnonName() {
  const a = ADJ[Math.floor(Math.random() * ADJ.length)];
  const n = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(Math.random() * 999) + 1;
  return `${a}${n}#${num}`;
}

// POST /api/comments  – post a new comment
router.post("/comments", commentLimiter, async (req, res) => {
  try {
    const { text, zone, mood } = req.body;
    if (!text || !zone || !mood) return res.status(400).json({ error: "text, zone, mood required" });
    if (text.length > 280) return res.status(400).json({ error: "Max 280 chars" });

    const comment = new Comment({ text: text.trim(), zone, mood, anonName: randomAnonName() });
    await comment.save();
    res.status(201).json({ comment });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/comments?zone=Library&limit=20
router.get("/comments", async (req, res) => {
  try {
    const { zone, limit = 20 } = req.query;
    const query = zone ? { zone } : {};
    const comments = await Comment.find(query)
      .sort({ timestamp: -1 })
      .limit(Math.min(parseInt(limit), 50))
      .lean();
    res.json({ comments });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/comments/:id/like
router.post("/comments/:id/like", async (req, res) => {
  try {
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!comment) return res.status(404).json({ error: "Not found" });
    res.json({ likes: comment.likes });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
