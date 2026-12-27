import type { Request, Response } from "express";
import { store } from "../../store.js";
import { emitOrgEvent } from "../events/events.service.js";

export async function listDocuments(req: Request, res: Response) {
  res.json({ success: true, documents: await store.getDocuments(req.auth!.orgId) });
}

export async function getDocumentById(req: Request, res: Response) {
  const document = await store.getDocumentById(req.auth!.orgId, req.params.id);
  if (!document) {
    res.status(404).json({ success: false, error: "Document not found" });
    return;
  }
  res.json({ success: true, document });
}

export async function createDocument(req: Request, res: Response) {
  const document = await store.createDocument(req.auth!.orgId, {
    ...req.body,
    authorId: req.auth!.userId,
    authorName: req.auth!.name,
  });
  emitOrgEvent(req.auth!.orgId, "document.created", document, req.auth!.userId);
  res.status(201).json({ success: true, document });
}

export async function updateDocument(req: Request, res: Response) {
  const document = await store.updateDocument(req.auth!.orgId, req.params.id, req.body);
  if (!document) {
    res.status(404).json({ success: false, error: "Document not found" });
    return;
  }
  emitOrgEvent(req.auth!.orgId, "document.updated", document, req.auth!.userId);
  res.json({ success: true, document });
}

export async function deleteDocument(req: Request, res: Response) {
  const deleted = await store.deleteDocument(req.auth!.orgId, req.params.id);
  if (!deleted) {
    res.status(404).json({ success: false, error: "Document not found" });
    return;
  }
  emitOrgEvent(req.auth!.orgId, "document.deleted", { id: req.params.id }, req.auth!.userId);
  res.json({ success: true });
}
