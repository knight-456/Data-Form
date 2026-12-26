import {
  IDocument,
  IProduct,
  ITask,
  IActivityLog,
  IUser,
  ICalendarEvent,
  IStorageFile,
  IApiKeyRecord,
} from "./schema.js";

export const initialUsers: IUser[] = [
  {
    id: "usr-1",
    email: "jashwant@beyondthelimits.dev",
    name: "Jashwant Rana",
    role: "ADMIN",
    avatarUrl: "/resume/jashwant_photo.webp",
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "usr-2",
    email: "ashutosh@beyondthelimits.dev",
    name: "Ashutosh Anand",
    role: "DEVELOPER",
    createdAt: "2026-01-02T00:00:00Z",
  },
];

export const initialDocuments: IDocument[] = [
  {
    id: "doc-1",
    title: "Beyond The Limits Platform Architecture Specification",
    content:
      "Overview of BTL monorepo architecture, Next.js 16 App Router, Express API, Redux Toolkit, and shared packages (@repo/contracts, @repo/ui, @repo/auth, @repo/ai, @repo/db).",
    authorId: "usr-1",
    authorName: "Jashwant Rana",
    status: "PUBLISHED",
    category: "Architecture",
    tags: ["Monorepo", "Turborepo", "Next.js"],
    version: 1,
    createdAt: "2026-07-20T10:00:00Z",
    updatedAt: "2026-07-27T12:00:00Z",
  },
  {
    id: "doc-2",
    title: "Client-Side Location Deduplication Guidelines",
    content:
      "Technical standards for implementing Haversine distance thresholding (<15m) and Client Idempotency Keys across React Native field tracking apps.",
    authorId: "usr-1",
    authorName: "Jashwant Rana",
    status: "PUBLISHED",
    category: "Engineering",
    tags: ["Geolocation", "React Native", "Idempotency"],
    version: 1,
    createdAt: "2026-07-22T14:30:00Z",
    updatedAt: "2026-07-25T16:00:00Z",
  },
];

export const initialProducts: IProduct[] = [
  {
    id: "prod-1",
    name: "LeadsForce Attendance Enterprise Suite",
    sku: "SKU-LF-ATTENDANCE",
    category: "Mobile SaaS",
    price: 499,
    stock: 120,
    status: "IN_STOCK",
    createdAt: "2026-03-15T00:00:00Z",
  },
  {
    id: "prod-2",
    name: "LeadsForce360 B2B CRM License",
    sku: "SKU-LF-360",
    category: "CRM & Field Ops",
    price: 899,
    stock: 45,
    status: "IN_STOCK",
    createdAt: "2026-04-10T00:00:00Z",
  },
  {
    id: "prod-3",
    name: "SmileSecure Dental ERP Connector",
    sku: "SKU-SMILE-ERP",
    category: "Healthcare SaaS",
    price: 1299,
    stock: 12,
    status: "LOW_STOCK",
    createdAt: "2026-05-01T00:00:00Z",
  },
];

export const initialTasks: ITask[] = [
  {
    id: "task-1",
    title: "Optimize Background WorkManager Watchdog Service",
    description:
      "Ensure self-healing location watchdog re-starts sticky foreground service within 60s of OEM power kills.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    assigneeName: "Jashwant Rana",
    dueDate: "2026-08-05",
    tags: ["Mobile", "WorkManager", "Android"],
    createdAt: "2026-07-24T09:00:00Z",
  },
  {
    id: "task-2",
    title: "Consolidate BTL APIs into apps/api",
    description:
      "Move CRUD routes into modular Express v1 endpoints backed by shared @repo/contracts Zod validation and @repo/db.",
    status: "IN_REVIEW",
    priority: "URGENT",
    assigneeName: "Jashwant Rana",
    dueDate: "2026-08-12",
    tags: ["API", "Monorepo", "Zod"],
    createdAt: "2026-07-27T08:00:00Z",
  },
];

export const initialCalendarEvents: ICalendarEvent[] = [
  {
    id: "evt-1",
    title: "v2.5.0 BTL AI & Drive Cloud Release",
    category: "Sprint Release",
    date: "2026-07-28",
    time: "10:00 AM",
    author: "Jashwant Rana",
    createdAt: "2026-07-20T09:00:00Z",
  },
  {
    id: "evt-2",
    title: "Mobile Location Deduplication Architecture Review",
    category: "Design Review",
    date: "2026-07-29",
    time: "02:30 PM",
    author: "Ashutosh Anand",
    createdAt: "2026-07-21T11:00:00Z",
  },
  {
    id: "evt-3",
    title: "Google Gemini AI Token Telemetry Audit",
    category: "AI Maintenance",
    date: "2026-07-30",
    time: "11:00 AM",
    author: "Jashwant Rana",
    createdAt: "2026-07-22T15:00:00Z",
  },
];

export const initialStorageFiles: IStorageFile[] = [
  {
    id: "file-1",
    name: "btl_architecture_v2.pdf",
    size: "14.2 MB",
    sizeBytes: 14889779,
    type: "DOCUMENT",
    category: "Architecture Specs",
    owner: "Jashwant Rana",
    updatedAt: "2026-07-27",
    url: "/resume/JASHWANT_RANA_2026-07-07.pdf",
    starred: true,
    contentSnippet:
      "Beyond The Limits Monorepo Specification: Next.js 16 App Router, Express API, Turborepo, @repo/contracts, @repo/ui, @repo/ai, @repo/db.",
  },
  {
    id: "file-2",
    name: "haversine_dedup_algorithm.ts",
    size: "2.4 KB",
    sizeBytes: 2457,
    type: "CODE",
    category: "Geolocation Engine",
    owner: "Jashwant Rana",
    updatedAt: "2026-07-26",
    url: "https://beyondthelimits.dev/files/haversine_dedup_algorithm.ts",
    starred: true,
    contentSnippet:
      "function getHaversineDistance(lat1, lon1, lat2, lon2) { /* 6371e3m */ }",
  },
  {
    id: "file-3",
    name: "leadsforce_attendance_preview.webp",
    size: "428 KB",
    sizeBytes: 438272,
    type: "IMAGE",
    category: "App Media",
    owner: "Jashwant Rana",
    updatedAt: "2026-07-25",
    url: "/resume/jashwant_photo.webp",
    starred: false,
  },
];

export const initialApiKeys: IApiKeyRecord[] = [];

export const initialActivityLogs: IActivityLog[] = [
  {
    id: "act-1",
    action: "CREATED_DOCUMENT",
    entity: "DOCUMENT",
    entityName: "Beyond The Limits Platform Architecture Specification",
    userName: "Jashwant Rana",
    timestamp: "2026-07-27T12:00:00Z",
  },
  {
    id: "act-2",
    action: "CREATED_TASK",
    entity: "TASK",
    entityName: "Consolidate BTL APIs into apps/api",
    userName: "Jashwant Rana",
    timestamp: "2026-07-27T11:25:00Z",
  },
];
