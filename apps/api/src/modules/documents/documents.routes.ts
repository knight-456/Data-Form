import { Router } from "express";
import { createDocumentSchema, updateDocumentSchema } from "@repo/contracts";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as documentsController from "./documents.controller.js";

export const documentsRouter = Router();

documentsRouter.get("/", requirePermission("workspace:read"), asyncHandler(documentsController.listDocuments));
documentsRouter.get("/:id", requirePermission("workspace:read"), asyncHandler(documentsController.getDocumentById));
documentsRouter.post(
  "/",
  requirePermission("workspace:write"),
  validateBody(createDocumentSchema),
  asyncHandler(documentsController.createDocument)
);
documentsRouter.patch(
  "/:id",
  requirePermission("workspace:write"),
  validateBody(updateDocumentSchema),
  asyncHandler(documentsController.updateDocument)
);
documentsRouter.delete("/:id", requirePermission("workspace:delete"), asyncHandler(documentsController.deleteDocument));
