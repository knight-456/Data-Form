import { z } from "zod";

/* ── Shared Enums ── */
export const userRoleSchema = z.enum(["ADMIN", "DEVELOPER", "MEMBER", "VIEWER"]);
export const taskStatusSchema = z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "COMPLETED"]);
export const taskPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);
export const docStatusSchema = z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"]);
export const productStatusSchema = z.enum(["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"]);
export const fileTypeSchema = z.enum(["DOCUMENT", "IMAGE", "CODE", "ARCHIVE"]);
export const apiKeyEnvSchema = z.enum(["LIVE", "TEST"]);
export const calendarCategorySchema = z.enum([
  "Sprint Release",
  "Design Review",
  "AI Maintenance",
  "Client Demo",
]);

/* ── Tasks ── */
export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(160),
  description: z.string().trim().max(4000).optional().default(""),
  status: taskStatusSchema.optional().default("TODO"),
  priority: taskPrioritySchema.optional().default("MEDIUM"),
  assigneeName: z.string().trim().min(1).max(80).optional().default("Unassigned"),
  dueDate: z
    .union([z.literal(""), z.string().trim().min(4).max(32)])
    .optional()
    .default(""),
  tags: z.array(z.string().trim().min(1).max(32)).max(10).optional().default([]),
});

export const updateTaskSchema = createTaskSchema.partial();

/* ── Documents ── */
export const createDocumentSchema = z.object({
  title: z.string().trim().min(1, "Document title is required").max(200),
  content: z.string().max(200_000).optional().default(""),
  authorId: z.string().trim().min(1).optional().default("usr-1"),
  authorName: z.string().trim().min(1).max(80).optional().default("Jashwant Rana"),
  status: docStatusSchema.optional().default("DRAFT"),
  category: z.string().trim().min(1).max(60).optional().default("Engineering"),
  tags: z.array(z.string().trim().min(1).max(32)).max(10).optional().default([]),
});

export const updateDocumentSchema = createDocumentSchema.partial();

/* ── Products ── */
export const createProductSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(160),
  sku: z.string().trim().min(1, "SKU is required").max(64),
  category: z.string().trim().min(1).max(60).optional().default("SaaS Suite"),
  price: z.coerce.number().finite().min(0).max(1_000_000),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  status: productStatusSchema.optional(),
});

export const updateProductSchema = createProductSchema.partial();

/* ── Calendar Events ── */
export const createCalendarEventSchema = z.object({
  title: z.string().trim().min(1, "Event title is required").max(160),
  category: calendarCategorySchema.optional().default("Sprint Release"),
  date: z.string().trim().min(4).max(32),
  time: z.string().trim().min(1).max(32),
  author: z.string().trim().min(1).max(80).optional().default("Jashwant Rana"),
});

export const updateCalendarEventSchema = createCalendarEventSchema.partial();

/* ── Storage Files ── */
export const createStorageFileSchema = z.object({
  name: z.string().trim().min(1, "File name is required").max(200),
  sizeBytes: z.coerce.number().int().min(0).max(10_000_000_000).optional().default(0),
  size: z.string().trim().min(1).max(32).optional().default("0 KB"),
  type: fileTypeSchema.optional().default("DOCUMENT"),
  category: z.string().trim().min(1).max(60).optional().default("General"),
  owner: z.string().trim().min(1).max(80).optional().default("Jashwant Rana"),
  storageKey: z.string().trim().max(400).optional().nullable(),
  mimeType: z.string().trim().max(120).optional().nullable(),
  contentSnippet: z.string().max(4000).optional(),
});

export const updateStorageFileSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  starred: z.boolean().optional(),
});

export const presignUploadSchema = z.object({
  filename: z.string().trim().min(1, "Filename is required").max(200),
  contentType: z.string().trim().min(1).max(120).optional().default("application/octet-stream"),
  sizeBytes: z.coerce.number().int().positive().max(2 * 1024 * 1024 * 1024),
});

/* ── Developer API Keys ── */
export const createApiKeySchema = z.object({
  name: z.string().trim().min(1, "Key name is required").max(100),
  environment: apiKeyEnvSchema.optional().default("TEST"),
});

/* ── Auth ── */
export const loginSchema = z.object({
  email: z.string().trim().email("Valid email address is required").max(160),
  password: z.string().min(6, "Password must be at least 6 characters").max(200),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Valid email address is required").max(160),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
  organizationName: z.string().trim().min(2).max(100).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email address is required").max(160),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Reset token is required").max(256),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(16, "Verification token is required").max(256),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6).max(200),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(200),
});

/* ── Team & Invitations ── */
export const inviteMemberSchema = z.object({
  email: z.string().trim().email("Valid email address is required").max(160),
  role: userRoleSchema.optional().default("MEMBER"),
});

export const acceptInviteSchema = z.object({
  token: z.string().trim().min(16, "Invitation token is required").max(256),
  name: z.string().trim().min(2, "Name is required").max(80),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export const updateMemberRoleSchema = z.object({
  role: userRoleSchema,
});

/* ── GDPR & Billing ── */
export const deleteAccountSchema = z.object({
  password: z.string().min(6, "Password confirmation is required").max(200),
});

export const billingPlanSchema = z.enum(["FREE", "PRO", "ENTERPRISE"]);

export const createCheckoutSchema = z.object({
  plan: z.enum(["PRO", "ENTERPRISE"]),
});

/* ── Platform Super-Admin ── */
export const suspendOrgSchema = z.object({
  suspended: z.boolean(),
});

/* ── AI Chat ── */
export const aiChatSchema = z.object({
  prompt: z.string().trim().min(1, "Prompt is required").max(8000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "model", "system"]),
        content: z.string().max(8000),
      })
    )
    .max(20)
    .optional()
    .default([]),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateCalendarEventInput = z.infer<typeof createCalendarEventSchema>;
export type UpdateCalendarEventInput = z.infer<typeof updateCalendarEventSchema>;
export type CreateStorageFileInput = z.infer<typeof createStorageFileSchema>;
export type UpdateStorageFileInput = z.infer<typeof updateStorageFileSchema>;
export type PresignUploadInput = z.infer<typeof presignUploadSchema>;
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
export type AiChatInput = z.infer<typeof aiChatSchema>;
