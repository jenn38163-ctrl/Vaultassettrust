import rateLimit from "express-rate-limit";

export const RateLimiterService = {
  // Strict limiter for authentication routes (5-10 requests per 5 mins)
  authLimiter: rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 50,
    message: { error: "Too many authentication attempts, please try again later." },
    standardHeaders: true,
    legacyHeaders: false,
  }),

  // Limiter for sensitive API endpoints (5-10 requests per 5 mins)
  apiLimiter: rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 100,
    message: { error: "Too many API requests, please slow down." },
    standardHeaders: true,
    legacyHeaders: false,
  }),

  // Higher threshold for public-facing assets/endpoints
  publicLimiter: rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 100,
    message: { error: "Too many requests, please slow down." },
    standardHeaders: true,
    legacyHeaders: false,
  }),

  // Stricter limiter for high-risk operations (rotation, cleanup, etc.)
  bruteForceLimiter: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { error: "Security threshold reached. Request denied." },
    standardHeaders: true,
    legacyHeaders: false,
  }),
};
