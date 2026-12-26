import crypto from "node:crypto";
import {
  IDocument,
  IProduct,
  ITask,
  IActivityLog,
  IUser,
  ICalendarEvent,
  IStorageFile,
  IApiKeyRecord,
  IPublicApiKey,
  TProductStatus,
} from "./schema.js";
import {
  initialDocuments,
  initialProducts,
  initialTasks,
  initialActivityLogs,
  initialUsers,
  initialCalendarEvents,
  initialStorageFiles,
  initialApiKeys,
} from "./seed.js";

function computeProductStatus(stock: number, explicit?: TProductStatus): TProductStatus {
  if (explicit) return explicit;
  if (stock <= 0) return "OUT_OF_STOCK";
  if (stock <= 15) return "LOW_STOCK";
  return "IN_STOCK";
}

function hashApiKey(rawKey: string): string {
  return crypto.createHash("sha256").update(rawKey).digest("hex");
}

function toPublicApiKey(record: IApiKeyRecord): IPublicApiKey {
  const { keyHash: _hash, ...pub } = record;
  return pub;
}

class BtlDatabaseService {
  private documents: IDocument[] = [...initialDocuments];
  private products: IProduct[] = [...initialProducts];
  private tasks: ITask[] = [...initialTasks];
  private calendarEvents: ICalendarEvent[] = [...initialCalendarEvents];
  private storageFiles: IStorageFile[] = [...initialStorageFiles];
  private apiKeys: IApiKeyRecord[] = [...initialApiKeys];
  private logs: IActivityLog[] = [...initialActivityLogs];
  private users: IUser[] = [...initialUsers];

  // ── Users ──
  getUsers() {
    return this.users;
  }

  // ── Documents (BTL Docs) CRUD ──
  getDocuments() {
    return this.documents;
  }

  getDocumentById(id: string) {
    return this.documents.find((d) => d.id === id) ?? null;
  }

  createDocument(doc: Omit<IDocument, "id" | "createdAt" | "updatedAt" | "version">) {
    const now = new Date().toISOString();
    const newDoc: IDocument = {
      ...doc,
      id: `doc-${crypto.randomUUID().slice(0, 8)}`,
      version: 1,
      createdAt: now,
      updatedAt: now,
    };
    this.documents.unshift(newDoc);
    this.logActivity("CREATED_DOCUMENT", "DOCUMENT", newDoc.title, newDoc.authorName);
    return newDoc;
  }

  updateDocument(
    id: string,
    patch: Partial<Omit<IDocument, "id" | "createdAt" | "updatedAt" | "version">>
  ) {
    const idx = this.documents.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const current = this.documents[idx];
    const updated: IDocument = {
      ...current,
      ...patch,
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
    };
    this.documents[idx] = updated;
    this.logActivity("UPDATED_DOCUMENT", "DOCUMENT", updated.title, updated.authorName);
    return updated;
  }

  deleteDocument(id: string) {
    const idx = this.documents.findIndex((d) => d.id === id);
    if (idx === -1) return false;
    const [removed] = this.documents.splice(idx, 1);
    this.logActivity("DELETED_DOCUMENT", "DOCUMENT", removed.title, removed.authorName);
    return true;
  }

  // ── Products (BTL Products) CRUD ──
  getProducts() {
    return this.products;
  }

  getProductById(id: string) {
    return this.products.find((p) => p.id === id) ?? null;
  }

