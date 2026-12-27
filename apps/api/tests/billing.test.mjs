import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import { verifyRazorpayWebhookSignature } from "../dist/modules/billing/billing.service.js";

test("verifyRazorpayWebhookSignature accepts valid HMAC-SHA256 and rejects tampered/missing", () => {
  const secret = "rzp_webhook_test_secret";
  const body = JSON.stringify({ event: "payment.captured", payload: { payment: {} } });
  const validSig = crypto.createHmac("sha256", secret).update(body).digest("hex");

  assert.equal(verifyRazorpayWebhookSignature(body, validSig, secret), true);
  assert.equal(verifyRazorpayWebhookSignature(body + " ", validSig, secret), false);
  assert.equal(verifyRazorpayWebhookSignature(body, undefined, secret), false);
  assert.equal(verifyRazorpayWebhookSignature(body, "deadbeef", secret), false);
  assert.equal(verifyRazorpayWebhookSignature(body, validSig, ""), false);
});
