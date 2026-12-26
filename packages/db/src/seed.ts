import { IDocument, IProduct, ITask, IActivityLog, IUser } from "./schema.js";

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
    content: "Overview of BTL monorepo architecture, Next.js 15 App Router, Redux Toolkit, and shared packages (@repo/ui, @repo/auth, @repo/ai, @repo/db).",
    authorId: "usr-1",
    authorName: "Jashwant Rana",
    status: "PUBLISHED",
    category: "Architecture",
    tags: ["Monorepo", "Turborepo", "Next.js 15"],
    createdAt: "2026-07-20T10:00:00Z",
    updatedAt: "2026-07-27T12:00:00Z",
  },
  {
    id: "doc-2",
    title: "Client-Side Location Deduplication Guidelines",
    content: "Technical standards for implementing Haversine distance thresholding (<15m) and Client Idempotency Keys across React Native field tracking apps.",
    authorId: "usr-1",
    authorName: "Jashwant Rana",
    status: "PUBLISHED",
    category: "Engineering",
    tags: ["Geolocation", "React Native", "Idempotency"],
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
    description: "Ensure self-healing location watchdog re-starts sticky foreground service within 60s of OEM power kills.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    assigneeName: "Jashwant Rana",
    dueDate: "2026-08-05",
    tags: ["Mobile", "WorkManager", "Android"],
    createdAt: "2026-07-24T09:00:00Z",
  },
  {
    id: "task-2",
    title: "Integrate BTL AI Gateway Package (@repo/ai)",
    description: "Connect 100% Free Google Gemini API with local fallback engine for automated document summarization.",
    status: "COMPLETED",
    priority: "URGENT",
    assigneeName: "Jashwant Rana",
    dueDate: "2026-07-27",
    tags: ["AI", "Gemini", "Monorepo"],
    createdAt: "2026-07-27T08:00:00Z",
  },
];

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
    action: "COMPLETED_TASK",
    entity: "TASK",
    entityName: "Integrate BTL AI Gateway Package (@repo/ai)",
    userName: "Jashwant Rana",
    timestamp: "2026-07-27T11:25:00Z",
  },
];
