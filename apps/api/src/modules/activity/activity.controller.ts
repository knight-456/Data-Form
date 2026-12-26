import type { Request, Response } from "express";
import { store } from "../../store.js";

export async function listActivityLogs(req: Request, res: Response) {
  res.json({ success: true, logs: await store.getActivityLogs(req.auth!.orgId) });
}
