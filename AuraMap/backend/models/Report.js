const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  mood: {
    type: String,
    enum: ["happy", "bored", "stressed", "unsafe"],
    required: true,
  },
  crowdDensity: {
    type: String,
    enum: ["low", "medium", "high"],
    required: true,
  },
  noiseLevel: {
    type: String,
    enum: ["quiet", "normal", "loud"],
    required: true,
  },
  zone: {
    type: String,
    enum: ["Library", "Cafeteria", "Sports Ground", "Hostel", "Main Building"],
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Index for fast time-range queries
reportSchema.index({ zone: 1, timestamp: -1 });

module.exports = mongoose.model("Report", reportSchema);
