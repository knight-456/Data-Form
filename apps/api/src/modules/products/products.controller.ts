import type { Request, Response } from "express";
import { store } from "../../store.js";

export async function listProducts(req: Request, res: Response) {
  res.json({ success: true, products: await store.getProducts(req.auth!.orgId) });
}

export async function getProductById(req: Request, res: Response) {
  const product = await store.getProductById(req.auth!.orgId, req.params.id);
  if (!product) {
    res.status(404).json({ success: false, error: "Product not found" });
    return;
  }
  res.json({ success: true, product });
}

export async function createProduct(req: Request, res: Response) {
  const product = await store.createProduct(req.auth!.orgId, req.body);
  res.status(201).json({ success: true, product });
}

export async function updateProduct(req: Request, res: Response) {
  const product = await store.updateProduct(req.auth!.orgId, req.params.id, req.body);
  if (!product) {
    res.status(404).json({ success: false, error: "Product not found" });
    return;
  }
  res.json({ success: true, product });
}

export async function deleteProduct(req: Request, res: Response) {
  const deleted = await store.deleteProduct(req.auth!.orgId, req.params.id);
  if (!deleted) {
    res.status(404).json({ success: false, error: "Product not found" });
    return;
  }
  res.json({ success: true });
}
