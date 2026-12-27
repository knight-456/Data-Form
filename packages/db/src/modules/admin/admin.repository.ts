import crypto from "node:crypto";
import { eq, isNull } from "drizzle-orm";
import type { IAdminOrgSummary, IGlobalAdminOverview, TOrgPlan } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import { memberships, organizations, users } from "../auth/auth.table.js";
import { documents } from "../documents/documents.table.js";
import { storageFiles } from "../storage/storage.table.js";
import { tasks } from "../tasks/tasks.table.js";
import { aiUsageLogs } from "./admin.table.js";

const PLAN_MRR_INR: Record<TOrgPlan, number> = {
  FREE: 0,
  PRO: 999,
  ENTERPRISE: 4999,
};

export class AdminRepository {
  constructor(private readonly db: PgDatabase) {}

  async recordAiUsage(input: {
    organizationId: string;
    userId: string;
    model: string;
    source: string;
    estimatedTokens: number;
  }): Promise<void> {
    await this.db.insert(aiUsageLogs).values({
      id: `aiu-${crypto.randomUUID().slice(0, 8)}`,
      organizationId: input.organizationId,
      userId: input.userId,
      model: input.model,
      source: input.source,
      estimatedTokens: Math.max(0, Math.round(input.estimatedTokens)),
    });
  }

  async listAllOrganizations(): Promise<IAdminOrgSummary[]> {
    const [orgs, mems, docs, taskRows, fileRows, aiRows] = await Promise.all([
      this.db.select().from(organizations),
      this.db.select().from(memberships),
      this.db.select().from(documents).where(isNull(documents.deletedAt)),
      this.db.select().from(tasks).where(isNull(tasks.deletedAt)),
      this.db.select().from(storageFiles).where(isNull(storageFiles.deletedAt)),
      this.db.select().from(aiUsageLogs),
    ]);

    return orgs.map((org) => {
      const plan = (org.plan as TOrgPlan) || "FREE";
      const storageBytes = fileRows
        .filter((f) => f.organizationId === org.id)
        .reduce((sum, f) => sum + Number(f.sizeBytes ?? 0), 0);
      const aiTokens = aiRows
        .filter((a) => a.organizationId === org.id)
        .reduce((sum, a) => sum + a.estimatedTokens, 0);

      return {
        id: org.id,
        name: org.name,
        slug: org.slug,
        plan,
        suspendedAt: org.suspendedAt ? org.suspendedAt.toISOString() : null,
        membersCount: mems.filter((m) => m.organizationId === org.id).length,
        documentsCount: docs.filter((d) => d.organizationId === org.id).length,
        tasksCount: taskRows.filter((tk) => tk.organizationId === org.id).length,
        storageBytes,
        aiTokens,
        monthlyRevenueInr: org.suspendedAt ? 0 : (PLAN_MRR_INR[plan] ?? 0),
        createdAt: org.createdAt.toISOString(),
      };
    });
  }

  async getGlobalOverview(): Promise<IGlobalAdminOverview> {
    const [orgs, allUsers] = await Promise.all([
      this.listAllOrganizations(),
      this.db.select({ id: users.id }).from(users),
    ]);

    return {
      totalOrganizations: orgs.length,
      activeOrganizations: orgs.filter((o) => !o.suspendedAt).length,
      suspendedOrganizations: orgs.filter((o) => Boolean(o.suspendedAt)).length,
      totalUsers: allUsers.length,
      totalDocuments: orgs.reduce((sum, o) => sum + o.documentsCount, 0),
      totalTasks: orgs.reduce((sum, o) => sum + o.tasksCount, 0),
      totalStorageBytes: orgs.reduce((sum, o) => sum + o.storageBytes, 0),
      totalAiTokens: orgs.reduce((sum, o) => sum + o.aiTokens, 0),
      globalMrrInr: orgs.reduce((sum, o) => sum + o.monthlyRevenueInr, 0),
    };
  }

  async setOrganizationSuspended(
    organizationId: string,
    suspended: boolean
  ): Promise<IAdminOrgSummary | null> {
    const [updated] = await this.db
      .update(organizations)
      .set({ suspendedAt: suspended ? new Date() : null })
      .where(eq(organizations.id, organizationId))
      .returning();
    if (!updated) return null;
    const all = await this.listAllOrganizations();
    return all.find((o) => o.id === organizationId) ?? null;
  }
}
