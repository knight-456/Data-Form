import type { NextFunction, Request, Response } from "express";
import { apiConfig } from "../../config.js";

/**
 * Restricts platform super-admin endpoints strictly to emails listed in
 * SUPER_ADMIN_EMAILS. Regular organization ADMINs receive 403.
 */
export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.auth) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  const email = req.auth.email.trim().toLowerCase();
  if (!apiConfig.superAdminEmails.includes(email)) {
    res.status(403).json({
      success: false,
      error: "Forbidden: platform super-admin access required",
    });
    return;
  }

  next();
}
