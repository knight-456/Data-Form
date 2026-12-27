import { Router } from "express";
import { suspendOrgSchema } from "@repo/contracts";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as adminController from "./admin.controller.js";
import { requireSuperAdmin } from "./admin.middleware.js";

export const adminRouter = Router();

adminRouter.use(requireSuperAdmin);
adminRouter.get("/overview", asyncHandler(adminController.getOverview));
adminRouter.get("/organizations", asyncHandler(adminController.listOrganizations));
adminRouter.patch(
  "/organizations/:orgId/suspend",
  validateBody(suspendOrgSchema),
  asyncHandler(adminController.setOrganizationSuspended)
);
