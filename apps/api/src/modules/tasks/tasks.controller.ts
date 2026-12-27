import type { Request, Response } from "express";
import { store } from "../../store.js";
import { emitOrgEvent } from "../events/events.service.js";

export async function listTasks(req: Request, res: Response) {
  res.json({ success: true, tasks: await store.getTasks(req.auth!.orgId) });
}

export async function getTaskById(req: Request, res: Response) {
  const task = await store.getTaskById(req.auth!.orgId, req.params.id);
  if (!task) {
    res.status(404).json({ success: false, error: "Task not found" });
    return;
  }
  res.json({ success: true, task });
}

export async function createTask(req: Request, res: Response) {
  const task = await store.createTask(req.auth!.orgId, req.body);
  emitOrgEvent(req.auth!.orgId, "task.created", task, req.auth!.userId);
  res.status(201).json({ success: true, task });
}

export async function updateTask(req: Request, res: Response) {
  const task = await store.updateTask(req.auth!.orgId, req.params.id, req.body);
  if (!task) {
    res.status(404).json({ success: false, error: "Task not found" });
    return;
  }
  emitOrgEvent(req.auth!.orgId, "task.updated", task, req.auth!.userId);
  res.json({ success: true, task });
}

export async function deleteTask(req: Request, res: Response) {
  const deleted = await store.deleteTask(req.auth!.orgId, req.params.id);
  if (!deleted) {
    res.status(404).json({ success: false, error: "Task not found" });
    return;
  }
  emitOrgEvent(req.auth!.orgId, "task.deleted", { id: req.params.id }, req.auth!.userId);
  res.json({ success: true });
}
