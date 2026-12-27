import type { NextFunction, Request, Response } from "express";
import { apiConfig } from "../../config.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Sets baseline HTTP security headers for Express API responses.
 */
export function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (apiConfig.isProduction) {
    res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  }
  next();
}

/**
 * CSRF defense for cookie-authenticated mutations:
 * rejects browser requests whose Origin/Referer is not in CORS_ORIGIN.
 * Non-browser clients (curl/tests/server-to-server) without Origin pass through.
 */
export function csrfOriginGuard(req: Request, res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;
  const candidate = originHeader || refererHeader;
  if (!candidate) {
    next();
    return;
  }

  try {
    const candidateOrigin = new URL(candidate).origin;
    if (apiConfig.corsOrigins.includes(candidateOrigin)) {
      next();
      return;
    }
  } catch {
    // Malformed Origin/Referer falls through to 403
  }

  res.status(403).json({
    success: false,
    error: "Cross-origin state-changing request rejected",
  });
}
