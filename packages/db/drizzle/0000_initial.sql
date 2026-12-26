-- Beyond The Limits (BTL) — Initial PostgreSQL Schema
-- Mirrors packages/db/src/pg/tables.ts 1:1 for Drizzle ORM

CREATE TABLE IF NOT EXISTS "organizations" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "plan" text NOT NULL DEFAULT 'PRO',
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "users" (
  "id" text PRIMARY KEY NOT NULL,
  "email" text NOT NULL UNIQUE,
  "password_hash" text NOT NULL,
  "name" text NOT NULL,
  "avatar_url" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "memberships" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "role" text NOT NULL DEFAULT 'MEMBER',
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "memberships_user_org_uidx"
  ON "memberships" ("user_id", "organization_id");

CREATE TABLE IF NOT EXISTS "refresh_tokens" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "token_hash" text NOT NULL UNIQUE,
  "expires_at" timestamptz NOT NULL,
  "revoked_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "refresh_tokens_user_idx" ON "refresh_tokens" ("user_id");

CREATE TABLE IF NOT EXISTS "documents" (
  "id" text PRIMARY KEY NOT NULL,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "title" text NOT NULL,
  "content" text NOT NULL DEFAULT '',
  "author_id" text NOT NULL,
  "author_name" text NOT NULL,
  "status" text NOT NULL DEFAULT 'DRAFT',
  "category" text NOT NULL DEFAULT 'Engineering',
  "tags" text[] NOT NULL DEFAULT '{}',
  "version" integer NOT NULL DEFAULT 1,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "deleted_at" timestamptz
);
CREATE INDEX IF NOT EXISTS "documents_org_idx" ON "documents" ("organization_id");

CREATE TABLE IF NOT EXISTS "tasks" (
  "id" text PRIMARY KEY NOT NULL,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "title" text NOT NULL,
  "description" text NOT NULL DEFAULT '',
  "status" text NOT NULL DEFAULT 'TODO',
  "priority" text NOT NULL DEFAULT 'MEDIUM',
  "assignee_name" text NOT NULL DEFAULT 'Unassigned',
  "due_date" text NOT NULL DEFAULT '',
  "position" integer NOT NULL DEFAULT 0,
  "tags" text[] NOT NULL DEFAULT '{}',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "deleted_at" timestamptz
);
CREATE INDEX IF NOT EXISTS "tasks_org_idx" ON "tasks" ("organization_id");

CREATE TABLE IF NOT EXISTS "products" (
  "id" text PRIMARY KEY NOT NULL,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "name" text NOT NULL,
  "sku" text NOT NULL,
  "category" text NOT NULL DEFAULT 'SaaS Suite',
  "price" double precision NOT NULL DEFAULT 0,
  "stock" integer NOT NULL DEFAULT 0,
  "status" text NOT NULL DEFAULT 'IN_STOCK',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "deleted_at" timestamptz
);
CREATE INDEX IF NOT EXISTS "products_org_idx" ON "products" ("organization_id");

CREATE TABLE IF NOT EXISTS "calendar_events" (
  "id" text PRIMARY KEY NOT NULL,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "title" text NOT NULL,
  "category" text NOT NULL DEFAULT 'Sprint Release',
  "date" text NOT NULL,
  "time" text NOT NULL,
  "author" text NOT NULL DEFAULT 'Jashwant Rana',
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "calendar_events_org_idx" ON "calendar_events" ("organization_id");

CREATE TABLE IF NOT EXISTS "storage_files" (
  "id" text PRIMARY KEY NOT NULL,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "name" text NOT NULL,
  "size" text NOT NULL DEFAULT '0 KB',
  "size_bytes" bigint NOT NULL DEFAULT 0,
  "type" text NOT NULL DEFAULT 'DOCUMENT',
  "category" text NOT NULL DEFAULT 'General',
  "owner" text NOT NULL DEFAULT 'Jashwant Rana',
  "url" text NOT NULL,
  "starred" boolean NOT NULL DEFAULT false,
  "content_snippet" text,
  "updated_at" text NOT NULL,
  "deleted_at" timestamptz
);
CREATE INDEX IF NOT EXISTS "storage_files_org_idx" ON "storage_files" ("organization_id");

CREATE TABLE IF NOT EXISTS "api_keys" (
  "id" text PRIMARY KEY NOT NULL,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "name" text NOT NULL,
  "prefix" text NOT NULL,
  "key_hash" text NOT NULL UNIQUE,
  "environment" text NOT NULL DEFAULT 'TEST',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "last_used_at" timestamptz,
  "revoked_at" timestamptz
);
CREATE INDEX IF NOT EXISTS "api_keys_org_idx" ON "api_keys" ("organization_id");

CREATE TABLE IF NOT EXISTS "activity_logs" (
  "id" text PRIMARY KEY NOT NULL,
  "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "action" text NOT NULL,
  "entity" text NOT NULL,
  "entity_name" text NOT NULL,
  "user_name" text NOT NULL,
  "timestamp" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "activity_logs_org_idx" ON "activity_logs" ("organization_id");
