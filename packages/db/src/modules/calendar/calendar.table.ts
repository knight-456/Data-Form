import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations } from "../auth/auth.table.js";

export const calendarEvents = pgTable(
  "calendar_events",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    category: text("category").notNull().default("Sprint Release"),
    date: text("date").notNull(),
    time: text("time").notNull(),
    author: text("author").notNull().default("Jashwant Rana"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("calendar_events_org_idx").on(t.organizationId)]
);
