import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/pg/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ||
      "postgresql://btl:btl_dev_password@localhost:5432/btl_dev",
  },
});
