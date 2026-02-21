const rateLimit = require("express-rate-limit");

// Allow 5 submissions per minute per IP (hackathon-safe)
const reportLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many submissions. Please wait a minute before submitting again.",
  },
});

module.exports = { reportLimiter };
