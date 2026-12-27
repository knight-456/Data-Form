import crypto from "node:crypto";
import { hashPassword } from "@repo/auth";
import {
  createPgConnection,
  initialActivityLogs,
  initialCalendarEvents,
  initialDocuments,
  initialProducts,
  initialStorageFiles,
  initialTasks,
  initialUsers,
  PostgresBtlRepository,
  type AuthUserWithOrg,
  type IActivityLog,
  type IAdminOrgSummary,
  type ICalendarEvent,
  type IDocument,
  type IGlobalAdminOverview,
  type IInvitation,
  type IProduct,
  type IPublicApiKey,
  type IStorageFile,
  type ISubscription,
  type ITask,
  type TApiKeyEnv,
  type TAuthTokenType,
  type TOrgPlan,
  type TProductStatus,
  type TUserRole,
} from "@repo/db";
import { apiConfig } from "./config.js";

export interface BtlStore {
  mode: "postgres" | "memory";
  checkReady(): Promise<boolean>;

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
  revokeAllUserRefreshTokens(userId: string): Promise<void>;
  createAuthToken(input: {
    userId: string;
    type: TAuthTokenType;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void>;
  consumeAuthToken(tokenHash: string, type: TAuthTokenType): Promise<string | null>;
  markEmailVerified(userId: string): Promise<void>;
  updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
  deleteUser(userId: string): Promise<boolean>;

  getSubscription(orgId: string): Promise<ISubscription | null>;
  upsertSubscription(input: {
    organizationId: string;
    plan: TOrgPlan;
    status: ISubscription["status"];
    razorpayCustomerId?: string | null;
    razorpaySubscriptionId?: string | null;
    currentPeriodEnd?: Date | null;
  }): Promise<ISubscription>;

  listTeamMembers(orgId: string): Promise<Array<AuthUserWithOrg["user"]>>;
  listInvitations(orgId: string): Promise<IInvitation[]>;
  createInvitation(input: {
    organizationId: string;
    email: string;
    role: TUserRole;
    tokenHash: string;
    invitedBy: string;
    expiresAt: Date;
  }): Promise<IInvitation>;
  findValidInvitation(
    tokenHash: string
  ): Promise<{ invitation: IInvitation; organizationSlug: string } | null>;
  acceptInvitation(input: {
    invitationId: string;
    organizationId: string;
    email: string;
    role: TUserRole;
    name: string;
    passwordHash: string;
  }): Promise<string>;
  revokeInvitation(orgId: string, id: string): Promise<boolean>;
  updateMemberRole(
    orgId: string,
    userId: string,
    role: TUserRole,
    actorName: string
  ): Promise<{ ok: boolean; error?: string }>;
  removeMember(orgId: string, userId: string, actorName: string): Promise<{ ok: boolean; error?: string }>;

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
  getStorageFileById(orgId: string, id: string): Promise<IStorageFile | null>;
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

  recordAiUsage(input: {
    organizationId: string;
    userId: string;
    model: string;
    source: string;
    estimatedTokens: number;
  }): Promise<void>;
  listAllOrganizations(): Promise<IAdminOrgSummary[]>;
  getGlobalAdminOverview(): Promise<IGlobalAdminOverview>;
  setOrganizationSuspended(orgId: string, suspended: boolean): Promise<IAdminOrgSummary | null>;
  isOrganizationSuspended(orgId: string): Promise<boolean>;
}

function computeProductStatus(stock: number, explicit?: TProductStatus): TProductStatus {
  if (explicit) return explicit;
  if (stock <= 0) return "OUT_OF_STOCK";
  if (stock <= 15) return "LOW_STOCK";
  return "IN_STOCK";
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

/**
 * Multi-tenant in-memory fallback store used ONLY in local dev when DATABASE_URL is unset.
 * Strictly scopes every record by organizationId to mirror PostgresBtlRepository.
 */
function createMemoryFallbackStore(): BtlStore {
  const defaultPasswordHash = hashPassword(apiConfig.defaultDevSeedPassword);
  const DEFAULT_ORG = "org-btl";

  const authUsers: AuthUserWithOrg[] = initialUsers.map((u) => ({
    user: u,
    passwordHash: defaultPasswordHash,
    organizationId: DEFAULT_ORG,
    organizationSlug: "btl",
    role: u.role,
  }));
  const refreshTokens = new Map<
    string,
    { userId: string; organizationId: string; tokenHash: string; expiresAt: Date; revokedAt: Date | null }
  >();
  const authTokens = new Map<
    string,
    { userId: string; type: TAuthTokenType; tokenHash: string; expiresAt: Date; usedAt: Date | null }
  >();
  const invitations: Array<IInvitation & { tokenHash: string; organizationSlug: string }> = [];
  const subscriptions = new Map<string, ISubscription>();
  const suspendedOrgs = new Map<string, string>();
  const aiUsage: Array<{ orgId: string; estimatedTokens: number }> = [];
  const PLAN_MRR: Record<TOrgPlan, number> = { FREE: 0, PRO: 999, ENTERPRISE: 4999 };

  const docs = initialDocuments.map((d) => ({ ...d, orgId: DEFAULT_ORG }));
  const tasks = initialTasks.map((t) => ({ ...t, orgId: DEFAULT_ORG }));
  const products = initialProducts.map((p) => ({ ...p, orgId: DEFAULT_ORG }));
  const events = initialCalendarEvents.map((e) => ({ ...e, orgId: DEFAULT_ORG }));
  const files = initialStorageFiles.map((f) => ({ ...f, orgId: DEFAULT_ORG }));
  const apiKeys: Array<IPublicApiKey & { orgId: string; keyHash: string }> = [];
  const logs: Array<IActivityLog & { orgId: string }> = initialActivityLogs.map((l) => ({
    ...l,
    orgId: DEFAULT_ORG,
  }));

  const stripOrg = <T extends { orgId: string }>(item: T): Omit<T, "orgId"> => {
    const { orgId: _orgId, ...rest } = item;
    return rest;
  };

  const logActivity = (
    orgId: string,
    action: string,
    entity: IActivityLog["entity"],
    entityName: string,
    userName: string
  ) => {
    logs.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      orgId,
      action,
      entity,
      entityName,
      userName,
      timestamp: new Date().toISOString(),
    });
    if (logs.length > 500) logs.length = 500;
  };

  return {
    mode: "memory",
    async checkReady() {
      return true;
    },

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
      if (!row || row.revokedAt || row.expiresAt.getTime() <= Date.now()) return null;
      return row;
    },
    async revokeRefreshToken(tokenHash) {
      const row = refreshTokens.get(tokenHash);
      if (row) row.revokedAt = new Date();
    },
    async revokeAllUserRefreshTokens(userId) {
      for (const row of refreshTokens.values()) {
        if (row.userId === userId && !row.revokedAt) row.revokedAt = new Date();
      }
    },
    async createAuthToken(input) {
      authTokens.set(input.tokenHash, { ...input, usedAt: null });
    },
    async consumeAuthToken(tokenHash, type) {
      const row = authTokens.get(tokenHash);
      if (!row || row.type !== type || row.usedAt || row.expiresAt.getTime() <= Date.now()) {
        return null;
      }
      row.usedAt = new Date();
      return row.userId;
    },
    async markEmailVerified(userId) {
      const now = new Date().toISOString();
      for (const record of authUsers) {
        if (record.user.id === userId) {
          record.user = { ...record.user, emailVerifiedAt: now };
        }
      }
    },
    async updatePasswordHash(userId, passwordHash) {
      for (const record of authUsers) {
        if (record.user.id === userId) {
          record.passwordHash = passwordHash;
        }
      }
    },
    async deleteUser(userId) {
      const idx = authUsers.findIndex((u) => u.user.id === userId);
      if (idx === -1) return false;
      authUsers.splice(idx, 1);
      return true;
    },

    async getSubscription(orgId) {
      return subscriptions.get(orgId) ?? null;
    },
    async upsertSubscription(input) {
      const sub: ISubscription = {
        id: subscriptions.get(input.organizationId)?.id ?? `sub-${crypto.randomUUID().slice(0, 8)}`,
        organizationId: input.organizationId,
        provider: "razorpay",
        plan: input.plan,
        status: input.status,
        razorpayCustomerId: input.razorpayCustomerId ?? null,
        razorpaySubscriptionId: input.razorpaySubscriptionId ?? null,
        currentPeriodEnd: input.currentPeriodEnd ? input.currentPeriodEnd.toISOString() : null,
        updatedAt: new Date().toISOString(),
      };
      subscriptions.set(input.organizationId, sub);
      return sub;
    },

    async listTeamMembers(orgId) {
      return authUsers.filter((u) => u.organizationId === orgId).map((u) => u.user);
    },
    async listInvitations(orgId) {
      return invitations
        .filter((i) => i.organizationId === orgId)
        .map(({ tokenHash: _t, organizationSlug: _s, ...pub }) => pub);
    },
    async createInvitation(input) {
      const orgSlug =
        authUsers.find((u) => u.organizationId === input.organizationId)?.organizationSlug || "btl";
      const record = {
        id: `inv-${crypto.randomUUID().slice(0, 8)}`,
        organizationId: input.organizationId,
        organizationSlug: orgSlug,
        email: input.email.trim().toLowerCase(),
        role: input.role,
        tokenHash: input.tokenHash,
        invitedBy: input.invitedBy,
        expiresAt: input.expiresAt.toISOString(),
        acceptedAt: null,
        createdAt: new Date().toISOString(),
      };
      invitations.unshift(record);
      logActivity(input.organizationId, "INVITED_MEMBER", "TEAM", record.email, input.invitedBy);
      const { tokenHash: _t, organizationSlug: _s, ...pub } = record;
      return pub;
    },
    async findValidInvitation(tokenHash) {
      const found = invitations.find((i) => i.tokenHash === tokenHash && !i.acceptedAt);
      if (!found || new Date(found.expiresAt).getTime() <= Date.now()) return null;
      const { tokenHash: _t, organizationSlug, ...pub } = found;
      return { invitation: pub, organizationSlug };
    },
    async acceptInvitation(input) {
      const email = input.email.trim().toLowerCase();
      const orgSlug =
        invitations.find((i) => i.id === input.invitationId)?.organizationSlug || "btl";
      const existing = authUsers.find(
        (u) => u.user.email.toLowerCase() === email && u.organizationId === input.organizationId
      );
      let userId: string;
      if (existing) {
        userId = existing.user.id;
      } else {
        userId = `usr-${crypto.randomUUID().slice(0, 8)}`;
        authUsers.push({
          user: {
            id: userId,
            email,
            name: input.name.trim(),
            role: input.role,
            emailVerifiedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
          },
          passwordHash: input.passwordHash,
          organizationId: input.organizationId,
          organizationSlug: orgSlug,
          role: input.role,
        });
      }
      const inv = invitations.find((i) => i.id === input.invitationId);
      if (inv) inv.acceptedAt = new Date().toISOString();
      return userId;
    },
    async revokeInvitation(orgId, id) {
      const idx = invitations.findIndex((i) => i.organizationId === orgId && i.id === id);
      if (idx === -1) return false;
      invitations.splice(idx, 1);
      return true;
    },
    async updateMemberRole(orgId, userId, role, actorName) {
      const found = authUsers.find((u) => u.organizationId === orgId && u.user.id === userId);
      if (!found) return { ok: false, error: "Member not found" };
      if (role !== "ADMIN" && found.role === "ADMIN") {
        const admins = authUsers.filter((u) => u.organizationId === orgId && u.role === "ADMIN");
        if (admins.length <= 1) {
          return { ok: false, error: "Cannot demote the last admin in the organization" };
        }
      }
      found.role = role;
      found.user = { ...found.user, role };
      logActivity(orgId, "UPDATED_MEMBER_ROLE", "TEAM", `${userId} -> ${role}`, actorName);
      return { ok: true };
    },
    async removeMember(orgId, userId, actorName) {
      const admins = authUsers.filter((u) => u.organizationId === orgId && u.role === "ADMIN");
      const targetIdx = authUsers.findIndex(
        (u) => u.organizationId === orgId && u.user.id === userId
      );
      if (targetIdx === -1) return { ok: false, error: "Member not found" };
      if (authUsers[targetIdx].role === "ADMIN" && admins.length <= 1) {
        return { ok: false, error: "Cannot remove the last admin from the organization" };
      }
      authUsers.splice(targetIdx, 1);
      logActivity(orgId, "REMOVED_MEMBER", "TEAM", userId, actorName);
      return { ok: true };
    },

    async getDocuments(orgId) {
      return docs.filter((d) => d.orgId === orgId).map(stripOrg);
    },
    async getDocumentById(orgId, id) {
      const found = docs.find((d) => d.orgId === orgId && d.id === id);
      return found ? stripOrg(found) : null;
    },
    async createDocument(orgId, doc) {
      const now = new Date().toISOString();
      const created = {
        ...doc,
        orgId,
        id: `doc-${crypto.randomUUID().slice(0, 8)}`,
        version: 1,
        createdAt: now,
        updatedAt: now,
      };
      docs.unshift(created);
      logActivity(orgId, "CREATED_DOCUMENT", "DOCUMENT", created.title, created.authorName);
      return stripOrg(created);
    },
    async updateDocument(orgId, id, patch) {
      const idx = docs.findIndex((d) => d.orgId === orgId && d.id === id);
      if (idx === -1) return null;
      docs[idx] = {
        ...docs[idx],
        ...patch,
        version: docs[idx].version + 1,
        updatedAt: new Date().toISOString(),
      };
      logActivity(orgId, "UPDATED_DOCUMENT", "DOCUMENT", docs[idx].title, docs[idx].authorName);
      return stripOrg(docs[idx]);
    },
    async deleteDocument(orgId, id) {
      const idx = docs.findIndex((d) => d.orgId === orgId && d.id === id);
      if (idx === -1) return false;
      const [removed] = docs.splice(idx, 1);
      logActivity(orgId, "DELETED_DOCUMENT", "DOCUMENT", removed.title, removed.authorName);
      return true;
    },

    async getTasks(orgId) {
      return tasks.filter((t) => t.orgId === orgId).map(stripOrg);
    },
    async getTaskById(orgId, id) {
      const found = tasks.find((t) => t.orgId === orgId && t.id === id);
      return found ? stripOrg(found) : null;
    },
    async createTask(orgId, task) {
      const now = new Date().toISOString();
      const created = {
        ...task,
        orgId,
        id: `task-${crypto.randomUUID().slice(0, 8)}`,
        createdAt: now,
        updatedAt: now,
      };
      tasks.unshift(created);
      logActivity(orgId, "CREATED_TASK", "TASK", created.title, created.assigneeName);
      return stripOrg(created);
    },
    async updateTask(orgId, id, patch) {
      const idx = tasks.findIndex((t) => t.orgId === orgId && t.id === id);
      if (idx === -1) return null;
      tasks[idx] = { ...tasks[idx], ...patch, updatedAt: new Date().toISOString() };
      logActivity(orgId, "UPDATED_TASK", "TASK", tasks[idx].title, tasks[idx].assigneeName);
      return stripOrg(tasks[idx]);
    },
    async deleteTask(orgId, id) {
      const idx = tasks.findIndex((t) => t.orgId === orgId && t.id === id);
      if (idx === -1) return false;
      const [removed] = tasks.splice(idx, 1);
      logActivity(orgId, "DELETED_TASK", "TASK", removed.title, removed.assigneeName);
      return true;
    },

    async getProducts(orgId) {
      return products.filter((p) => p.orgId === orgId).map(stripOrg);
    },
    async getProductById(orgId, id) {
      const found = products.find((p) => p.orgId === orgId && p.id === id);
      return found ? stripOrg(found) : null;
    },
    async createProduct(orgId, product) {
      const created = {
        ...product,
        orgId,
        status: computeProductStatus(product.stock, product.status),
        id: `prod-${crypto.randomUUID().slice(0, 8)}`,
        createdAt: new Date().toISOString(),
      };
      products.unshift(created);
      logActivity(orgId, "CREATED_PRODUCT", "PRODUCT", created.name, "System Admin");
      return stripOrg(created);
    },
    async updateProduct(orgId, id, patch) {
      const idx = products.findIndex((p) => p.orgId === orgId && p.id === id);
      if (idx === -1) return null;
      const nextStock = patch.stock ?? products[idx].stock;
      products[idx] = {
        ...products[idx],
        ...patch,
        status: computeProductStatus(nextStock, patch.status),
      };
      logActivity(orgId, "UPDATED_PRODUCT", "PRODUCT", products[idx].name, "System Admin");
      return stripOrg(products[idx]);
    },
    async deleteProduct(orgId, id) {
      const idx = products.findIndex((p) => p.orgId === orgId && p.id === id);
      if (idx === -1) return false;
      const [removed] = products.splice(idx, 1);
      logActivity(orgId, "DELETED_PRODUCT", "PRODUCT", removed.name, "System Admin");
      return true;
    },

    async getCalendarEvents(orgId) {
      return events.filter((e) => e.orgId === orgId).map(stripOrg);
    },
    async createCalendarEvent(orgId, event) {
      const created = {
        ...event,
        orgId,
        id: `evt-${crypto.randomUUID().slice(0, 8)}`,
        createdAt: new Date().toISOString(),
      };
      events.unshift(created);
      logActivity(orgId, "CREATED_EVENT", "CALENDAR", created.title, created.author);
      return stripOrg(created);
    },
    async deleteCalendarEvent(orgId, id) {
      const idx = events.findIndex((e) => e.orgId === orgId && e.id === id);
      if (idx === -1) return false;
      const [removed] = events.splice(idx, 1);
      logActivity(orgId, "DELETED_EVENT", "CALENDAR", removed.title, removed.author);
      return true;
    },

    async getStorageFiles(orgId) {
      return files.filter((f) => f.orgId === orgId).map(stripOrg);
    },
    async getStorageFileById(orgId, id) {
      const found = files.find((f) => f.orgId === orgId && f.id === id);
      return found ? stripOrg(found) : null;
    },
    async getStorageUsage(orgId) {
      const orgFiles = files.filter((f) => f.orgId === orgId);
      const usedBytes = orgFiles.reduce((sum, f) => sum + (f.sizeBytes || 0), 0);
      const totalGb = 100;
      const usedGb = Number((usedBytes / (1024 * 1024 * 1024)).toFixed(4));
      return {
        usedBytes,
        usedGb,
        totalGb,
        percentage: Number(((usedGb / totalGb) * 100).toFixed(2)),
      };
    },
    async createStorageFile(orgId, file) {
      const created = {
        ...file,
        orgId,
        id: `file-${crypto.randomUUID().slice(0, 8)}`,
        updatedAt: new Date().toISOString().split("T")[0],
        url: `https://beyondthelimits.dev/files/${encodeURIComponent(file.name)}`,
        starred: false,
      };
      files.unshift(created);
      logActivity(orgId, "UPLOADED_FILE", "FILE", created.name, created.owner);
      return stripOrg(created);
    },
    async updateStorageFile(orgId, id, patch) {
      const idx = files.findIndex((f) => f.orgId === orgId && f.id === id);
      if (idx === -1) return null;
      files[idx] = { ...files[idx], ...patch, updatedAt: new Date().toISOString().split("T")[0] };
      return stripOrg(files[idx]);
    },
    async deleteStorageFile(orgId, id) {
      const idx = files.findIndex((f) => f.orgId === orgId && f.id === id);
      if (idx === -1) return false;
      const [removed] = files.splice(idx, 1);
      logActivity(orgId, "DELETED_FILE", "FILE", removed.name, removed.owner);
      return true;
    },

    async getApiKeys(orgId) {
      return apiKeys
        .filter((k) => k.orgId === orgId)
        .map(({ orgId: _o, keyHash: _h, ...pub }) => pub);
    },
    async createApiKey(orgId, name, environment) {
      const secret = crypto.randomBytes(24).toString("base64url");
      const envPrefix = environment === "LIVE" ? "btl_live_sk_" : "btl_test_sk_";
      const plainTextKey = `${envPrefix}${secret}`;
      const record = {
        id: `key-${crypto.randomUUID().slice(0, 8)}`,
        orgId,
        name,
        prefix: `${envPrefix}${secret.slice(0, 6)}…`,
        keyHash: sha256(plainTextKey),
        environment,
        createdAt: new Date().toISOString(),
        lastUsedAt: null,
        revokedAt: null,
      };
      apiKeys.unshift(record);
      logActivity(orgId, "CREATED_API_KEY", "API_KEY", record.name, "System Admin");
      const { orgId: _o, keyHash: _h, ...pub } = record;
      return { record: pub, plainTextKey };
    },
    async revokeApiKey(orgId, id) {
      const idx = apiKeys.findIndex((k) => k.orgId === orgId && k.id === id);
      if (idx === -1) return null;
      if (!apiKeys[idx].revokedAt) {
        apiKeys[idx] = { ...apiKeys[idx], revokedAt: new Date().toISOString() };
        logActivity(orgId, "REVOKED_API_KEY", "API_KEY", apiKeys[idx].name, "System Admin");
      }
      const { orgId: _o, keyHash: _h, ...pub } = apiKeys[idx];
      return pub;
    },

    async getAnalyticsSummary(orgId) {
      const orgUsers = authUsers.filter((u) => u.organizationId === orgId);
      const orgDocs = docs.filter((d) => d.orgId === orgId);
      const orgProds = products.filter((p) => p.orgId === orgId);
      const orgTasks = tasks.filter((t) => t.orgId === orgId);
      const orgEvents = events.filter((e) => e.orgId === orgId);
      const orgKeys = apiKeys.filter((k) => k.orgId === orgId);
      const usage = await this.getStorageUsage(orgId);
      return {
        usersCount: orgUsers.length,
        documentsCount: orgDocs.length,
        productsCount: orgProds.length,
        lowStockCount: orgProds.filter((p) => p.status !== "IN_STOCK").length,
        catalogValue: orgProds.reduce((sum, p) => sum + p.price * p.stock, 0),
        tasksCount: orgTasks.length,
        tasksByStatus: {
          TODO: orgTasks.filter((t) => t.status === "TODO").length,
          IN_PROGRESS: orgTasks.filter((t) => t.status === "IN_PROGRESS").length,
          IN_REVIEW: orgTasks.filter((t) => t.status === "IN_REVIEW").length,
          COMPLETED: orgTasks.filter((t) => t.status === "COMPLETED").length,
        },
        calendarEventsCount: orgEvents.length,
        storage: usage,
        activeApiKeysCount: orgKeys.filter((k) => !k.revokedAt).length,
      };
    },
    async getActivityLogs(orgId) {
      return logs.filter((l) => l.orgId === orgId).map(stripOrg);
    },

    async recordAiUsage(input) {
      aiUsage.push({ orgId: input.organizationId, estimatedTokens: input.estimatedTokens });
    },
    async listAllOrganizations() {
      const orgMap = new Map<string, { id: string; slug: string; name: string; createdAt: string }>();
      for (const u of authUsers) {
        if (!orgMap.has(u.organizationId)) {
          orgMap.set(u.organizationId, {
            id: u.organizationId,
            slug: u.organizationSlug,
            name: u.organizationSlug.toUpperCase(),
            createdAt: u.user.createdAt,
          });
        }
      }
      return [...orgMap.values()].map((org) => {
        const sub = subscriptions.get(org.id);
        const plan: TOrgPlan = sub?.plan ?? "FREE";
        const suspendedAt = suspendedOrgs.get(org.id) ?? null;
        return {
          id: org.id,
          name: org.name,
          slug: org.slug,
          plan,
          suspendedAt,
          membersCount: authUsers.filter((u) => u.organizationId === org.id).length,
          documentsCount: docs.filter((d) => d.orgId === org.id).length,
          tasksCount: tasks.filter((t) => t.orgId === org.id).length,
          storageBytes: files
            .filter((f) => f.orgId === org.id)
            .reduce((s, f) => s + (f.sizeBytes || 0), 0),
          aiTokens: aiUsage
            .filter((a) => a.orgId === org.id)
            .reduce((s, a) => s + a.estimatedTokens, 0),
          monthlyRevenueInr: suspendedAt ? 0 : (PLAN_MRR[plan] ?? 0),
          createdAt: org.createdAt,
        };
      });
    },
    async getGlobalAdminOverview() {
      const orgs = await this.listAllOrganizations();
      return {
        totalOrganizations: orgs.length,
        activeOrganizations: orgs.filter((o) => !o.suspendedAt).length,
        suspendedOrganizations: orgs.filter((o) => Boolean(o.suspendedAt)).length,
        totalUsers: authUsers.length,
        totalDocuments: orgs.reduce((s, o) => s + o.documentsCount, 0),
        totalTasks: orgs.reduce((s, o) => s + o.tasksCount, 0),
        totalStorageBytes: orgs.reduce((s, o) => s + o.storageBytes, 0),
        totalAiTokens: orgs.reduce((s, o) => s + o.aiTokens, 0),
        globalMrrInr: orgs.reduce((s, o) => s + o.monthlyRevenueInr, 0),
      };
    },
    async setOrganizationSuspended(orgId, suspended) {
      const all = await this.listAllOrganizations();
      if (!all.some((o) => o.id === orgId)) return null;
      if (suspended) suspendedOrgs.set(orgId, new Date().toISOString());
      else suspendedOrgs.delete(orgId);
      const updated = await this.listAllOrganizations();
      return updated.find((o) => o.id === orgId) ?? null;
    },
    async isOrganizationSuspended(orgId) {
      return suspendedOrgs.has(orgId);
    },
  };
}

