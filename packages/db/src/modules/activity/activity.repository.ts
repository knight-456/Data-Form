import crypto from "node:crypto";
import { desc, eq } from "drizzle-orm";
import type { IActivityLog } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import { activityLogs } from "./activity.table.js";

function mapActivityLog(row: typeof activityLogs.$inferSelect): IActivityLog {
  return {
    id: row.id,
    action: row.action,
    entity: row.entity as IActivityLog["entity"],
    entityName: row.entityName,
    userName: row.userName,
    timestamp: row.timestamp.toISOString(),
  };
}

export class ActivityRepository {
  constructor(private readonly db: PgDatabase) {}

  async log(
    organizationId: string,
    action: string,
    entity: IActivityLog["entity"],
    entityName: string,
    userName: string
  ): Promise<void> {
    await this.db.insert(activityLogs).values({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      organizationId,
      action,
      entity,
      entityName,
      userName,
    });
  }

  async list(organizationId: string, limit = 200): Promise<IActivityLog[]> {
    const rows = await this.db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.organizationId, organizationId))
      .orderBy(desc(activityLogs.timestamp))
      .limit(limit);
    return rows.map(mapActivityLog);
  }
}
