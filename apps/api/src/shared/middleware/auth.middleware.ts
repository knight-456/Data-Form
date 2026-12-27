import type { NextFunction, Request, Response } from "express";
import { AUTH_COOKIE_KEYS, hasPermission, verifyJwt, type Permission } from "@repo/auth";
import { apiConfig } from "../../config.js";
import { store } from "../../store.js";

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

function extractAccessToken(req: Request): string | undefined {
  const cookieToken = req.cookies?.[AUTH_COOKIE_KEYS.ACCESS_TOKEN] as string | undefined;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  return undefined;
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractAccessToken(req);
  if (!token) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  const claims = verifyJwt(token, apiConfig.authSecret, "access");
  if (!claims) {
    res.status(401).json({ success: false, error: "Invalid or expired session token" });
    return;
  }

  try {
    if (await store.isOrganizationSuspended(claims.orgId)) {
      res.status(403).json({
        success: false,
        error: "This organization has been suspended. Please contact platform support.",
      });
      return;
    }
  } catch (err) {
    next(err);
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
