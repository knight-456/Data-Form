import { sql } from "drizzle-orm";
import type { PgDatabase } from "./connection.js";
import { ActivityRepository } from "../modules/activity/activity.repository.js";
import { AuthRepository, type AuthUserWithOrg } from "../modules/auth/auth.repository.js";
import { TeamRepository } from "../modules/team/team.repository.js";
import { BillingRepository } from "../modules/billing/billing.repository.js";
import { AdminRepository } from "../modules/admin/admin.repository.js";
import { CalendarRepository } from "../modules/calendar/calendar.repository.js";
import { DevelopersRepository } from "../modules/developers/developers.repository.js";
import { DocumentsRepository } from "../modules/documents/documents.repository.js";
import { ProductsRepository } from "../modules/products/products.repository.js";
import { StorageRepository } from "../modules/storage/storage.repository.js";
import { TasksRepository } from "../modules/tasks/tasks.repository.js";

export type { AuthUserWithOrg };

/**
 * Composes independent domain repositories into a single facade.
 * Each module owns its own table definition and repository class
 * under packages/db/src/modules/<domain>/.
 */
export class PostgresBtlRepository {
  readonly activity: ActivityRepository;
  readonly auth: AuthRepository;
  readonly team: TeamRepository;
  readonly billing: BillingRepository;
  readonly admin: AdminRepository;
  readonly documents: DocumentsRepository;
  readonly tasks: TasksRepository;
  readonly products: ProductsRepository;
  readonly calendar: CalendarRepository;
  readonly storage: StorageRepository;
  readonly developers: DevelopersRepository;

  constructor(private readonly db: PgDatabase) {
    this.activity = new ActivityRepository(db);
    this.auth = new AuthRepository(db);
    this.team = new TeamRepository(db, this.activity);
    this.billing = new BillingRepository(db);
    this.admin = new AdminRepository(db);
    this.documents = new DocumentsRepository(db, this.activity);
    this.tasks = new TasksRepository(db, this.activity);
    this.products = new ProductsRepository(db, this.activity);
    this.calendar = new CalendarRepository(db, this.activity);
    this.storage = new StorageRepository(db, this.activity);
    this.developers = new DevelopersRepository(db, this.activity);
  }

  async ping(): Promise<boolean> {
    await this.db.execute(sql`SELECT 1`);
    return true;
  }

  async getAnalyticsSummary(organizationId: string) {
    const [orgUsers, docs, prods, taskList, events, usage, keys] = await Promise.all([
      this.auth.getOrgUsers(organizationId),
      this.documents.list(organizationId),
      this.products.list(organizationId),
      this.tasks.list(organizationId),
      this.calendar.list(organizationId),
      this.storage.getUsage(organizationId),
      this.developers.list(organizationId),
    ]);

    return {
      usersCount: orgUsers.length,
      documentsCount: docs.length,
      productsCount: prods.length,
      lowStockCount: prods.filter((p) => p.status !== "IN_STOCK").length,
      catalogValue: prods.reduce((sum, p) => sum + p.price * p.stock, 0),
      tasksCount: taskList.length,
      tasksByStatus: {
        TODO: taskList.filter((tk) => tk.status === "TODO").length,
        IN_PROGRESS: taskList.filter((tk) => tk.status === "IN_PROGRESS").length,
        IN_REVIEW: taskList.filter((tk) => tk.status === "IN_REVIEW").length,
        COMPLETED: taskList.filter((tk) => tk.status === "COMPLETED").length,
      },
      calendarEventsCount: events.length,
      storage: usage,
      activeApiKeysCount: keys.filter((k) => !k.revokedAt).length,
    };
  }
}
