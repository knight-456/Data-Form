import type { NextFunction, Request, Response } from "express";

export interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
  keyGenerator?: (req: Request) => string;
}

/**
 * Reusable sliding-window rate limiter middleware.
 * Can be backed by Redis once connected in production multi-instance deploys.
 */
export function createRateLimiter(options: RateLimitOptions) {
  const buckets = new Map<string, number[]>();
  const keyFn =
    options.keyGenerator ??
    ((req: Request) => req.auth?.userId || req.ip || "anonymous");

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyFn(req);
    const now = Date.now();
    const fresh = (buckets.get(key) ?? []).filter((ts) => now - ts < options.windowMs);

    res.setHeader("X-RateLimit-Limit", String(options.max));
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, options.max - fresh.length)));

    if (fresh.length >= options.max) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((options.windowMs - (now - fresh[0])) / 1000)
      );
      res.setHeader("Retry-After", String(retryAfterSec));
      res.status(429).json({
        success: false,
        error: options.message || "Too many requests. Please try again later.",
      });
      return;
    }

    fresh.push(now);
    buckets.set(key, fresh);

    // Opportunistic cleanup to keep memory bounded
    if (buckets.size > 10_000) {
      for (const [k, list] of buckets) {
        if (list.every((ts) => now - ts >= options.windowMs)) {
          buckets.delete(k);
        }
      }
    }

    next();
  };
}

export const authRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX || 10),
  keyGenerator: (req) => `auth:${req.ip || "unknown"}`,
  message: "Too many authentication attempts. Please wait 15 minutes before retrying.",
});

export const refreshRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  keyGenerator: (req) => `refresh:${req.ip || "unknown"}`,
  message: "Too many session refresh requests.",
});

export const aiRateLimit = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
  keyGenerator: (req) => `ai:${req.auth?.userId || req.ip || "unknown"}`,
  message: "AI rate limit exceeded (30 requests/minute). Please try again shortly.",
});

export const globalApiRateLimit = createRateLimiter({
  windowMs: 60 * 1000,
  max: Number(process.env.GLOBAL_RATE_LIMIT_MAX || 200),
  keyGenerator: (req) => `api:${req.ip || "unknown"}`,
});
