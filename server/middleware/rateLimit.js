const rateLimit = require("express-rate-limit");

// 10 requests / minute on auth routes.
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({
      success: false,
      message: "Too many attempts. Please try again in a minute.",
    }),
});

module.exports = { authLimiter };
