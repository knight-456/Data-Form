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
import { store } from "../../store.js";

async function issueSessionCookies(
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

  await issueSessionCookies(res, created);
  res.status(201).json({
    success: true,
    user: created.user,
    organization: { id: created.organizationId, slug: created.organizationSlug },
  });
}

export async function login(req: Request, res: Response) {
  const found = await store.findUserByEmail(req.body.email);
  if (!found || !verifyPassword(req.body.password, found.passwordHash)) {
    res.status(401).json({ success: false, error: "Invalid email or password" });
    return;
  }

  await issueSessionCookies(res, found);
  res.json({
    success: true,
    user: found.user,
    organization: { id: found.organizationId, slug: found.organizationSlug },
  });
}

export async function refresh(req: Request, res: Response) {
  const rawRefresh = req.cookies?.[AUTH_COOKIE_KEYS.REFRESH_TOKEN] as string | undefined;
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

  await store.revokeRefreshToken(oldHash);
  await issueSessionCookies(res, user);

  res.json({
    success: true,
    user: user.user,
    organization: { id: user.organizationId, slug: user.organizationSlug },
  });
}

export async function logout(req: Request, res: Response) {
  const rawRefresh = req.cookies?.[AUTH_COOKIE_KEYS.REFRESH_TOKEN] as string | undefined;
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