  createProduct(product: Omit<IProduct, "id" | "createdAt" | "status"> & { status?: TProductStatus }) {
    const newProduct: IProduct = {
      ...product,
      status: computeProductStatus(product.stock, product.status),
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    this.products.unshift(newProduct);
    this.logActivity("CREATED_PRODUCT", "PRODUCT", newProduct.name, "System Admin");
    return newProduct;
  }

  updateProduct(id: string, patch: Partial<Omit<IProduct, "id" | "createdAt">>) {
    const idx = this.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const current = this.products[idx];
    const nextStock = patch.stock ?? current.stock;
    const updated: IProduct = {
      ...current,
      ...patch,
      status: computeProductStatus(nextStock, patch.status),
    };
    this.products[idx] = updated;
    this.logActivity("UPDATED_PRODUCT", "PRODUCT", updated.name, "System Admin");
    return updated;
  }

  deleteProduct(id: string) {
    const idx = this.products.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    const [removed] = this.products.splice(idx, 1);
    this.logActivity("DELETED_PRODUCT", "PRODUCT", removed.name, "System Admin");
    return true;
  }

  // ── Tasks (BTL Tasks) CRUD ──
  getTasks() {
    return this.tasks;
  }

  getTaskById(id: string) {
    return this.tasks.find((t) => t.id === id) ?? null;
  }

  createTask(task: Omit<ITask, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const newTask: ITask = {
      ...task,
      id: `task-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.unshift(newTask);
    this.logActivity("CREATED_TASK", "TASK", newTask.title, newTask.assigneeName);
    return newTask;
  }

  updateTask(id: string, patch: Partial<Omit<ITask, "id" | "createdAt">>) {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const updated: ITask = {
      ...this.tasks[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.tasks[idx] = updated;
    this.logActivity("UPDATED_TASK", "TASK", updated.title, updated.assigneeName);
    return updated;
  }

  deleteTask(id: string) {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    const [removed] = this.tasks.splice(idx, 1);
    this.logActivity("DELETED_TASK", "TASK", removed.title, removed.assigneeName);
    return true;
  }

  // ── Calendar Events CRUD ──
  getCalendarEvents() {
    return this.calendarEvents;
  }

  createCalendarEvent(event: Omit<ICalendarEvent, "id" | "createdAt">) {
    const newEvent: ICalendarEvent = {
      ...event,
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    this.calendarEvents.unshift(newEvent);
    this.logActivity("CREATED_EVENT", "CALENDAR", newEvent.title, newEvent.author);
    return newEvent;
  }

  deleteCalendarEvent(id: string) {
    const idx = this.calendarEvents.findIndex((e) => e.id === id);
    if (idx === -1) return false;
    const [removed] = this.calendarEvents.splice(idx, 1);
    this.logActivity("DELETED_EVENT", "CALENDAR", removed.title, removed.author);
    return true;
  }

  // ── Storage Files (BTL Drive) CRUD ──
  getStorageFiles() {
    return this.storageFiles;
  }

  getStorageUsage() {
    const usedBytes = this.storageFiles.reduce((sum, f) => sum + (f.sizeBytes || 0), 0);
    const totalGb = 100;
    const usedGb = Number((usedBytes / (1024 * 1024 * 1024)).toFixed(4));
    return {
      usedBytes,
      usedGb,
      totalGb,
      percentage: Number(((usedGb / totalGb) * 100).toFixed(2)),
    };
  }

  createStorageFile(file: Omit<IStorageFile, "id" | "updatedAt" | "url" | "starred">) {
    const newFile: IStorageFile = {
      ...file,
      id: `file-${crypto.randomUUID().slice(0, 8)}`,
      updatedAt: new Date().toISOString().split("T")[0],
      url: `https://beyondthelimits.dev/files/${encodeURIComponent(file.name)}`,
      starred: false,
    };
    this.storageFiles.unshift(newFile);
    this.logActivity("UPLOADED_FILE", "FILE", newFile.name, newFile.owner);
    return newFile;
  }

  updateStorageFile(
    id: string,
    patch: Partial<Pick<IStorageFile, "name" | "category" | "starred">>
  ) {
    const idx = this.storageFiles.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    const updated: IStorageFile = {
      ...this.storageFiles[idx],
      ...patch,
      updatedAt: new Date().toISOString().split("T")[0],
    };
    this.storageFiles[idx] = updated;
    return updated;
  }

  deleteStorageFile(id: string) {
    const idx = this.storageFiles.findIndex((f) => f.id === id);
    if (idx === -1) return false;
    const [removed] = this.storageFiles.splice(idx, 1);
    this.logActivity("DELETED_FILE", "FILE", removed.name, removed.owner);
    return true;
  }

  // ── Developer API Keys (CSPRNG + SHA-256 hashed at rest) ──
  getApiKeys(): IPublicApiKey[] {
    return this.apiKeys.map(toPublicApiKey);
  }

  createApiKey(name: string, environment: "LIVE" | "TEST"): {
    record: IPublicApiKey;
    plainTextKey: string;
  } {
    const secret = crypto.randomBytes(24).toString("base64url");
    const envPrefix = environment === "LIVE" ? "btl_live_sk_" : "btl_test_sk_";
    const plainTextKey = `${envPrefix}${secret}`;
    const record: IApiKeyRecord = {
      id: `key-${crypto.randomUUID().slice(0, 8)}`,
      name,
      prefix: `${envPrefix}${secret.slice(0, 6)}…`,
      keyHash: hashApiKey(plainTextKey),
      environment,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
      revokedAt: null,
    };
    this.apiKeys.unshift(record);
    this.logActivity("CREATED_API_KEY", "API_KEY", record.name, "System Admin");
    return { record: toPublicApiKey(record), plainTextKey };
  }

  revokeApiKey(id: string) {
    const idx = this.apiKeys.findIndex((k) => k.id === id);
    if (idx === -1) return null;
    if (!this.apiKeys[idx].revokedAt) {
      this.apiKeys[idx] = {
        ...this.apiKeys[idx],
        revokedAt: new Date().toISOString(),
      };
      this.logActivity("REVOKED_API_KEY", "API_KEY", this.apiKeys[idx].name, "System Admin");
    }
    return toPublicApiKey(this.apiKeys[idx]);
  }

  // ── Live Analytics (derived from actual records) ──
  getAnalyticsSummary() {
    const catalogValue = this.products.reduce((sum, p) => sum + p.price * p.stock, 0);
    const lowStockCount = this.products.filter((p) => p.status !== "IN_STOCK").length;
    const tasksByStatus = {
      TODO: this.tasks.filter((t) => t.status === "TODO").length,
      IN_PROGRESS: this.tasks.filter((t) => t.status === "IN_PROGRESS").length,
      IN_REVIEW: this.tasks.filter((t) => t.status === "IN_REVIEW").length,
      COMPLETED: this.tasks.filter((t) => t.status === "COMPLETED").length,
    };
    return {
      usersCount: this.users.length,
      documentsCount: this.documents.length,
      productsCount: this.products.length,
      lowStockCount,
      catalogValue,
      tasksCount: this.tasks.length,
      tasksByStatus,
      calendarEventsCount: this.calendarEvents.length,
      storage: this.getStorageUsage(),
      activeApiKeysCount: this.apiKeys.filter((k) => !k.revokedAt).length,
    };
  }

  // ── Activity Logs & Audit Trail ──
  getActivityLogs() {
    return this.logs;
  }

  private logActivity(
    action: string,
    entity: IActivityLog["entity"],
    entityName: string,
    userName: string
  ) {
    this.logs.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      action,
      entity,
      entityName,
      userName,
      timestamp: new Date().toISOString(),
    });
    if (this.logs.length > 200) {
      this.logs = this.logs.slice(0, 200);
    }
  }
}

export const btlDb = new BtlDatabaseService();
