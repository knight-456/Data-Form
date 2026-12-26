import type { NextFunction, Request, Response } from "express";

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;
const buckets = new Map<string, number[]>();

/**
 * Simple per-user sliding-window rate limiter for AI endpoints.
 */
export function aiRateLimit(req: Request, res: Response, next: NextFunction) {
  const key = req.auth?.userId || req.ip || "anonymous";
  const now = Date.now();
  const timestamps = (buckets.get(key) ?? []).filter((ts) => now - ts < WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS) {
    res.status(429).json({
      success: false,
      error: "AI rate limit exceeded (30 requests/minute). Please try again shortly.",
    });
    return;
  }

  timestamps.push(now);
  buckets.set(key, timestamps);
  next();
}
