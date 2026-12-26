import { Router } from "express";
import { createApiKeySchema } from "@repo/contracts";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as developersController from "./developers.controller.js";

export const developersRouter = Router();

developersRouter.get("/keys", requirePermission("developers:manage"), asyncHandler(developersController.listApiKeys));
developersRouter.post(
  "/keys",
  requirePermission("developers:manage"),
  validateBody(createApiKeySchema),
  asyncHandler(developersController.createApiKey)
);
developersRouter.delete(
  "/keys/:id",
  requirePermission("developers:manage"),
  asyncHandler(developersController.revokeApiKey)
);
