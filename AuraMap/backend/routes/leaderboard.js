/**
 * AuraMap – Leaderboard Routes
 * GET  /api/leaderboard          → top 25 players, with rank injected
 * POST /api/leaderboard          → upsert the calling user's score
 * GET  /api/leaderboard/:id      → single player profile by studentId
 * DELETE /api/leaderboard/:id    → remove / hide a player entry ("ghost mode")
 */
const express  = require('express')
const router   = express.Router()
const LB       = require('../models/LeaderboardEntry')

// ── GET /api/leaderboard ─────────────────────────────────────────────────────
router.get('/leaderboard', async (req, res) => {
  try {
    const entries = await LB
      .find({ hidden: false })
      .sort({ points: -1, updatedAt: -1 })
      .limit(25)
      .lean()

    // Inject rank
    const ranked = entries.map((e, i) => ({ ...e, rank: i + 1 }))
    res.json(ranked)
  } catch (err) {
    console.error('[leaderboard GET]', err.message)
    res.status(500).json({ error: 'Failed to fetch leaderboard' })
  }
})

// ── GET /api/leaderboard/:studentId ─────────────────────────────────────────
router.get('/leaderboard/:studentId', async (req, res) => {
  try {
    const entry = await LB.findOne({ studentId: req.params.studentId, hidden: false }).lean()
    if (!entry) return res.status(404).json({ error: 'Player not found' })

    const rank = (await LB.countDocuments({ points: { $gt: entry.points }, hidden: false })) + 1
    res.json({ ...entry, rank })
  } catch (err) {
    res.status(500).json({ error: 'Lookup failed' })
  }
})

// ── POST /api/leaderboard ────────────────────────────────────────────────────
router.post('/leaderboard', async (req, res) => {
  try {
    const { studentId, points, level, levelTitle, badgeCount, vibeCount, streak, badges, zonesVisited } = req.body

    if (!studentId || typeof points !== 'number') {
      return res.status(400).json({ error: 'studentId and points are required' })
    }

    const entry = await LB.findOneAndUpdate(
      { studentId },
      {
        $set: {
          points:       Math.max(0, Math.round(points)),
          level:        level       || 1,
          levelTitle:   levelTitle  || 'Campus Ghost',
          badgeCount:   badgeCount  || 0,
          vibeCount:    vibeCount   || 0,
          streak:       streak      || 0,
          badges:       badges      || [],
          zonesVisited: zonesVisited || [],
          hidden:       false,
        },
      },
      { upsert: true, new: true }
    )

    const rank = (await LB.countDocuments({ points: { $gt: entry.points }, hidden: false })) + 1
    res.json({ ...entry.toObject(), rank })
  } catch (err) {
    console.error('[leaderboard POST]', err.message)
    res.status(500).json({ error: 'Failed to update leaderboard' })
  }
})

// ── DELETE /api/leaderboard/:studentId (ghost mode) ─────────────────────────
router.delete('/leaderboard/:studentId', async (req, res) => {
  try {
    await LB.findOneAndUpdate({ studentId: req.params.studentId }, { $set: { hidden: true } })
    res.json({ ok: true })
  } catch {
    res.status(500).json({ error: 'Failed to hide entry' })
  }
})

module.exports = router
