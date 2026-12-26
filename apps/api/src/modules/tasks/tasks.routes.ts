import { Router } from "express";
import { createTaskSchema, updateTaskSchema } from "@repo/contracts";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as tasksController from "./tasks.controller.js";

export const tasksRouter = Router();

tasksRouter.get("/", requirePermission("workspace:read"), asyncHandler(tasksController.listTasks));
tasksRouter.get("/:id", requirePermission("workspace:read"), asyncHandler(tasksController.getTaskById));
tasksRouter.post(
  "/",
  requirePermission("workspace:write"),
  validateBody(createTaskSchema),
  asyncHandler(tasksController.createTask)
);
tasksRouter.patch(
  "/:id",
  requirePermission("workspace:write"),
  validateBody(updateTaskSchema),
  asyncHandler(tasksController.updateTask)
);
tasksRouter.delete("/:id", requirePermission("workspace:delete"), asyncHandler(tasksController.deleteTask));
