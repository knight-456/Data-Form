import type { Request, Response } from "express";
import { askBtlAi, generateStructuredTask, streamBtlAi } from "@repo/ai";
import { store } from "../../store.js";

export async function chat(req: Request, res: Response) {
  const response = await askBtlAi(req.body.prompt, req.body.history);
  store
    .recordAiUsage({
      organizationId: req.auth!.orgId,
      userId: req.auth!.userId,
      model: response.model,
      source: response.source,
      estimatedTokens: response.estimatedTokens,
    })
    .catch(() => {});
  res.json({
    success: true,
    result: response.text,
    source: response.source,
    model: response.model,
    estimatedTokens: response.estimatedTokens,
  });
}

export async function generateTask(req: Request, res: Response) {
  const draft = await generateStructuredTask(req.body.prompt);
  res.json({
    success: true,
    draft: {
      title: draft.title,
      description: draft.description,
      priority: draft.priority,
      tags: draft.tags,
    },
    source: draft.source,
  });
}

export async function streamChat(req: Request, res: Response) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  try {
    const meta = await streamBtlAi(req.body.prompt, req.body.history, (chunk) => {
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    });
    store
      .recordAiUsage({
        organizationId: req.auth!.orgId,
        userId: req.auth!.userId,
        model: meta.model,
        source: meta.source,
        estimatedTokens: Math.max(10, Math.ceil(String(req.body.prompt).length / 4)),
      })
      .catch(() => {});
    res.write(`data: ${JSON.stringify({ done: true, source: meta.source, model: meta.model })}\n\n`);
  } catch (err) {
    res.write(
      `data: ${JSON.stringify({
        error: err instanceof Error ? err.message : "Stream failed",
      })}\n\n`
    );
  } finally {
    res.end();
  }
}
