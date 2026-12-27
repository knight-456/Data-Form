import crypto from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { IStorageFile, TFileType } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import type { ActivityRepository } from "../activity/activity.repository.js";
import { storageFiles } from "./storage.table.js";

function mapStorageFile(row: typeof storageFiles.$inferSelect): IStorageFile {
  return {
    id: row.id,
    name: row.name,
    size: row.size,
    sizeBytes: Number(row.sizeBytes ?? 0),
    type: row.type as TFileType,
    category: row.category,
    owner: row.owner,
    updatedAt: row.updatedAt,
    url: row.url,
    starred: row.starred,
    storageKey: row.storageKey ?? null,
    mimeType: row.mimeType ?? null,
    contentSnippet: row.contentSnippet ?? undefined,
  };
}

export class StorageRepository {
  constructor(
    private readonly db: PgDatabase,
    private readonly activity: ActivityRepository
  ) {}

  async list(organizationId: string): Promise<IStorageFile[]> {
    const rows = await this.db
      .select()
      .from(storageFiles)
      .where(and(eq(storageFiles.organizationId, organizationId), isNull(storageFiles.deletedAt)))
      .orderBy(desc(storageFiles.updatedAt));
    return rows.map(mapStorageFile);
  }

  async getUsage(organizationId: string) {
    const files = await this.list(organizationId);
    const usedBytes = files.reduce((sum, f) => sum + (f.sizeBytes || 0), 0);
    const totalGb = 100;
    const usedGb = Number((usedBytes / (1024 * 1024 * 1024)).toFixed(4));
    return {
      usedBytes,
      usedGb,
      totalGb,
      percentage: Number(((usedGb / totalGb) * 100).toFixed(2)),
    };
  }

  async findById(organizationId: string, id: string): Promise<IStorageFile | null> {
    const [row] = await this.db
      .select()
      .from(storageFiles)
      .where(
        and(
          eq(storageFiles.id, id),
          eq(storageFiles.organizationId, organizationId),
          isNull(storageFiles.deletedAt)
        )
      )
      .limit(1);
    return row ? mapStorageFile(row) : null;
  }

  async create(
    organizationId: string,
    file: Omit<IStorageFile, "id" | "updatedAt" | "url" | "starred">
  ): Promise<IStorageFile> {
    const [row] = await this.db
      .insert(storageFiles)
      .values({
        id: `file-${crypto.randomUUID().slice(0, 8)}`,
        organizationId,
        name: file.name,
        size: file.size,
        sizeBytes: file.sizeBytes,
        type: file.type,
        category: file.category,
        owner: file.owner,
        url: `https://beyondthelimits.dev/files/${encodeURIComponent(file.name)}`,
        starred: false,
        storageKey: file.storageKey ?? null,
        mimeType: file.mimeType ?? null,
        contentSnippet: file.contentSnippet ?? null,
        updatedAt: new Date().toISOString().split("T")[0],
      })
      .returning();
    await this.activity.log(organizationId, "UPLOADED_FILE", "FILE", row.name, row.owner);
    return mapStorageFile(row);
  }

  async update(
    organizationId: string,
    id: string,
    patch: Partial<Pick<IStorageFile, "name" | "category" | "starred">>
  ): Promise<IStorageFile | null> {
    const [row] = await this.db
      .update(storageFiles)
      .set({
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.category !== undefined ? { category: patch.category } : {}),
        ...(patch.starred !== undefined ? { starred: patch.starred } : {}),
        updatedAt: new Date().toISOString().split("T")[0],
      })
      .where(
        and(
          eq(storageFiles.id, id),
          eq(storageFiles.organizationId, organizationId),
          isNull(storageFiles.deletedAt)
        )
      )
      .returning();
    return row ? mapStorageFile(row) : null;
  }

  async remove(organizationId: string, id: string): Promise<boolean> {
    const [row] = await this.db
      .update(storageFiles)
      .set({ deletedAt: new Date() })
      .where(
        and(
          eq(storageFiles.id, id),
          eq(storageFiles.organizationId, organizationId),
          isNull(storageFiles.deletedAt)
        )
      )
      .returning();
    if (!row) return false;
    await this.activity.log(organizationId, "DELETED_FILE", "FILE", row.name, row.owner);
    return true;
  }
}
