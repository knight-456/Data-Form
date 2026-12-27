import { bigint, boolean, index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations } from "../auth/auth.table.js";

export const storageFiles = pgTable(
  "storage_files",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    size: text("size").notNull().default("0 KB"),
    sizeBytes: bigint("size_bytes", { mode: "number" }).notNull().default(0),
    type: text("type").notNull().default("DOCUMENT"),
    category: text("category").notNull().default("General"),
    owner: text("owner").notNull().default("Jashwant Rana"),
    url: text("url").notNull(),
    starred: boolean("starred").notNull().default(false),
    storageKey: text("storage_key"),
    mimeType: text("mime_type"),
    contentSnippet: text("content_snippet"),
    updatedAt: text("updated_at").notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("storage_files_org_idx").on(t.organizationId)]
);
