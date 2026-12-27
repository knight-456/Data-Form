-- Beyond The Limits (BTL) — Platform Super-Admin & AI Usage Telemetry
-- Mirrors packages/db/src/modules/auth/auth.table.ts & admin/admin.table.ts

ALTER TABLE "organizations"
  ADD COLUMN IF NOT EXISTS "suspended_at" timestamptz;

CREATE TABLE IF NOT EXISTS "ai_usage_logs" (
  "id" text PRIMARY KEY NOT NULL,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL,
  "model" text NOT NULL,
  "source" text NOT NULL,
  "estimated_tokens" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "ai_usage_logs_org_idx" ON "ai_usage_logs" ("organization_id");
