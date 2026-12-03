import type { RequestHandler } from "express";

interface ClientWindow {
  count: number;
  resetAt: number;
}

/**
 * Creates a per-process, per-IP fixed-window rate limiter.
 * For multi-instance deployments, replace the in-memory store with a
 * shared store such as Redis so limits apply across every application instance.
 */
export function createRateLimiter(
  limit: number,
  windowMs: number,
  message: string
): RequestHandler {
  const clients = new Map<string, ClientWindow>();

  return (req, res, next) => {
    const now = Date.now();
    const clientKey = req.ip || req.socket.remoteAddress || "unknown";
    let clientWindow = clients.get(clientKey);

    if (!clientWindow || now >= clientWindow.resetAt) {
      clientWindow = { count: 0, resetAt: now + windowMs };
      clients.set(clientKey, clientWindow);
    }

    // Bound memory use by pruning expired client entries when the map grows.
    if (clients.size > 10_000) {
      for (const [key, value] of clients) {
        if (now >= value.resetAt) clients.delete(key);
      }
    }

    res.setHeader("X-RateLimit-Limit", String(limit));
    res.setHeader(
      "X-RateLimit-Remaining",
      String(Math.max(0, limit - clientWindow.count - 1))
    );
    res.setHeader("X-RateLimit-Reset", String(Math.ceil(clientWindow.resetAt / 1000)));

    if (clientWindow.count >= limit) {
      res.setHeader(
        "Retry-After",
        String(Math.max(1, Math.ceil((clientWindow.resetAt - now) / 1000)))
      );
      res.status(429).json({ error: message });
      return;
    }

    clientWindow.count += 1;
    next();
  };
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
