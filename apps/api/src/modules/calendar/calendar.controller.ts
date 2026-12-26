import type { Request, Response } from "express";
import { store } from "../../store.js";

export async function listEvents(req: Request, res: Response) {
  res.json({ success: true, events: await store.getCalendarEvents(req.auth!.orgId) });
}

export async function createEvent(req: Request, res: Response) {
  const event = await store.createCalendarEvent(req.auth!.orgId, {
    ...req.body,
    author: req.auth!.name,
  });
  res.status(201).json({ success: true, event });
}

export async function deleteEvent(req: Request, res: Response) {
  const deleted = await store.deleteCalendarEvent(req.auth!.orgId, req.params.id);
  if (!deleted) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }
  res.json({ success: true });
}
