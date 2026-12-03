import { rateLimit } from "express-rate-limit";

// Shared factory keeps the limits easy to test without waiting for real windows.
export function createRateLimiter(limit: number, windowMs: number, message: string) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: message },
  });
}

// General API protection: 300 requests per client IP every 15 minutes.
export const apiLimiter = createRateLimiter(
  300,
  15 * 60 * 1000,
  "Too many requests. Please try again later."
);

// Authentication endpoints receive tighter limits to slow brute-force and
// automated account-creation attempts.
export const loginLimiter = createRateLimiter(
  10,
  15 * 60 * 1000,
  "Too many login attempts. Please try again in 15 minutes."
);

export const registerLimiter = createRateLimiter(
  5,
  60 * 60 * 1000,
  "Too many registration attempts. Please try again in an hour."
);
