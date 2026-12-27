import crypto from "node:crypto";
import type { Request, Response } from "express";
import {
  ACCESS_TOKEN_VALIDITY_SECONDS,
  AUTH_COOKIE_KEYS,
  REFRESH_TOKEN_VALIDITY_SECONDS,
  buildAuthCookieOptions,
  clearAuthCookieOptions,
  hashPassword,
  hashRefreshToken,
  signJwt,
  verifyJwt,
  verifyPassword,
} from "@repo/auth";
import { apiConfig } from "../../config.js";
import { sendEmail, escapeHtml } from "../../shared/services/email.service.js";
import { store } from "../../store.js";

export async function issueSessionCookies(
  res: Response,
  authUser: {
    user: { id: string; email: string; name: string; role: string };
    organizationId: string;
    organizationSlug: string;
  }
) {
  const basePayload = {
    sub: authUser.user.id,
    email: authUser.user.email,
    name: authUser.user.name,
    orgId: authUser.organizationId,
    orgSlug: authUser.organizationSlug,
    role: authUser.user.role,
  };

  const accessToken = signJwt(
    { ...basePayload, type: "access" },
    apiConfig.authSecret,
    ACCESS_TOKEN_VALIDITY_SECONDS
  );
  const refreshToken = signJwt(
    { ...basePayload, type: "refresh" },
    apiConfig.authSecret,
    REFRESH_TOKEN_VALIDITY_SECONDS
  );

  await store.storeRefreshToken({
    userId: authUser.user.id,
    organizationId: authUser.organizationId,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_VALIDITY_SECONDS * 1000),
  });

  res.cookie(
    AUTH_COOKIE_KEYS.ACCESS_TOKEN,
    accessToken,
    buildAuthCookieOptions(apiConfig.isProduction, ACCESS_TOKEN_VALIDITY_SECONDS)
  );
  res.cookie(
    AUTH_COOKIE_KEYS.REFRESH_TOKEN,
    refreshToken,
    buildAuthCookieOptions(apiConfig.isProduction, REFRESH_TOKEN_VALIDITY_SECONDS)
  );

  return { accessToken, refreshToken };
}

function isMobileClient(req: Request): boolean {
  return String(req.headers["x-client-type"] || "").toLowerCase() === "mobile";
}

