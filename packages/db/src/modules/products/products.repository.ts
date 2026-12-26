import crypto from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { IProduct, TProductStatus } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import { computeProductStatus } from "../../shared/utils.js";
import type { ActivityRepository } from "../activity/activity.repository.js";
import { products } from "./products.table.js";

function mapProduct(row: typeof products.$inferSelect): IProduct {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    category: row.category,
    price: row.price,
    stock: row.stock,
    status: row.status as TProductStatus,
    createdAt: row.createdAt.toISOString(),
  };
}

export class ProductsRepository {
  constructor(
    private readonly db: PgDatabase,
    private readonly activity: ActivityRepository
  ) {}

  async list(organizationId: string): Promise<IProduct[]> {
    const rows = await this.db
      .select()
      .from(products)
      .where(and(eq(products.organizationId, organizationId), isNull(products.deletedAt)))
      .orderBy(desc(products.createdAt));
    return rows.map(mapProduct);
  }

  async findById(organizationId: string, id: string): Promise<IProduct | null> {
    const [row] = await this.db
      .select()
      .from(products)
      .where(
        and(
          eq(products.id, id),
          eq(products.organizationId, organizationId),
          isNull(products.deletedAt)
        )
      )
      .limit(1);
    return row ? mapProduct(row) : null;
  }

  async create(
    organizationId: string,
    product: Omit<IProduct, "id" | "createdAt" | "status"> & { status?: TProductStatus }
  ): Promise<IProduct> {
    const [row] = await this.db
      .insert(products)
      .values({
        id: `prod-${crypto.randomUUID().slice(0, 8)}`,
        organizationId,
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: product.price,
        stock: product.stock,
        status: computeProductStatus(product.stock, product.status),
      })
      .returning();
    await this.activity.log(organizationId, "CREATED_PRODUCT", "PRODUCT", row.name, "System Admin");
    return mapProduct(row);
  }

  async update(
    organizationId: string,
    id: string,
    patch: Partial<Omit<IProduct, "id" | "createdAt">>
  ): Promise<IProduct | null> {
    const existing = await this.findById(organizationId, id);
    if (!existing) return null;
    const nextStock = patch.stock ?? existing.stock;
    const [row] = await this.db
      .update(products)
      .set({
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.sku !== undefined ? { sku: patch.sku } : {}),
        ...(patch.category !== undefined ? { category: patch.category } : {}),
        ...(patch.price !== undefined ? { price: patch.price } : {}),
        stock: nextStock,
        status: computeProductStatus(nextStock, patch.status),
      })
      .where(and(eq(products.id, id), eq(products.organizationId, organizationId)))
      .returning();
    if (!row) return null;
    await this.activity.log(organizationId, "UPDATED_PRODUCT", "PRODUCT", row.name, "System Admin");
    return mapProduct(row);
  }

  async remove(organizationId: string, id: string): Promise<boolean> {
    const [row] = await this.db
      .update(products)
      .set({ deletedAt: new Date() })
      .where(
        and(
          eq(products.id, id),
          eq(products.organizationId, organizationId),
          isNull(products.deletedAt)
        )
      )
      .returning();
    if (!row) return false;
    await this.activity.log(organizationId, "DELETED_PRODUCT", "PRODUCT", row.name, "System Admin");
    return true;
  }
}
