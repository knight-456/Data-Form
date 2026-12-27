import crypto from "node:crypto";
import express, { type Request, type Response, type NextFunction } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { apiConfig } from "./config.js";
import { v1Router } from "./routes/v1.js";
import { globalApiRateLimit } from "./shared/middleware/rate-limit.middleware.js";
import { csrfOriginGuard, securityHeaders } from "./shared/middleware/security.middleware.js";
import { logger, requestLogger } from "./shared/utils/logger.js";
import { store } from "./store.js";

const app = express();

app.disable("x-powered-by");
if (apiConfig.isProduction || process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
}

app.use((req, res, next) => {
  const reqId = (req.headers["x-request-id"] as string | undefined) || crypto.randomUUID();
  res.setHeader("X-Request-Id", reqId);
  next();
});

app.use(securityHeaders);
app.use(requestLogger);

app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || apiConfig.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
  })
);

app.use(cookieParser());
app.use(
  express.json({
    limit: "1mb",
    verify(req, _res, buf) {
      (req as Request & { rawBody?: Buffer }).rawBody = Buffer.from(buf);
    },
  })
);

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "btl-api",
    version: "v1",
    storage: store.mode,
    uptime: process.uptime(),
  });
});

app.get("/health/ready", async (_req, res) => {
  try {
    const dbReady = await store.checkReady();
    if (!dbReady) {
      res.status(503).json({ status: "not_ready", storage: store.mode });
      return;
    }
    res.json({ status: "ready", storage: store.mode });
  } catch {
    res.status(503).json({ status: "not_ready", storage: store.mode });
  }
});

app.use("/api/v1", globalApiRateLimit, csrfOriginGuard, v1Router);

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error("unhandled_error", {
    requestId: res.getHeader("X-Request-Id"),
    error: err.message,
  });
  res.status(500).json({ success: false, error: "Internal server error" });
});

app.listen(apiConfig.port, () => {
  logger.info("server_started", {
    port: apiConfig.port,
    storage: store.mode,
    env: apiConfig.isProduction ? "production" : "development",
  });
});
