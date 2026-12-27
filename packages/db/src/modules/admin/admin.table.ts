import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations } from "../auth/auth.table.js";

export const aiUsageLogs = pgTable(
  "ai_usage_logs",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    model: text("model").notNull(),
    source: text("source").notNull(),
    estimatedTokens: integer("estimated_tokens").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("ai_usage_logs_org_idx").on(t.organizationId)]
);
