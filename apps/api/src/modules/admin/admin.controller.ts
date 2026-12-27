import type { Request, Response } from "express";
import { store } from "../../store.js";

export async function getOverview(_req: Request, res: Response) {
  const overview = await store.getGlobalAdminOverview();
  res.json({ success: true, overview });
}

export async function listOrganizations(_req: Request, res: Response) {
  const organizations = await store.listAllOrganizations();
  res.json({ success: true, organizations });
}

export async function setOrganizationSuspended(req: Request, res: Response) {
  if (req.body.suspended && req.params.orgId === req.auth!.orgId) {
    res.status(409).json({
      success: false,
      error: "Cannot suspend your own active organization.",
    });
    return;
  }
  const org = await store.setOrganizationSuspended(req.params.orgId, req.body.suspended);
  if (!org) {
    res.status(404).json({ success: false, error: "Organization not found" });
    return;
  }
  res.json({ success: true, organization: org });
}
