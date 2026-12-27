import { Router } from "express";
import {
  changePasswordSchema,
  deleteAccountSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@repo/contracts";
import { requireAuth } from "../../shared/middleware/auth.middleware.js";
import { authRateLimit, refreshRateLimit } from "../../shared/middleware/rate-limit.middleware.js";
import { validateBody } from "../../shared/middleware/validate.middleware.js";
import { asyncHandler } from "../../shared/utils/async-handler.js";
import * as authController from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/register", authRateLimit, validateBody(registerSchema), asyncHandler(authController.register));
authRouter.post("/login", authRateLimit, validateBody(loginSchema), asyncHandler(authController.login));
authRouter.post("/refresh", refreshRateLimit, asyncHandler(authController.refresh));
authRouter.post("/logout", asyncHandler(authController.logout));
authRouter.post(
  "/forgot-password",
  authRateLimit,
  validateBody(forgotPasswordSchema),
  asyncHandler(authController.forgotPassword)
);
authRouter.post(
  "/reset-password",
  authRateLimit,
  validateBody(resetPasswordSchema),
  asyncHandler(authController.resetPassword)
);
authRouter.post(
  "/verify-email",
  validateBody(verifyEmailSchema),
  asyncHandler(authController.verifyEmail)
);

authRouter.get("/me", requireAuth, asyncHandler(authController.me));
authRouter.post(
  "/resend-verification",
  requireAuth,
  authRateLimit,
  asyncHandler(authController.resendVerification)
);
authRouter.patch(
  "/password",
  requireAuth,
  validateBody(changePasswordSchema),
  asyncHandler(authController.changePassword)
);
authRouter.get("/export", requireAuth, asyncHandler(authController.exportData));
authRouter.delete(
  "/account",
  requireAuth,
  validateBody(deleteAccountSchema),
  asyncHandler(authController.deleteAccount)
);
