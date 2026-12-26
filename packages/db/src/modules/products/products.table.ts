import { doublePrecision, index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organizations } from "../auth/auth.table.js";

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    sku: text("sku").notNull(),
    category: text("category").notNull().default("SaaS Suite"),
    price: doublePrecision("price").notNull().default(0),
    stock: integer("stock").notNull().default(0),
    status: text("status").notNull().default("IN_STOCK"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("products_org_idx").on(t.organizationId)]
);
