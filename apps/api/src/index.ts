import express, { type Request, type Response, type NextFunction } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { apiConfig } from "./config.js";
import { v1Router } from "./routes/v1.js";
import { store } from "./store.js";

const app = express();

app.disable("x-powered-by");

app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || apiConfig.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin is not allowed by CORS: ${origin}`));
    },
  })
);

app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "btl-api",
    version: "v1",
    storage: store.mode,
    uptime: process.uptime(),
  });
});

app.use("/api/v1", v1Router);

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[btl-api error]:", err.message);
  res.status(500).json({ success: false, error: "Internal server error" });
});

app.listen(apiConfig.port, () => {
  console.log(
    `BTL API running on http://localhost:${apiConfig.port} (routes under /api/v1, storage=${store.mode})`
  );
});
