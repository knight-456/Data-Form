import {
  IDocument,
  IProduct,
  ITask,
  IActivityLog,
  IUser,
} from "./schema.js";
import {
  initialDocuments,
  initialProducts,
  initialTasks,
  initialActivityLogs,
  initialUsers,
} from "./seed.js";

class BtlDatabaseService {
  private documents: IDocument[] = [...initialDocuments];
  private products: IProduct[] = [...initialProducts];
  private tasks: ITask[] = [...initialTasks];
  private logs: IActivityLog[] = [...initialActivityLogs];
  private users: IUser[] = [...initialUsers];

  // Documents (BTL Docs) CRUD
  getDocuments() {
    return this.documents;
  }

  getDocumentById(id: string) {
    return this.documents.find((d) => d.id === id);
  }

  createDocument(doc: Omit<IDocument, "id" | "createdAt" | "updatedAt">) {
    const newDoc: IDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.documents.unshift(newDoc);
    this.logActivity("CREATED_DOCUMENT", "DOCUMENT", newDoc.title, newDoc.authorName);
    return newDoc;
  }

  // Products (BTL Products) CRUD
  getProducts() {
    return this.products;
  }

  createProduct(product: Omit<IProduct, "id" | "createdAt">) {
    const newProduct: IProduct = {
      ...product,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this.products.unshift(newProduct);
    this.logActivity("CREATED_PRODUCT", "PRODUCT", newProduct.name, "System Admin");
    return newProduct;
  }

  // Tasks (BTL Tasks) CRUD
  getTasks() {
    return this.tasks;
  }

  createTask(task: Omit<ITask, "id" | "createdAt">) {
    const newTask: ITask = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this.tasks.unshift(newTask);
    this.logActivity("CREATED_TASK", "TASK", newTask.title, newTask.assigneeName);
    return newTask;
  }

  // Activity Logs & Audit Trail
  getActivityLogs() {
    return this.logs;
  }

  private logActivity(action: string, entity: any, entityName: string, userName: string) {
    this.logs.unshift({
      id: `act-${Date.now()}`,
      action,
      entity,
      entityName,
      userName,
      timestamp: new Date().toISOString(),
    });
  }
}

export const btlDb = new BtlDatabaseService();
