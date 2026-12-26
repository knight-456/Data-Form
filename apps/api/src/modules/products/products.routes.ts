import { Router } from "express";
import { createProductSchema, updateProductSchema } from "@repo/contracts";
import { requirePermission } from "../../shared/middleware/auth.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as productsController from "./products.controller.js";

export const productsRouter = Router();

productsRouter.get("/", requirePermission("workspace:read"), asyncHandler(productsController.listProducts));
productsRouter.get("/:id", requirePermission("workspace:read"), asyncHandler(productsController.getProductById));
productsRouter.post(
  "/",
  requirePermission("workspace:write"),
  validateBody(createProductSchema),
  asyncHandler(productsController.createProduct)
);
productsRouter.patch(
  "/:id",
  requirePermission("workspace:write"),
  validateBody(updateProductSchema),
  asyncHandler(productsController.updateProduct)
);
productsRouter.delete("/:id", requirePermission("workspace:delete"), asyncHandler(productsController.deleteProduct));
