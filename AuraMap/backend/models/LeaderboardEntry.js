const mongoose = require('mongoose')

const leaderboardSchema = new mongoose.Schema(
  {
    studentId:   { type: String, required: true, unique: true, trim: true },
    points:      { type: Number, default: 0, min: 0 },
    level:       { type: Number, default: 1 },
    levelTitle:  { type: String, default: 'Campus Ghost' },
    badgeCount:  { type: Number, default: 0 },
    vibeCount:   { type: Number, default: 0 },
    streak:      { type: Number, default: 0 },
    badges:      [{ type: String }],
    zonesVisited:[{ type: String }],
    // "ghost" flag — user can wipe their entry
    hidden:      { type: Boolean, default: false },
  },
  { timestamps: true }
)

// Auto-set compound rank index
leaderboardSchema.index({ points: -1 })

module.exports = mongoose.model('LeaderboardEntry', leaderboardSchema)
