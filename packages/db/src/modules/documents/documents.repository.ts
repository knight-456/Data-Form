import crypto from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { IDocument, TDocStatus } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import type { ActivityRepository } from "../activity/activity.repository.js";
import { documents } from "./documents.table.js";

function mapDocument(row: typeof documents.$inferSelect): IDocument {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    authorId: row.authorId,
    authorName: row.authorName,
    status: row.status as TDocStatus,
    category: row.category,
    tags: row.tags ?? [],
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class DocumentsRepository {
  constructor(
    private readonly db: PgDatabase,
    private readonly activity: ActivityRepository
  ) {}

  async list(organizationId: string): Promise<IDocument[]> {
    const rows = await this.db
      .select()
      .from(documents)
      .where(and(eq(documents.organizationId, organizationId), isNull(documents.deletedAt)))
      .orderBy(desc(documents.updatedAt));
    return rows.map(mapDocument);
  }

  async findById(organizationId: string, id: string): Promise<IDocument | null> {
    const [row] = await this.db
      .select()
      .from(documents)
      .where(
        and(
          eq(documents.id, id),
          eq(documents.organizationId, organizationId),
          isNull(documents.deletedAt)
        )
      )
      .limit(1);
    return row ? mapDocument(row) : null;
  }

  async create(
    organizationId: string,
    doc: Omit<IDocument, "id" | "createdAt" | "updatedAt" | "version">
  ): Promise<IDocument> {
    const now = new Date();
    const [row] = await this.db
      .insert(documents)
      .values({
        id: `doc-${crypto.randomUUID().slice(0, 8)}`,
        organizationId,
        title: doc.title,
        content: doc.content,
        authorId: doc.authorId,
        authorName: doc.authorName,
        status: doc.status,
        category: doc.category,
        tags: doc.tags,
        version: 1,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    await this.activity.log(organizationId, "CREATED_DOCUMENT", "DOCUMENT", row.title, row.authorName);
    return mapDocument(row);
  }

  async update(
    organizationId: string,
    id: string,
    patch: Partial<Omit<IDocument, "id" | "createdAt" | "updatedAt" | "version">>
  ): Promise<IDocument | null> {
    const existing = await this.findById(organizationId, id);
    if (!existing) return null;
    const [row] = await this.db
      .update(documents)
      .set({
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.content !== undefined ? { content: patch.content } : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.category !== undefined ? { category: patch.category } : {}),
        ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
        version: existing.version + 1,
        updatedAt: new Date(),
      })
      .where(and(eq(documents.id, id), eq(documents.organizationId, organizationId)))
      .returning();
    if (!row) return null;
    await this.activity.log(organizationId, "UPDATED_DOCUMENT", "DOCUMENT", row.title, row.authorName);
    return mapDocument(row);
  }

  async remove(organizationId: string, id: string): Promise<boolean> {
    const [row] = await this.db
      .update(documents)
      .set({ deletedAt: new Date() })
      .where(
        and(
          eq(documents.id, id),
          eq(documents.organizationId, organizationId),
          isNull(documents.deletedAt)
        )
      )
      .returning();
    if (!row) return false;
    await this.activity.log(organizationId, "DELETED_DOCUMENT", "DOCUMENT", row.title, row.authorName);
    return true;
  }
}
