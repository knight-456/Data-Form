import type { Request, Response } from "express";
import { store } from "../../store.js";

export async function listApiKeys(req: Request, res: Response) {
  res.json({ success: true, keys: await store.getApiKeys(req.auth!.orgId) });
}

export async function createApiKey(req: Request, res: Response) {
  const { record, plainTextKey } = await store.createApiKey(
    req.auth!.orgId,
    req.body.name,
    req.body.environment
  );
  res.status(201).json({
    success: true,
    key: record,
    plainTextKey,
    notice: "Store this key securely — it will not be shown again.",
  });
}

export async function revokeApiKey(req: Request, res: Response) {
  const revoked = await store.revokeApiKey(req.auth!.orgId, req.params.id);
  if (!revoked) {
    res.status(404).json({ success: false, error: "API key not found" });
    return;
  }
  res.json({ success: true, key: revoked });
}
