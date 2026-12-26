import crypto from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import type { IPublicApiKey, TApiKeyEnv } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import { hashToken } from "../../shared/utils.js";
import type { ActivityRepository } from "../activity/activity.repository.js";
import { apiKeys } from "./developers.table.js";

function mapPublicApiKey(row: typeof apiKeys.$inferSelect): IPublicApiKey {
  return {
    id: row.id,
    name: row.name,
    prefix: row.prefix,
    environment: row.environment as TApiKeyEnv,
    createdAt: row.createdAt.toISOString(),
    lastUsedAt: row.lastUsedAt ? row.lastUsedAt.toISOString() : null,
    revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
  };
}

export class DevelopersRepository {
  constructor(
    private readonly db: PgDatabase,
    private readonly activity: ActivityRepository
  ) {}

  async list(organizationId: string): Promise<IPublicApiKey[]> {
    const rows = await this.db
      .select()
      .from(apiKeys)
      .where(eq(apiKeys.organizationId, organizationId))
      .orderBy(desc(apiKeys.createdAt));
    return rows.map(mapPublicApiKey);
  }

  async create(
    organizationId: string,
    name: string,
    environment: TApiKeyEnv
  ): Promise<{ record: IPublicApiKey; plainTextKey: string }> {
    const secret = crypto.randomBytes(24).toString("base64url");
    const envPrefix = environment === "LIVE" ? "btl_live_sk_" : "btl_test_sk_";
    const plainTextKey = `${envPrefix}${secret}`;
    const [row] = await this.db
      .insert(apiKeys)
      .values({
        id: `key-${crypto.randomUUID().slice(0, 8)}`,
        organizationId,
        name,
        prefix: `${envPrefix}${secret.slice(0, 6)}…`,
        keyHash: hashToken(plainTextKey),
        environment,
      })
      .returning();
    await this.activity.log(organizationId, "CREATED_API_KEY", "API_KEY", row.name, "System Admin");
    return { record: mapPublicApiKey(row), plainTextKey };
  }

  async revoke(organizationId: string, id: string): Promise<IPublicApiKey | null> {
    const [row] = await this.db
      .update(apiKeys)
      .set({ revokedAt: new Date() })
      .where(and(eq(apiKeys.id, id), eq(apiKeys.organizationId, organizationId)))
      .returning();
    if (!row) return null;
    await this.activity.log(organizationId, "REVOKED_API_KEY", "API_KEY", row.name, "System Admin");
    return mapPublicApiKey(row);
  }
}
