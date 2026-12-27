import { Router } from "express";
import { requireAuth } from "../shared/middleware/auth.middleware.js";
import { authRouter } from "../modules/auth/auth.routes.js";
import { teamPublicRouter, teamRouter } from "../modules/team/team.routes.js";
import { billingPublicRouter, billingRouter } from "../modules/billing/billing.routes.js";
import { eventsRouter } from "../modules/events/events.routes.js";
import { adminRouter } from "../modules/admin/admin.routes.js";
import { tasksRouter } from "../modules/tasks/tasks.routes.js";
import { documentsRouter } from "../modules/documents/documents.routes.js";
import { productsRouter } from "../modules/products/products.routes.js";
import { calendarRouter } from "../modules/calendar/calendar.routes.js";
import { storageRouter } from "../modules/storage/storage.routes.js";
import { developersRouter } from "../modules/developers/developers.routes.js";
import { analyticsRouter } from "../modules/analytics/analytics.routes.js";
import { activityRouter } from "../modules/activity/activity.routes.js";
import { aiRouter } from "../modules/ai/ai.routes.js";

export const v1Router = Router();

/* ── Public Auth & Invitation Acceptance ── */
v1Router.use("/auth", authRouter);
v1Router.use("/team", teamPublicRouter);
v1Router.use("/billing", billingPublicRouter);

/* ── Protected Domain Modules (scoped by HttpOnly JWT session & orgId) ── */
v1Router.use(requireAuth);

v1Router.use("/team", teamRouter);
v1Router.use("/billing", billingRouter);
v1Router.use("/events", eventsRouter);
v1Router.use("/admin", adminRouter);
v1Router.use("/tasks", tasksRouter);
v1Router.use("/documents", documentsRouter);
v1Router.use("/products", productsRouter);
v1Router.use("/calendar", calendarRouter);
v1Router.use("/storage", storageRouter);
v1Router.use("/developers", developersRouter);
v1Router.use("/analytics", analyticsRouter);
v1Router.use("/activity", activityRouter);
v1Router.use("/ai", aiRouter);
