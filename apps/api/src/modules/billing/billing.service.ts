import crypto from "node:crypto";
import type { TOrgPlan } from "@repo/db";

export const PLAN_LIMITS: Record<
  TOrgPlan,
  { priceInrMonthly: number; maxDocs: number; maxTasks: number; storageGb: number }
> = {
  FREE: { priceInrMonthly: 0, maxDocs: 50, maxTasks: 100, storageGb: 1 },
  PRO: { priceInrMonthly: 999, maxDocs: 10_000, maxTasks: 25_000, storageGb: 100 },
  ENTERPRISE: { priceInrMonthly: 4999, maxDocs: 1_000_000, maxTasks: 1_000_000, storageGb: 1000 },
};

export function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  return keyId && keySecret ? { keyId, keySecret, webhookSecret: webhookSecret || "" } : null;
}

/**
 * Verifies Razorpay webhook HMAC-SHA256 signature against the exact raw request body.
 */
export function verifyRazorpayWebhookSignature(
  rawBody: string | Buffer,
  signatureHeader: string | undefined,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  try {
    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");
    const a = Buffer.from(signatureHeader, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function createRazorpayOrder(input: {
  orgId: string;
  plan: "PRO" | "ENTERPRISE";
  config: { keyId: string; keySecret: string };
}) {
  const amountPaise = PLAN_LIMITS[input.plan].priceInrMonthly * 100;
  const auth = Buffer.from(`${input.config.keyId}:${input.config.keySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: `btl_${input.orgId}_${Date.now()}`.slice(0, 40),
      notes: {
        organizationId: input.orgId,
        plan: input.plan,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Razorpay order creation failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const order = (await res.json()) as { id: string; amount: number; currency: string };
  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: input.config.keyId,
    plan: input.plan,
  };
}
