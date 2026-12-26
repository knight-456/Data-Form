import crypto from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { ITask, TTaskPriority, TTaskStatus } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import type { ActivityRepository } from "../activity/activity.repository.js";
import { tasks } from "./tasks.table.js";

function mapTask(row: typeof tasks.$inferSelect): ITask {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status as TTaskStatus,
    priority: row.priority as TTaskPriority,
    assigneeName: row.assigneeName,
    dueDate: row.dueDate,
    tags: row.tags ?? [],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class TasksRepository {
  constructor(
    private readonly db: PgDatabase,
    private readonly activity: ActivityRepository
  ) {}

  async list(organizationId: string): Promise<ITask[]> {
    const rows = await this.db
      .select()
      .from(tasks)
      .where(and(eq(tasks.organizationId, organizationId), isNull(tasks.deletedAt)))
      .orderBy(desc(tasks.createdAt));
    return rows.map(mapTask);
  }

  async findById(organizationId: string, id: string): Promise<ITask | null> {
    const [row] = await this.db
      .select()
      .from(tasks)
      .where(
        and(eq(tasks.id, id), eq(tasks.organizationId, organizationId), isNull(tasks.deletedAt))
      )
      .limit(1);
    return row ? mapTask(row) : null;
  }

  async create(
    organizationId: string,
    task: Omit<ITask, "id" | "createdAt" | "updatedAt">
  ): Promise<ITask> {
    const now = new Date();
    const [row] = await this.db
      .insert(tasks)
      .values({
        id: `task-${crypto.randomUUID().slice(0, 8)}`,
        organizationId,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        assigneeName: task.assigneeName,
        dueDate: task.dueDate,
        tags: task.tags,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    await this.activity.log(organizationId, "CREATED_TASK", "TASK", row.title, row.assigneeName);
    return mapTask(row);
  }

  async update(
    organizationId: string,
    id: string,
    patch: Partial<Omit<ITask, "id" | "createdAt">>
  ): Promise<ITask | null> {
    const [row] = await this.db
      .update(tasks)
      .set({
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.description !== undefined ? { description: patch.description } : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
        ...(patch.assigneeName !== undefined ? { assigneeName: patch.assigneeName } : {}),
        ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate } : {}),
        ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
        updatedAt: new Date(),
      })
      .where(
        and(eq(tasks.id, id), eq(tasks.organizationId, organizationId), isNull(tasks.deletedAt))
      )
      .returning();
    if (!row) return null;
    await this.activity.log(organizationId, "UPDATED_TASK", "TASK", row.title, row.assigneeName);
    return mapTask(row);
  }

  async remove(organizationId: string, id: string): Promise<boolean> {
    const [row] = await this.db
      .update(tasks)
      .set({ deletedAt: new Date() })
      .where(
        and(eq(tasks.id, id), eq(tasks.organizationId, organizationId), isNull(tasks.deletedAt))
      )
      .returning();
    if (!row) return false;
    await this.activity.log(organizationId, "DELETED_TASK", "TASK", row.title, row.assigneeName);
    return true;
  }
}
