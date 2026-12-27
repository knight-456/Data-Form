import { Router } from "express";
import { aiChatSchema } from "@repo/contracts";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { aiRateLimit } from "../../shared/middleware/rate-limit.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as aiController from "./ai.controller.js";

export const aiRouter = Router();

aiRouter.post(
  "/chat",
  requirePermission("ai:use"),
  aiRateLimit,
  validateBody(aiChatSchema),
  asyncHandler(aiController.chat)
);

aiRouter.post(
  "/generate-task",
  requirePermission("ai:use"),
  aiRateLimit,
  validateBody(aiChatSchema),
  asyncHandler(aiController.generateTask)
);

aiRouter.post(
  "/stream",
  requirePermission("ai:use"),
  aiRateLimit,
  validateBody(aiChatSchema),
  asyncHandler(aiController.streamChat)
);
