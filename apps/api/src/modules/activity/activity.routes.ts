import { Router } from "express";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as activityController from "./activity.controller.js";

export const activityRouter = Router();

activityRouter.get("/", requirePermission("activity:read"), asyncHandler(activityController.listActivityLogs));
