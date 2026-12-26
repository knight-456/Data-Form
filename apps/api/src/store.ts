import crypto from "node:crypto";
import { hashPassword } from "@repo/auth";
import {
  btlDb,
  createPgConnection,
  initialUsers,
  PostgresBtlRepository,
  type AuthUserWithOrg,
  type IActivityLog,
  type ICalendarEvent,
  type IDocument,
  type IProduct,
  type IPublicApiKey,
  type IStorageFile,
  type ITask,
  type TApiKeyEnv,
  type TProductStatus,
  type TUserRole,
} from "@repo/db";
import { apiConfig } from "./config.js";

export interface BtlStore {
  mode: "postgres" | "memory";
  findUserByEmail(email: string): Promise<AuthUserWithOrg | null>;
  findUserById(userId: string, organizationId?: string): Promise<AuthUserWithOrg | null>;
  createUserWithOrg(input: {
    email: string;
    passwordHash: string;
    name: string;
    organizationName?: string;
    role?: TUserRole;
  }): Promise<AuthUserWithOrg>;
  storeRefreshToken(input: {
    userId: string;
    organizationId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void>;
  findValidRefreshToken(
    tokenHash: string
  ): Promise<{ userId: string; organizationId: string; tokenHash: string; expiresAt: Date } | null>;
  revokeRefreshToken(tokenHash: string): Promise<void>;

  getDocuments(orgId: string): Promise<IDocument[]>;
  getDocumentById(orgId: string, id: string): Promise<IDocument | null>;
  createDocument(
    orgId: string,
    doc: Omit<IDocument, "id" | "createdAt" | "updatedAt" | "version">
  ): Promise<IDocument>;
  updateDocument(
    orgId: string,
    id: string,
    patch: Partial<Omit<IDocument, "id" | "createdAt" | "updatedAt" | "version">>
  ): Promise<IDocument | null>;
  deleteDocument(orgId: string, id: string): Promise<boolean>;

  getTasks(orgId: string): Promise<ITask[]>;
  getTaskById(orgId: string, id: string): Promise<ITask | null>;
  createTask(orgId: string, task: Omit<ITask, "id" | "createdAt" | "updatedAt">): Promise<ITask>;
  updateTask(
    orgId: string,
    id: string,
    patch: Partial<Omit<ITask, "id" | "createdAt">>
  ): Promise<ITask | null>;
  deleteTask(orgId: string, id: string): Promise<boolean>;

  getProducts(orgId: string): Promise<IProduct[]>;
  getProductById(orgId: string, id: string): Promise<IProduct | null>;
  createProduct(
    orgId: string,
    product: Omit<IProduct, "id" | "createdAt" | "status"> & { status?: TProductStatus }
  ): Promise<IProduct>;
  updateProduct(
    orgId: string,
    id: string,
    patch: Partial<Omit<IProduct, "id" | "createdAt">>
  ): Promise<IProduct | null>;
  deleteProduct(orgId: string, id: string): Promise<boolean>;

  getCalendarEvents(orgId: string): Promise<ICalendarEvent[]>;
  createCalendarEvent(
    orgId: string,
    event: Omit<ICalendarEvent, "id" | "createdAt">
  ): Promise<ICalendarEvent>;
  deleteCalendarEvent(orgId: string, id: string): Promise<boolean>;

  getStorageFiles(orgId: string): Promise<IStorageFile[]>;
  getStorageUsage(orgId: string): Promise<{
    usedBytes: number;
    usedGb: number;
    totalGb: number;
    percentage: number;
  }>;
  createStorageFile(
    orgId: string,
    file: Omit<IStorageFile, "id" | "updatedAt" | "url" | "starred">
  ): Promise<IStorageFile>;
  updateStorageFile(
    orgId: string,
    id: string,
    patch: Partial<Pick<IStorageFile, "name" | "category" | "starred">>
  ): Promise<IStorageFile | null>;
  deleteStorageFile(orgId: string, id: string): Promise<boolean>;

  getApiKeys(orgId: string): Promise<IPublicApiKey[]>;
  createApiKey(
    orgId: string,
    name: string,
    environment: TApiKeyEnv
  ): Promise<{ record: IPublicApiKey; plainTextKey: string }>;
  revokeApiKey(orgId: string, id: string): Promise<IPublicApiKey | null>;

  getAnalyticsSummary(orgId: string): Promise<Record<string, unknown>>;
  getActivityLogs(orgId: string): Promise<IActivityLog[]>;
}

function createMemoryFallbackStore(): BtlStore {
  const defaultPasswordHash = hashPassword(apiConfig.defaultDevSeedPassword);
  const authUsers: AuthUserWithOrg[] = initialUsers.map((u) => ({
    user: u,
    passwordHash: defaultPasswordHash,
    organizationId: "org-btl",
    organizationSlug: "btl",
    role: u.role,
  }));
  const refreshTokens = new Map<
    string,
    { userId: string; organizationId: string; tokenHash: string; expiresAt: Date; revokedAt: Date | null }
  >();

  return {
    mode: "memory",
    async findUserByEmail(email) {
      const target = email.trim().toLowerCase();
      return authUsers.find((u) => u.user.email.toLowerCase() === target) ?? null;
    },
    async findUserById(userId, orgId) {
      return (
        authUsers.find(
          (u) => u.user.id === userId && (!orgId || u.organizationId === orgId)
        ) ?? null
      );
    },
    async createUserWithOrg(input) {
      const email = input.email.trim().toLowerCase();
      const orgId = `org-${crypto.randomUUID().slice(0, 8)}`;
      const slugBase = (input.organizationName || `${input.name}-ws`)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 24);
      const record: AuthUserWithOrg = {
        user: {
          id: `usr-${crypto.randomUUID().slice(0, 8)}`,
          email,
          name: input.name.trim(),
          role: input.role || "ADMIN",
          createdAt: new Date().toISOString(),
        },
        passwordHash: input.passwordHash,
        organizationId: orgId,
        organizationSlug: `${slugBase || "ws"}-${crypto.randomUUID().slice(0, 4)}`,
        role: input.role || "ADMIN",
      };
      authUsers.push(record);
      return record;
    },
    async storeRefreshToken(input) {
      refreshTokens.set(input.tokenHash, { ...input, revokedAt: null });
    },
    async findValidRefreshToken(tokenHash) {
      const row = refreshTokens.get(tokenHash);
      if (!row || row.revokedAt) return null;
      if (row.expiresAt.getTime() <= Date.now()) return null;
      return row;
    },
    async revokeRefreshToken(tokenHash) {
      const row = refreshTokens.get(tokenHash);
      if (row) row.revokedAt = new Date();
    },

    async getDocuments() {
      return btlDb.getDocuments();
    },
    async getDocumentById(_orgId, id) {
      return btlDb.getDocumentById(id);
    },
    async createDocument(_orgId, doc) {
      return btlDb.createDocument(doc);
    },
    async updateDocument(_orgId, id, patch) {
      return btlDb.updateDocument(id, patch);
    },
    async deleteDocument(_orgId, id) {
      return btlDb.deleteDocument(id);
    },

    async getTasks() {
      return btlDb.getTasks();
    },
    async getTaskById(_orgId, id) {
      return btlDb.getTaskById(id);
    },
    async createTask(_orgId, task) {
      return btlDb.createTask(task);
    },
    async updateTask(_orgId, id, patch) {
      return btlDb.updateTask(id, patch);
    },
    async deleteTask(_orgId, id) {
      return btlDb.deleteTask(id);
    },

    async getProducts() {
      return btlDb.getProducts();
    },
    async getProductById(_orgId, id) {
      return btlDb.getProductById(id);
    },
    async createProduct(_orgId, product) {
      return btlDb.createProduct(product);
    },
    async updateProduct(_orgId, id, patch) {
      return btlDb.updateProduct(id, patch);
    },
    async deleteProduct(_orgId, id) {
      return btlDb.deleteProduct(id);
    },

    async getCalendarEvents() {
      return btlDb.getCalendarEvents();
    },
    async createCalendarEvent(_orgId, event) {
      return btlDb.createCalendarEvent(event);
    },
    async deleteCalendarEvent(_orgId, id) {
      return btlDb.deleteCalendarEvent(id);
    },

    async getStorageFiles() {
      return btlDb.getStorageFiles();
    },
    async getStorageUsage() {
      return btlDb.getStorageUsage();
    },
    async createStorageFile(_orgId, file) {
      return btlDb.createStorageFile(file);
    },
    async updateStorageFile(_orgId, id, patch) {
      return btlDb.updateStorageFile(id, patch);
    },
    async deleteStorageFile(_orgId, id) {
      return btlDb.deleteStorageFile(id);
    },

    async getApiKeys() {
      return btlDb.getApiKeys();
    },
    async createApiKey(_orgId, name, env) {
      return btlDb.createApiKey(name, env);
    },
    async revokeApiKey(_orgId, id) {
      return btlDb.revokeApiKey(id);
    },

    async getAnalyticsSummary() {
      return btlDb.getAnalyticsSummary();
    },
    async getActivityLogs() {
      return btlDb.getActivityLogs();
    },
  };
}

function createPgStore(): BtlStore {
  const { db } = createPgConnection(apiConfig.databaseUrl);
  const repo = new PostgresBtlRepository(db);
  return {
    mode: "postgres",
    findUserByEmail: (email) => repo.auth.findUserByEmail(email),
    findUserById: (id, orgId) => repo.auth.findUserById(id, orgId),
    createUserWithOrg: (input) => repo.auth.createUserWithOrg(input),
    storeRefreshToken: (input) => repo.auth.storeRefreshToken(input),
    findValidRefreshToken: (hash) => repo.auth.findValidRefreshToken(hash),
    revokeRefreshToken: (hash) => repo.auth.revokeRefreshToken(hash),

    getDocuments: (orgId) => repo.documents.list(orgId),
    getDocumentById: (orgId, id) => repo.documents.findById(orgId, id),
    createDocument: (orgId, doc) => repo.documents.create(orgId, doc),
    updateDocument: (orgId, id, patch) => repo.documents.update(orgId, id, patch),
    deleteDocument: (orgId, id) => repo.documents.remove(orgId, id),

    getTasks: (orgId) => repo.tasks.list(orgId),
    getTaskById: (orgId, id) => repo.tasks.findById(orgId, id),
    createTask: (orgId, task) => repo.tasks.create(orgId, task),
    updateTask: (orgId, id, patch) => repo.tasks.update(orgId, id, patch),
    deleteTask: (orgId, id) => repo.tasks.remove(orgId, id),

    getProducts: (orgId) => repo.products.list(orgId),
    getProductById: (orgId, id) => repo.products.findById(orgId, id),
    createProduct: (orgId, product) => repo.products.create(orgId, product),
    updateProduct: (orgId, id, patch) => repo.products.update(orgId, id, patch),
    deleteProduct: (orgId, id) => repo.products.remove(orgId, id),

    getCalendarEvents: (orgId) => repo.calendar.list(orgId),
    createCalendarEvent: (orgId, event) => repo.calendar.create(orgId, event),
    deleteCalendarEvent: (orgId, id) => repo.calendar.remove(orgId, id),

    getStorageFiles: (orgId) => repo.storage.list(orgId),
    getStorageUsage: (orgId) => repo.storage.getUsage(orgId),
    createStorageFile: (orgId, file) => repo.storage.create(orgId, file),
    updateStorageFile: (orgId, id, patch) => repo.storage.update(orgId, id, patch),
    deleteStorageFile: (orgId, id) => repo.storage.remove(orgId, id),

    getApiKeys: (orgId) => repo.developers.list(orgId),
    createApiKey: (orgId, name, env) => repo.developers.create(orgId, name, env),
    revokeApiKey: (orgId, id) => repo.developers.revoke(orgId, id),

    getAnalyticsSummary: (orgId) => repo.getAnalyticsSummary(orgId),
    getActivityLogs: (orgId) => repo.activity.list(orgId),
  };
}

let activeStore: BtlStore;
if (apiConfig.databaseUrl) {
  activeStore = createPgStore();
} else if (apiConfig.isProduction) {
  throw new Error("DATABASE_URL is required in production");
} else {
  console.warn(
    "[btl-api] DATABASE_URL not set — running in local dev memory store. Set DATABASE_URL and run `docker compose up -d postgres` to use PostgreSQL."
  );
  activeStore = createMemoryFallbackStore();
}

export const store: BtlStore = activeStore;