async function sendVerificationEmail(user: { id: string; email: string; name: string }) {
  const rawToken = crypto.randomBytes(24).toString("base64url");
  await store.createAuthToken({
    userId: user.id,
    type: "EMAIL_VERIFY",
    tokenHash: hashRefreshToken(rawToken),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });
  const verifyUrl = `${apiConfig.appUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;
  await sendEmail({
    to: user.email,
    subject: "Verify your Beyond The Limits email",
    text: `Hi ${user.name}, verify your email by opening: ${verifyUrl}`,
    html: `<p>Hi ${escapeHtml(user.name)},</p><p>Click below to verify your email address (expires in 24 hours):</p><p><a href="${escapeHtml(verifyUrl)}">Verify Email</a></p>`,
  });
}

export async function register(req: Request, res: Response) {
  const existing = await store.findUserByEmail(req.body.email);
  if (existing) {
    res.status(409).json({ success: false, error: "An account with this email already exists" });
    return;
  }

  const created = await store.createUserWithOrg({
    name: req.body.name,
    email: req.body.email,
    passwordHash: hashPassword(req.body.password),
    organizationName: req.body.organizationName,
    role: "ADMIN",
  });

  sendVerificationEmail(created.user).catch((err) => {
    console.warn("[btl-auth] verification email failed:", err instanceof Error ? err.message : err);
  });

  const tokens = await issueSessionCookies(res, created);
  res.status(201).json({
    success: true,
    user: created.user,
    organization: { id: created.organizationId, slug: created.organizationSlug },
    ...(isMobileClient(req) ? { tokens } : {}),
  });
}

export async function login(req: Request, res: Response) {
  const found = await store.findUserByEmail(req.body.email);
  if (!found || !verifyPassword(req.body.password, found.passwordHash)) {
    res.status(401).json({ success: false, error: "Invalid email or password" });
    return;
  }

  if (await store.isOrganizationSuspended(found.organizationId)) {
    res.status(403).json({
      success: false,
      error: "This organization has been suspended. Please contact platform support.",
    });
    return;
  }

  const tokens = await issueSessionCookies(res, found);
  res.json({
    success: true,
    user: found.user,
    organization: { id: found.organizationId, slug: found.organizationSlug },
    ...(isMobileClient(req) ? { tokens } : {}),
  });
}

export async function refresh(req: Request, res: Response) {
  const rawRefresh =
    (req.cookies?.[AUTH_COOKIE_KEYS.REFRESH_TOKEN] as string | undefined) ||
    (isMobileClient(req) && typeof req.body?.refreshToken === "string"
      ? req.body.refreshToken
      : undefined);
  if (!rawRefresh) {
    res.status(401).json({ success: false, error: "Refresh token missing" });
    return;
  }

  const claims = verifyJwt(rawRefresh, apiConfig.authSecret, "refresh");
  if (!claims) {
    res.clearCookie(AUTH_COOKIE_KEYS.ACCESS_TOKEN, clearAuthCookieOptions(apiConfig.isProduction));
    res.clearCookie(AUTH_COOKIE_KEYS.REFRESH_TOKEN, clearAuthCookieOptions(apiConfig.isProduction));
    res.status(401).json({ success: false, error: "Invalid or expired refresh token" });
    return;
  }

  const oldHash = hashRefreshToken(rawRefresh);
  const storedToken = await store.findValidRefreshToken(oldHash);
  if (!storedToken) {
    res.status(401).json({ success: false, error: "Refresh token has been revoked" });
    return;
  }

  const user = await store.findUserById(storedToken.userId, storedToken.organizationId);
  if (!user) {
    res.status(401).json({ success: false, error: "User no longer exists" });
    return;
  }

  if (await store.isOrganizationSuspended(user.organizationId)) {
    res.status(403).json({
      success: false,
      error: "This organization has been suspended. Please contact platform support.",
    });
    return;
  }

  await store.revokeRefreshToken(oldHash);
  const tokens = await issueSessionCookies(res, user);

  res.json({
    success: true,
    user: user.user,
    organization: { id: user.organizationId, slug: user.organizationSlug },
    ...(isMobileClient(req) ? { tokens } : {}),
  });
}

export async function logout(req: Request, res: Response) {
  const rawRefresh =
    (req.cookies?.[AUTH_COOKIE_KEYS.REFRESH_TOKEN] as string | undefined) ||
    (isMobileClient(req) && typeof req.body?.refreshToken === "string"
      ? req.body.refreshToken
      : undefined);
  if (rawRefresh) {
    await store.revokeRefreshToken(hashRefreshToken(rawRefresh));
  }
  res.clearCookie(AUTH_COOKIE_KEYS.ACCESS_TOKEN, clearAuthCookieOptions(apiConfig.isProduction));
  res.clearCookie(AUTH_COOKIE_KEYS.REFRESH_TOKEN, clearAuthCookieOptions(apiConfig.isProduction));
  res.json({ success: true });
}

export async function me(req: Request, res: Response) {
  const found = await store.findUserById(req.auth!.userId, req.auth!.orgId);
  if (!found) {
    res.status(401).json({ success: false, error: "Account not found" });
    return;
  }
  res.json({
    success: true,
    user: found.user,
    organization: { id: found.organizationId, slug: found.organizationSlug },
  });
}

export async function forgotPassword(req: Request, res: Response) {
  const found = await store.findUserByEmail(req.body.email);
  if (found) {
    const rawToken = crypto.randomBytes(24).toString("base64url");
    await store.createAuthToken({
      userId: found.user.id,
      type: "PASSWORD_RESET",
      tokenHash: hashRefreshToken(rawToken),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    const resetUrl = `${apiConfig.appUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
    sendEmail({
      to: found.user.email,
      subject: "Reset your Beyond The Limits password",
      text: `Hi ${found.user.name}, reset your password (valid for 1 hour): ${resetUrl}`,
      html: `<p>Hi ${escapeHtml(found.user.name)},</p><p>Click below to reset your password (valid for 1 hour):</p><p><a href="${escapeHtml(resetUrl)}">Reset Password</a></p>`,
    }).catch((err) => {
      console.warn("[btl-auth] reset email failed:", err instanceof Error ? err.message : err);
    });
  }

  // Always return 200 to prevent account enumeration
  res.json({
    success: true,
    message: "If an account exists for that email, a password reset link has been sent.",
  });
}

