import crypto from "node:crypto";

const isProduction = process.env.NODE_ENV === "production";

function resolveAuthSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (isProduction) {
    throw new Error("AUTH_SECRET (min 16 chars) is required in production");
  }
  const devFallback = "btl-dev-local-auth-secret-change-in-production";
  console.warn(
    "[btl-api] AUTH_SECRET not set — using local development fallback secret. Set AUTH_SECRET in .env."
  );
  return devFallback;
}

export const apiConfig = {
  isProduction,
  port: Number(process.env.PORT || 3001),
  appUrl: (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  authSecret: resolveAuthSecret(),
  corsOrigins: (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  databaseUrl: process.env.DATABASE_URL?.trim() || "",
  resendApiKey: process.env.RESEND_API_KEY?.trim() || "",
  emailFrom: process.env.EMAIL_FROM?.trim() || "Beyond The Limits <noreply@beyondthelimits.dev>",
  superAdminEmails: (
    process.env.SUPER_ADMIN_EMAILS ??
    (isProduction ? "" : "jashwant@beyondthelimits.dev")
  )
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  defaultDevSeedPassword: process.env.SEED_USER_PASSWORD || "BtlDev@2026",
  instanceId: crypto.randomUUID().slice(0, 8),
};
