-- Beyond The Limits (BTL) — Stage 5 Razorpay Billing Subscriptions
-- Mirrors packages/db/src/modules/billing/billing.table.ts

CREATE TABLE IF NOT EXISTS "subscriptions" (
  "id" text PRIMARY KEY NOT NULL,
  "organization_id" text NOT NULL UNIQUE REFERENCES "organizations"("id") ON DELETE CASCADE,
  "provider" text NOT NULL DEFAULT 'razorpay',
  "plan" text NOT NULL DEFAULT 'FREE',
  "status" text NOT NULL DEFAULT 'ACTIVE',
  "razorpay_customer_id" text,
  "razorpay_subscription_id" text,
  "current_period_end" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
