import crypto from "node:crypto";
import type { TProductStatus } from "../schema.js";

export function computeProductStatus(stock: number, explicit?: TProductStatus): TProductStatus {
  if (explicit) return explicit;
  if (stock <= 0) return "OUT_OF_STOCK";
  if (stock <= 15) return "LOW_STOCK";
  return "IN_STOCK";
}

export function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}
