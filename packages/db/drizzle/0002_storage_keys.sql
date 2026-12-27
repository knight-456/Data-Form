-- Beyond The Limits (BTL) — Stage 3 Real R2 Object Storage Keys
-- Mirrors packages/db/src/modules/storage/storage.table.ts

ALTER TABLE "storage_files"
  ADD COLUMN IF NOT EXISTS "storage_key" text,
  ADD COLUMN IF NOT EXISTS "mime_type" text;
