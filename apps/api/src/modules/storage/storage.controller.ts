import type { Request, Response } from "express";
import { store } from "../../store.js";
import {
  createPresignedGetUrl,
  createPresignedPutUrl,
  deleteR2Object,
  getR2Config,
} from "./storage.service.js";

export async function listFiles(req: Request, res: Response) {
  const [usage, files] = await Promise.all([
    store.getStorageUsage(req.auth!.orgId),
    store.getStorageFiles(req.auth!.orgId),
  ]);
  res.json({ success: true, usage, files });
}

function isValidOrgStorageKey(orgId: string, key: string | null | undefined): boolean {
  if (!key) return true;
  if (key.includes("..") || key.includes("\\")) return false;
  return key.startsWith(`org/${orgId}/`);
}

export async function createFile(req: Request, res: Response) {
  if (!isValidOrgStorageKey(req.auth!.orgId, req.body.storageKey)) {
    res.status(403).json({
      success: false,
      error: "Invalid storage key for this organization",
    });
    return;
  }
  const file = await store.createStorageFile(req.auth!.orgId, {
    ...req.body,
    owner: req.auth!.name,
  });
  const usage = await store.getStorageUsage(req.auth!.orgId);
  res.status(201).json({ success: true, file, usage });
}

export async function presignUpload(req: Request, res: Response) {
  const config = getR2Config();
  if (!config) {
    res.status(503).json({
      success: false,
      error:
        "Cloudflare R2 storage is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET in .env.",
    });
    return;
  }
  const signed = createPresignedPutUrl({
    orgId: req.auth!.orgId,
    filename: req.body.filename,
    contentType: req.body.contentType,
    config,
  });
  res.json({ success: true, ...signed });
}

export async function getDownloadUrl(req: Request, res: Response) {
  const file = await store.getStorageFileById(req.auth!.orgId, req.params.id);
  if (!file) {
    res.status(404).json({ success: false, error: "File not found" });
    return;
  }
  if (!file.storageKey) {
    res.json({ success: true, downloadUrl: file.url, direct: true });
    return;
  }
  if (!isValidOrgStorageKey(req.auth!.orgId, file.storageKey)) {
    res.status(403).json({ success: false, error: "Forbidden storage object key" });
    return;
  }
  const config = getR2Config();
  if (!config) {
    res.status(503).json({
      success: false,
      error: "Cloudflare R2 storage is not configured on the server.",
    });
    return;
  }
  const signed = createPresignedGetUrl({ objectKey: file.storageKey, config });
  res.json({ success: true, ...signed, direct: false });
}

export async function updateFile(req: Request, res: Response) {
  const file = await store.updateStorageFile(req.auth!.orgId, req.params.id, req.body);
  if (!file) {
    res.status(404).json({ success: false, error: "File not found" });
    return;
  }
  res.json({ success: true, file });
}

export async function deleteFile(req: Request, res: Response) {
  const existing = await store.getStorageFileById(req.auth!.orgId, req.params.id);
  if (!existing) {
    res.status(404).json({ success: false, error: "File not found" });
    return;
  }

  const deleted = await store.deleteStorageFile(req.auth!.orgId, req.params.id);
  if (!deleted) {
    res.status(404).json({ success: false, error: "File not found" });
    return;
  }

  if (existing.storageKey && isValidOrgStorageKey(req.auth!.orgId, existing.storageKey)) {
    const config = getR2Config();
    if (config) {
      deleteR2Object(existing.storageKey, config).catch((err) => {
        console.warn("[btl-storage] R2 delete warning:", err instanceof Error ? err.message : err);
      });
    }
  }

  const usage = await store.getStorageUsage(req.auth!.orgId);
  res.json({ success: true, usage });
}
