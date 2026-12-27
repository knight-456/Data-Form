import crypto from "node:crypto";
import type { Request, Response } from "express";
import { hashPassword, hashRefreshToken, verifyPassword } from "@repo/auth";
import { apiConfig } from "../../config.js";
import { sendEmail, escapeHtml } from "../../shared/services/email.service.js";
import { store } from "../../store.js";
import { issueSessionCookies } from "../auth/auth.controller.js";

export async function listMembers(req: Request, res: Response) {
  const members = await store.listTeamMembers(req.auth!.orgId);
  res.json({ success: true, members });
}

export async function listInvitations(req: Request, res: Response) {
  const invitations = await store.listInvitations(req.auth!.orgId);
  res.json({ success: true, invitations });
}

export async function inviteMember(req: Request, res: Response) {
  const rawToken = crypto.randomBytes(24).toString("base64url");
  const invitation = await store.createInvitation({
    organizationId: req.auth!.orgId,
    email: req.body.email,
    role: req.body.role,
    tokenHash: hashRefreshToken(rawToken),
    invitedBy: req.auth!.name,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  const acceptUrl = `${apiConfig.appUrl}/accept-invite?token=${encodeURIComponent(rawToken)}`;
  await sendEmail({
    to: invitation.email,
    subject: `${req.auth!.name} invited you to Beyond The Limits`,
    text: `You were invited as ${invitation.role}. Accept within 7 days: ${acceptUrl}`,
    html: `<p>${escapeHtml(req.auth!.name)} invited you to join their workspace on Beyond The Limits as <strong>${escapeHtml(invitation.role)}</strong>.</p><p><a href="${escapeHtml(acceptUrl)}">Accept Invitation</a></p>`,
  });

  res.status(201).json({ success: true, invitation });
}

export async function acceptInvitation(req: Request, res: Response) {
  const found = await store.findValidInvitation(hashRefreshToken(req.body.token));
  if (!found) {
    res.status(400).json({ success: false, error: "Invalid or expired invitation token" });
    return;
  }

  const existingUser = await store.findUserByEmail(found.invitation.email);
  if (existingUser && !verifyPassword(req.body.password, existingUser.passwordHash)) {
    res.status(401).json({
      success: false,
      error: "An account already exists for this email. Enter its existing password to accept.",
    });
    return;
  }

  const userId = await store.acceptInvitation({
    invitationId: found.invitation.id,
    organizationId: found.invitation.organizationId,
    email: found.invitation.email,
    role: found.invitation.role,
    name: req.body.name,
    passwordHash: hashPassword(req.body.password),
  });

  const user = await store.findUserById(userId, found.invitation.organizationId);
  if (!user) {
    res.status(500).json({ success: false, error: "Failed to load accepted member" });
    return;
  }

  await issueSessionCookies(res, user);
  res.json({
    success: true,
    user: user.user,
    organization: { id: user.organizationId, slug: user.organizationSlug },
  });
}

export async function revokeInvitation(req: Request, res: Response) {
  const ok = await store.revokeInvitation(req.auth!.orgId, req.params.id);
  if (!ok) {
    res.status(404).json({ success: false, error: "Invitation not found" });
    return;
  }
  res.json({ success: true });
}

export async function updateMemberRole(req: Request, res: Response) {
  const result = await store.updateMemberRole(
    req.auth!.orgId,
    req.params.userId,
    req.body.role,
    req.auth!.name
  );
  if (!result.ok) {
    res.status(result.error?.includes("last admin") ? 409 : 404).json({
      success: false,
      error: result.error || "Member not found",
    });
    return;
  }
  res.json({ success: true });
}

export async function removeMember(req: Request, res: Response) {
  const result = await store.removeMember(req.auth!.orgId, req.params.userId, req.auth!.name);
  if (!result.ok) {
    res.status(result.error?.includes("last admin") ? 409 : 404).json({
      success: false,
      error: result.error,
    });
    return;
  }
  res.json({ success: true });
}
