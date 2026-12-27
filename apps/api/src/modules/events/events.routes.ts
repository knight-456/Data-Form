import { Router } from "express";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import * as eventsController from "./events.controller.js";

export const eventsRouter = Router();

eventsRouter.get("/stream", requirePermission("workspace:read"), eventsController.streamEvents);
