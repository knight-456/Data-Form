import type { NextFunction, Request, Response } from "express";
import { AUTH_COOKIE_KEYS, hasPermission, verifyJwt, type Permission } from "@repo/auth";
import { apiConfig } from "../../config.js";

export interface AuthContext {
  userId: string;
  email: string;
  name: string;
  orgId: string;
  orgSlug: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[AUTH_COOKIE_KEYS.ACCESS_TOKEN] as string | undefined;
  if (!token) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  const claims = verifyJwt(token, apiConfig.authSecret, "access");
  if (!claims) {
    res.status(401).json({ success: false, error: "Invalid or expired session token" });
    return;
  }

  req.auth = {
    userId: claims.sub,
    email: claims.email,
    name: claims.name,
    orgId: claims.orgId,
    orgSlug: claims.orgSlug,
    role: claims.role,
  };
  next();
}

export function requirePermission(permission: Permission) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth) {
      res.status(401).json({ success: false, error: "Authentication required" });
      return;
    }
    if (!hasPermission(req.auth.role, permission)) {
      res.status(403).json({
        success: false,
        error: `Forbidden: missing permission '${permission}'`,
      });
      return;
    }
    next();
  };
}