function createPgStore(): BtlStore {
  const { db } = createPgConnection(apiConfig.databaseUrl);
  const repo = new PostgresBtlRepository(db);
  return {
    mode: "postgres",
    async checkReady() {
      return repo.ping();
    },
    findUserByEmail: (email) => repo.auth.findUserByEmail(email),
    findUserById: (id, orgId) => repo.auth.findUserById(id, orgId),
    createUserWithOrg: (input) => repo.auth.createUserWithOrg(input),
    storeRefreshToken: (input) => repo.auth.storeRefreshToken(input),
    findValidRefreshToken: (hash) => repo.auth.findValidRefreshToken(hash),
    revokeRefreshToken: (hash) => repo.auth.revokeRefreshToken(hash),
    revokeAllUserRefreshTokens: (userId) => repo.auth.revokeAllUserRefreshTokens(userId),
    createAuthToken: (input) => repo.auth.createAuthToken(input),
    consumeAuthToken: (hash, type) => repo.auth.consumeAuthToken(hash, type),
    markEmailVerified: (userId) => repo.auth.markEmailVerified(userId),
    updatePasswordHash: (userId, hash) => repo.auth.updatePasswordHash(userId, hash),
    deleteUser: (userId) => repo.auth.deleteUser(userId),

    getSubscription: (orgId) => repo.billing.getByOrg(orgId),
    upsertSubscription: (input) => repo.billing.upsert(input),

    listTeamMembers: (orgId) => repo.team.listMembers(orgId),
    listInvitations: (orgId) => repo.team.listInvitations(orgId),
    createInvitation: (input) => repo.team.createInvitation(input),
    findValidInvitation: (hash) => repo.team.findValidInvitation(hash),
    acceptInvitation: (input) => repo.team.acceptInvitation(input),
    revokeInvitation: (orgId, id) => repo.team.revokeInvitation(orgId, id),
    updateMemberRole: (orgId, userId, role, actorName) =>
      repo.team.updateMemberRole(orgId, userId, role, actorName),
    removeMember: (orgId, userId, actorName) => repo.team.removeMember(orgId, userId, actorName),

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
    getStorageFileById: (orgId, id) => repo.storage.findById(orgId, id),
    getStorageUsage: (orgId) => repo.storage.getUsage(orgId),
    createStorageFile: (orgId, file) => repo.storage.create(orgId, file),
    updateStorageFile: (orgId, id, patch) => repo.storage.update(orgId, id, patch),
    deleteStorageFile: (orgId, id) => repo.storage.remove(orgId, id),

    getApiKeys: (orgId) => repo.developers.list(orgId),
    createApiKey: (orgId, name, env) => repo.developers.create(orgId, name, env),
    revokeApiKey: (orgId, id) => repo.developers.revoke(orgId, id),

    getAnalyticsSummary: (orgId) => repo.getAnalyticsSummary(orgId),
    getActivityLogs: (orgId) => repo.activity.list(orgId),

    recordAiUsage: (input) => repo.admin.recordAiUsage(input),
    listAllOrganizations: () => repo.admin.listAllOrganizations(),
    getGlobalAdminOverview: () => repo.admin.getGlobalOverview(),
    setOrganizationSuspended: (orgId, suspended) =>
      repo.admin.setOrganizationSuspended(orgId, suspended),
    async isOrganizationSuspended(orgId) {
      const all = await repo.admin.listAllOrganizations();
      return Boolean(all.find((o) => o.id === orgId)?.suspendedAt);
    },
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
