import crypto from "node:crypto";
import { createPgConnection } from "./connection.js";
import * as t from "./schema.js";
import {
  initialActivityLogs,
  initialCalendarEvents,
  initialDocuments,
  initialProducts,
  initialStorageFiles,
  initialTasks,
  initialUsers,
} from "../seed.js";

function scryptHash(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export const DEFAULT_ORG_ID = "org-btl";

async function seed() {
  const { pool, db } = createPgConnection();
  const seedPassword = process.env.SEED_USER_PASSWORD || "BtlDev@2026";
  const defaultHash = scryptHash(seedPassword);

  try {
    await db
      .insert(t.organizations)
      .values({
        id: DEFAULT_ORG_ID,
        name: "Beyond The Limits",
        slug: "btl",
        plan: "PRO",
      })
      .onConflictDoNothing();

    for (const user of initialUsers) {
      await db
        .insert(t.users)
        .values({
          id: user.id,
          email: user.email.toLowerCase(),
          passwordHash: defaultHash,
          name: user.name,
          avatarUrl: user.avatarUrl ?? null,
          createdAt: new Date(user.createdAt),
        })
        .onConflictDoNothing();

      await db
        .insert(t.memberships)
        .values({
          id: `mem-${user.id}`,
          userId: user.id,
          organizationId: DEFAULT_ORG_ID,
          role: user.role,
        })
        .onConflictDoNothing();
    }

    for (const doc of initialDocuments) {
      await db
        .insert(t.documents)
        .values({
          ...doc,
          organizationId: DEFAULT_ORG_ID,
          createdAt: new Date(doc.createdAt),
          updatedAt: new Date(doc.updatedAt),
        })
        .onConflictDoNothing();
    }

    for (const prod of initialProducts) {
      await db
        .insert(t.products)
        .values({
          ...prod,
          organizationId: DEFAULT_ORG_ID,
          createdAt: new Date(prod.createdAt),
        })
        .onConflictDoNothing();
    }

    for (const task of initialTasks) {
      await db
        .insert(t.tasks)
        .values({
          ...task,
          organizationId: DEFAULT_ORG_ID,
          createdAt: new Date(task.createdAt),
          updatedAt: task.updatedAt ? new Date(task.updatedAt) : new Date(task.createdAt),
        })
        .onConflictDoNothing();
    }

    for (const evt of initialCalendarEvents) {
      await db
        .insert(t.calendarEvents)
        .values({
          ...evt,
          organizationId: DEFAULT_ORG_ID,
          createdAt: new Date(evt.createdAt),
        })
        .onConflictDoNothing();
    }

    for (const file of initialStorageFiles) {
      await db
        .insert(t.storageFiles)
        .values({
          ...file,
          organizationId: DEFAULT_ORG_ID,
          contentSnippet: file.contentSnippet ?? null,
        })
        .onConflictDoNothing();
    }

    for (const log of initialActivityLogs) {
      await db
        .insert(t.activityLogs)
        .values({
          ...log,
          organizationId: DEFAULT_ORG_ID,
          timestamp: new Date(log.timestamp),
        })
        .onConflictDoNothing();
    }

    console.log(
      `Seeded BTL PostgreSQL database (org=${DEFAULT_ORG_ID}, users=${initialUsers.length}, seedPassword=${process.env.SEED_USER_PASSWORD ? "[from env]" : "BtlDev@2026"})`
    );
  } finally {
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("[db:seed error]:", err);
  process.exit(1);
});
