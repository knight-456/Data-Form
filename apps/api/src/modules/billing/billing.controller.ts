import type { Request, Response } from "express";
import type { TOrgPlan } from "@repo/db";
import { store } from "../../store.js";
import {
  createRazorpayOrder,
  getRazorpayConfig,
  PLAN_LIMITS,
  verifyRazorpayWebhookSignature,
} from "./billing.service.js";

export async function getSubscription(req: Request, res: Response) {
  const sub = await store.getSubscription(req.auth!.orgId);
  const plan: TOrgPlan = sub?.plan ?? "FREE";
  res.json({
    success: true,
    subscription: sub ?? {
      organizationId: req.auth!.orgId,
      provider: "razorpay",
      plan: "FREE",
      status: "ACTIVE",
    },
    limits: PLAN_LIMITS[plan],
  });
}

export async function createCheckout(req: Request, res: Response) {
  const config = getRazorpayConfig();
  if (!config) {
    res.status(503).json({
      success: false,
      error:
        "Razorpay billing is not configured. Set RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and RAZORPAY_WEBHOOK_SECRET in .env.",
    });
    return;
  }

  const checkout = await createRazorpayOrder({
    orgId: req.auth!.orgId,
    plan: req.body.plan,
    config,
  });

  res.status(201).json({ success: true, checkout });
}

export async function handleWebhook(req: Request, res: Response) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "";
  const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
  const sig = req.headers["x-razorpay-signature"] as string | undefined;

  if (!rawBody || !verifyRazorpayWebhookSignature(rawBody, sig, webhookSecret)) {
    res.status(401).json({ success: false, error: "Invalid Razorpay webhook signature" });
    return;
  }

  const event = req.body as {
    event?: string;
    payload?: {
      payment?: {
        entity?: { amount?: number; notes?: { organizationId?: string; plan?: string }; id?: string };
      };
      subscription?: {
        entity?: {
          id?: string;
          customer_id?: string;
          current_end?: number;
          notes?: { organizationId?: string; plan?: string };
        };
      };
    };
  };

  const notes =
    event.payload?.subscription?.entity?.notes || event.payload?.payment?.entity?.notes;
  const orgId = notes?.organizationId;
  const plan = notes?.plan === "ENTERPRISE" ? "ENTERPRISE" : "PRO";

  if (orgId && event.event === "payment.captured") {
    const paidAmount = event.payload?.payment?.entity?.amount;
    const expectedAmount = PLAN_LIMITS[plan].priceInrMonthly * 100;
    if (typeof paidAmount !== "number" || paidAmount < expectedAmount) {
      res.status(400).json({ success: false, error: "Captured amount does not match plan price" });
      return;
    }
  }

  if (orgId && (event.event === "payment.captured" || event.event === "subscription.activated")) {
    const subEntity = event.payload?.subscription?.entity;
    await store.upsertSubscription({
      organizationId: orgId,
      plan,
      status: "ACTIVE",
      razorpayCustomerId: subEntity?.customer_id ?? null,
      razorpaySubscriptionId: subEntity?.id ?? null,
      currentPeriodEnd: subEntity?.current_end
        ? new Date(subEntity.current_end * 1000)
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });
  } else if (orgId && event.event === "subscription.cancelled") {
    await store.upsertSubscription({
      organizationId: orgId,
      plan: "FREE",
      status: "CANCELLED",
    });
  }

  res.json({ success: true, received: true });
}
