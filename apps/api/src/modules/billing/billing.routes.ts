import { Router } from "express";
import { createCheckoutSchema } from "@repo/contracts";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as billingController from "./billing.controller.js";

export const billingPublicRouter = Router();
billingPublicRouter.post("/webhook", asyncHandler(billingController.handleWebhook));

export const billingRouter = Router();
billingRouter.get(
  "/subscription",
  requirePermission("workspace:read"),
  asyncHandler(billingController.getSubscription)
);
billingRouter.post(
  "/checkout",
  requirePermission("team:manage"),
  validateBody(createCheckoutSchema),
  asyncHandler(billingController.createCheckout)
);
