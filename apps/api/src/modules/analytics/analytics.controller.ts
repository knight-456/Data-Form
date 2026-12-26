import type { Request, Response } from "express";
import { store } from "../../store.js";

export async function getAnalyticsSummary(req: Request, res: Response) {
  res.json({ success: true, summary: await store.getAnalyticsSummary(req.auth!.orgId) });
}
