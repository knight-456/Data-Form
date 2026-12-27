export type TUserRole = "ADMIN" | "DEVELOPER" | "MEMBER" | "VIEWER";
export type TTaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED";
export type TTaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TDocStatus = "DRAFT" | "IN_REVIEW" | "PUBLISHED" | "ARCHIVED";
export type TProductStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
export type TFileType = "DOCUMENT" | "IMAGE" | "CODE" | "ARCHIVE";
export type TApiKeyEnv = "LIVE" | "TEST";
export type TCalendarCategory =
  | "Sprint Release"
  | "Design Review"
  | "AI Maintenance"
  | "Client Demo";

export type TAuthTokenType = "EMAIL_VERIFY" | "PASSWORD_RESET";

export interface IUser {
  id: string;
  email: string;
  name: string;
  role: TUserRole;
  avatarUrl?: string;
  emailVerifiedAt?: string | null;
  createdAt: string;
}

export interface IInvitation {
  id: string;
  organizationId: string;
  email: string;
  role: TUserRole;
  invitedBy: string;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export type TOrgPlan = "FREE" | "PRO" | "ENTERPRISE";

export interface ISubscription {
  id: string;
  organizationId: string;
  provider: "razorpay";
  plan: TOrgPlan;
  status: "ACTIVE" | "PAST_DUE" | "CANCELLED" | "INCOMPLETE";
  razorpayCustomerId?: string | null;
  razorpaySubscriptionId?: string | null;
  currentPeriodEnd?: string | null;
  updatedAt: string;
}

export interface IOrganization {
  id: string;
  name: string;
  slug: string;
  plan: TOrgPlan;
  suspendedAt?: string | null;
  createdAt: string;
}

export interface IAdminOrgSummary {
  id: string;
  name: string;
  slug: string;
  plan: TOrgPlan;
  suspendedAt: string | null;
  membersCount: number;
  documentsCount: number;
  tasksCount: number;
  storageBytes: number;
  aiTokens: number;
  monthlyRevenueInr: number;
  createdAt: string;
}

export interface IGlobalAdminOverview {
  totalOrganizations: number;
  activeOrganizations: number;
  suspendedOrganizations: number;
  totalUsers: number;
  totalDocuments: number;
  totalTasks: number;
  totalStorageBytes: number;
  totalAiTokens: number;
  globalMrrInr: number;
}

export interface IDocument {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  status: TDocStatus;
  category: string;
  tags: string[];
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface IProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: TProductStatus;
  createdAt: string;
}

export interface ITask {
  id: string;
  title: string;
  description: string;
  status: TTaskStatus;
  priority: TTaskPriority;
  assigneeName: string;
  dueDate: string;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface ICalendarEvent {
  id: string;
  title: string;
  category: TCalendarCategory;
  date: string;
  time: string;
  author: string;
  createdAt: string;
}

export interface IStorageFile {
  id: string;
  name: string;
  size: string;
  sizeBytes: number;
  type: TFileType;
  category: string;
  owner: string;
  updatedAt: string;
  url: string;
  starred: boolean;
  storageKey?: string | null;
  mimeType?: string | null;
  contentSnippet?: string;
}

/** Stored representation: only hashed secret + safe display prefix */
export interface IApiKeyRecord {
  id: string;
  name: string;
  prefix: string;
  keyHash: string;
  environment: TApiKeyEnv;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

/** Safe public representation returned by APIs (plaintext secret never stored/re-read) */
export type IPublicApiKey = Omit<IApiKeyRecord, "keyHash">;

export interface IActivityLog {
  id: string;
  action: string;
  entity: "DOCUMENT" | "PRODUCT" | "TASK" | "FILE" | "CALENDAR" | "API_KEY" | "TEAM" | "USER" | "SYSTEM";
  entityName: string;
  userName: string;
  timestamp: string;
}
