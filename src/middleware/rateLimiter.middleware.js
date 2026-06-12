// src/middleware/rateLimiter.middleware.js
const rateLimit = require('express-rate-limit');
const { errorResponse } = require('../utils/response');

const generalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(res, 'Too many requests. Please try again after a minute.', 429);
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  handler: (req, res) => {
    return errorResponse(res, 'Too many login attempts. Please try again after 15 minutes.', 429);
  },
});

module.exports = { generalLimiter, authLimiter };
