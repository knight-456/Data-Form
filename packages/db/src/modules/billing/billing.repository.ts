import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import type { ISubscription, TOrgPlan } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import { organizations } from "../auth/auth.table.js";
import { subscriptions } from "./billing.table.js";

function mapSub(row: typeof subscriptions.$inferSelect): ISubscription {
  return {
    id: row.id,
    organizationId: row.organizationId,
    provider: "razorpay",
    plan: row.plan as TOrgPlan,
    status: row.status as ISubscription["status"],
    razorpayCustomerId: row.razorpayCustomerId ?? null,
    razorpaySubscriptionId: row.razorpaySubscriptionId ?? null,
    currentPeriodEnd: row.currentPeriodEnd ? row.currentPeriodEnd.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class BillingRepository {
  constructor(private readonly db: PgDatabase) {}

  async getByOrg(organizationId: string): Promise<ISubscription | null> {
    const [row] = await this.db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.organizationId, organizationId))
      .limit(1);
    return row ? mapSub(row) : null;
  }

  async upsert(input: {
    organizationId: string;
    plan: TOrgPlan;
    status: ISubscription["status"];
    razorpayCustomerId?: string | null;
    razorpaySubscriptionId?: string | null;
    currentPeriodEnd?: Date | null;
  }): Promise<ISubscription> {
    const existing = await this.getByOrg(input.organizationId);
    const now = new Date();
    let row: typeof subscriptions.$inferSelect;
    if (existing) {
      [row] = await this.db
        .update(subscriptions)
        .set({
          plan: input.plan,
          status: input.status,
          ...(input.razorpayCustomerId !== undefined
            ? { razorpayCustomerId: input.razorpayCustomerId }
            : {}),
          ...(input.razorpaySubscriptionId !== undefined
            ? { razorpaySubscriptionId: input.razorpaySubscriptionId }
            : {}),
          ...(input.currentPeriodEnd !== undefined
            ? { currentPeriodEnd: input.currentPeriodEnd }
            : {}),
          updatedAt: now,
        })
        .where(eq(subscriptions.organizationId, input.organizationId))
        .returning();
    } else {
      [row] = await this.db
        .insert(subscriptions)
        .values({
          id: `sub-${crypto.randomUUID().slice(0, 8)}`,
          organizationId: input.organizationId,
          provider: "razorpay",
          plan: input.plan,
          status: input.status,
          razorpayCustomerId: input.razorpayCustomerId ?? null,
          razorpaySubscriptionId: input.razorpaySubscriptionId ?? null,
          currentPeriodEnd: input.currentPeriodEnd ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
    }

    await this.db
      .update(organizations)
      .set({ plan: input.plan })
      .where(eq(organizations.id, input.organizationId));

    return mapSub(row);
  }
}
