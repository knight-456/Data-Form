import { Router } from "express";
import {
  createStorageFileSchema,
  presignUploadSchema,
  updateStorageFileSchema,
} from "@repo/contracts";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as storageController from "./storage.controller.js";

export const storageRouter = Router();

storageRouter.get("/", requirePermission("workspace:read"), asyncHandler(storageController.listFiles));
storageRouter.get(
  "/:id/download-url",
  requirePermission("workspace:read"),
  asyncHandler(storageController.getDownloadUrl)
);
storageRouter.post(
  "/presign",
  requirePermission("workspace:write"),
  validateBody(presignUploadSchema),
  asyncHandler(storageController.presignUpload)
);
storageRouter.post(
  "/",
  requirePermission("workspace:write"),
  validateBody(createStorageFileSchema),
  asyncHandler(storageController.createFile)
);
storageRouter.patch(
  "/:id",
  requirePermission("workspace:write"),
  validateBody(updateStorageFileSchema),
  asyncHandler(storageController.updateFile)
);
storageRouter.delete("/:id", requirePermission("workspace:delete"), asyncHandler(storageController.deleteFile));
