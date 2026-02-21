const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  text: { type: String, required: true, maxlength: 280 },
  zone: {
    type: String,
    enum: ["Library", "Cafeteria", "Sports Ground", "Hostel", "Main Building"],
    required: true,
  },
  mood: {
    type: String,
    enum: ["happy", "bored", "stressed", "unsafe"],
    required: true,
  },
  // funny anonymous username generated server-side
  anonName: { type: String, default: "" },
  likes: { type: Number, default: 0 },
  timestamp: { type: Date, default: Date.now },
});

commentSchema.index({ zone: 1, timestamp: -1 });

module.exports = mongoose.model("Comment", commentSchema);
