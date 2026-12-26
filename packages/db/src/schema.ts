export type TUserRole = "ADMIN" | "DEVELOPER" | "MEMBER" | "VIEWER";
export type TTaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED";
export type TTaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TDocStatus = "DRAFT" | "IN_REVIEW" | "PUBLISHED" | "ARCHIVED";
export type TProductStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export interface IUser {
  id: string;
  email: string;
  name: string;
  role: TUserRole;
  avatarUrl?: string;
  createdAt: string;
}

export interface IOrganization {
  id: string;
  name: string;
  slug: string;
  plan: "FREE" | "PRO" | "ENTERPRISE";
  createdAt: string;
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
}

export interface IActivityLog {
  id: string;
  action: string;
  entity: "DOCUMENT" | "PRODUCT" | "TASK" | "USER" | "SYSTEM";
  entityName: string;
  userName: string;
  timestamp: string;
}
