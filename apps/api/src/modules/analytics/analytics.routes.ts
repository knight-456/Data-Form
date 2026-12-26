import { Router } from "express";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as analyticsController from "./analytics.controller.js";

export const analyticsRouter = Router();

analyticsRouter.get("/", requirePermission("analytics:read"), asyncHandler(analyticsController.getAnalyticsSummary));
