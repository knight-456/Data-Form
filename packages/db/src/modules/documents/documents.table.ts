import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations } from "../auth/auth.table.js";

export const documents = pgTable(
  "documents",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content").notNull().default(""),
    authorId: text("author_id").notNull(),
    authorName: text("author_name").notNull(),
    status: text("status").notNull().default("DRAFT"),
    category: text("category").notNull().default("Engineering"),
    tags: text("tags").array().notNull().default([]),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("documents_org_idx").on(t.organizationId)]
);
