import { Router } from "express";
import {
  acceptInviteSchema,
  inviteMemberSchema,
  updateMemberRoleSchema,
} from "@repo/contracts";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { authRateLimit } from "../../shared/middleware/rate-limit.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as teamController from "./team.controller.js";

export const teamPublicRouter = Router();
teamPublicRouter.post(
  "/invitations/accept",
  authRateLimit,
  validateBody(acceptInviteSchema),
  asyncHandler(teamController.acceptInvitation)
);

export const teamRouter = Router();
teamRouter.get("/members", requirePermission("workspace:read"), asyncHandler(teamController.listMembers));
teamRouter.get("/invitations", requirePermission("team:manage"), asyncHandler(teamController.listInvitations));
teamRouter.post(
  "/invitations",
  requirePermission("team:manage"),
  validateBody(inviteMemberSchema),
  asyncHandler(teamController.inviteMember)
);
teamRouter.delete(
  "/invitations/:id",
  requirePermission("team:manage"),
  asyncHandler(teamController.revokeInvitation)
);
teamRouter.patch(
  "/members/:userId/role",
  requirePermission("team:manage"),
  validateBody(updateMemberRoleSchema),
  asyncHandler(teamController.updateMemberRole)
);
teamRouter.delete(
  "/members/:userId",
  requirePermission("team:manage"),
  asyncHandler(teamController.removeMember)
);
