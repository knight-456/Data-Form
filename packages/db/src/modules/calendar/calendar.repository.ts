import crypto from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import type { ICalendarEvent, TCalendarCategory } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import type { ActivityRepository } from "../activity/activity.repository.js";
import { calendarEvents } from "./calendar.table.js";

function mapCalendarEvent(row: typeof calendarEvents.$inferSelect): ICalendarEvent {
  return {
    id: row.id,
    title: row.title,
    category: row.category as TCalendarCategory,
    date: row.date,
    time: row.time,
    author: row.author,
    createdAt: row.createdAt.toISOString(),
  };
}

export class CalendarRepository {
  constructor(
    private readonly db: PgDatabase,
    private readonly activity: ActivityRepository
  ) {}

  async list(organizationId: string): Promise<ICalendarEvent[]> {
    const rows = await this.db
      .select()
      .from(calendarEvents)
      .where(eq(calendarEvents.organizationId, organizationId))
      .orderBy(desc(calendarEvents.createdAt));
    return rows.map(mapCalendarEvent);
  }

  async create(
    organizationId: string,
    event: Omit<ICalendarEvent, "id" | "createdAt">
  ): Promise<ICalendarEvent> {
    const [row] = await this.db
      .insert(calendarEvents)
      .values({
        id: `evt-${crypto.randomUUID().slice(0, 8)}`,
        organizationId,
        title: event.title,
        category: event.category,
        date: event.date,
        time: event.time,
        author: event.author,
      })
      .returning();
    await this.activity.log(organizationId, "CREATED_EVENT", "CALENDAR", row.title, row.author);
    return mapCalendarEvent(row);
  }

  async remove(organizationId: string, id: string): Promise<boolean> {
    const [row] = await this.db
      .delete(calendarEvents)
      .where(and(eq(calendarEvents.id, id), eq(calendarEvents.organizationId, organizationId)))
      .returning();
    if (!row) return false;
    await this.activity.log(organizationId, "DELETED_EVENT", "CALENDAR", row.title, row.author);
    return true;
  }
}