export async function resetPassword(req: Request, res: Response) {
  const userId = await store.consumeAuthToken(
    hashRefreshToken(req.body.token),
    "PASSWORD_RESET"
  );
  if (!userId) {
    res.status(400).json({ success: false, error: "Invalid or expired reset token" });
    return;
  }

  await store.updatePasswordHash(userId, hashPassword(req.body.password));
  await store.revokeAllUserRefreshTokens(userId);
  res.clearCookie(AUTH_COOKIE_KEYS.ACCESS_TOKEN, clearAuthCookieOptions(apiConfig.isProduction));
  res.clearCookie(AUTH_COOKIE_KEYS.REFRESH_TOKEN, clearAuthCookieOptions(apiConfig.isProduction));
  res.json({ success: true, message: "Password updated. Please sign in with your new password." });
}

export async function verifyEmail(req: Request, res: Response) {
  const userId = await store.consumeAuthToken(
    hashRefreshToken(req.body.token),
    "EMAIL_VERIFY"
  );
  if (!userId) {
    res.status(400).json({ success: false, error: "Invalid or expired verification token" });
    return;
  }

  await store.markEmailVerified(userId);
  res.json({ success: true, message: "Email address verified." });
}

export async function resendVerification(req: Request, res: Response) {
  const found = await store.findUserById(req.auth!.userId, req.auth!.orgId);
  if (!found) {
    res.status(404).json({ success: false, error: "Account not found" });
    return;
  }
  if (found.user.emailVerifiedAt) {
    res.json({ success: true, message: "Email is already verified." });
    return;
  }
  await sendVerificationEmail(found.user);
  res.json({ success: true, message: "Verification email sent." });
}

export async function changePassword(req: Request, res: Response) {
  const found = await store.findUserById(req.auth!.userId, req.auth!.orgId);
  if (!found || !verifyPassword(req.body.currentPassword, found.passwordHash)) {
    res.status(400).json({ success: false, error: "Current password is incorrect" });
    return;
  }
  await store.updatePasswordHash(found.user.id, hashPassword(req.body.newPassword));
  await store.revokeAllUserRefreshTokens(found.user.id);
  await issueSessionCookies(res, found);
  res.json({ success: true, message: "Password changed successfully." });
}

export async function exportData(req: Request, res: Response) {
  const orgId = req.auth!.orgId;
  const [found, documents, tasks, products, calendarEvents, storageFiles, activityLogs] =
    await Promise.all([
      store.findUserById(req.auth!.userId, orgId),
      store.getDocuments(orgId),
      store.getTasks(orgId),
      store.getProducts(orgId),
      store.getCalendarEvents(orgId),
      store.getStorageFiles(orgId),
      store.getActivityLogs(orgId),
    ]);

  res.setHeader(
    "Content-Disposition",
    `attachment; filename="btl-export-${orgId}.json"`
  );
  res.json({
    exportedAt: new Date().toISOString(),
    user: found?.user ?? null,
    organization: { id: orgId, slug: req.auth!.orgSlug },
    data: { documents, tasks, products, calendarEvents, storageFiles, activityLogs },
  });
}

export async function deleteAccount(req: Request, res: Response) {
  const found = await store.findUserById(req.auth!.userId, req.auth!.orgId);
  if (!found || !verifyPassword(req.body.password, found.passwordHash)) {
    res.status(401).json({ success: false, error: "Incorrect password confirmation" });
    return;
  }

  await store.revokeAllUserRefreshTokens(found.user.id);
  await store.deleteUser(found.user.id);
  res.clearCookie(AUTH_COOKIE_KEYS.ACCESS_TOKEN, clearAuthCookieOptions(apiConfig.isProduction));
  res.clearCookie(AUTH_COOKIE_KEYS.REFRESH_TOKEN, clearAuthCookieOptions(apiConfig.isProduction));
  res.json({ success: true, message: "Account deleted permanently." });
}
