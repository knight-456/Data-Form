import { Router } from "express";
import { createCalendarEventSchema } from "@repo/contracts";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as calendarController from "./calendar.controller.js";

export const calendarRouter = Router();

calendarRouter.get("/", requirePermission("workspace:read"), asyncHandler(calendarController.listEvents));
calendarRouter.post(
  "/",
  requirePermission("workspace:write"),
  validateBody(createCalendarEventSchema),
  asyncHandler(calendarController.createEvent)
);
calendarRouter.delete("/:id", requirePermission("workspace:delete"), asyncHandler(calendarController.deleteEvent));
