import assert from "node:assert/strict";
import test from "node:test";
import { redactSecrets } from "../dist/shared/utils/logger.js";

test("redactSecrets recursively masks sensitive auth and API key fields", () => {
  const input = {
    user: "alice@example.com",
    password: "super-secret-password",
    nested: {
      authorization: "Bearer eyJ...",
      plainTextKey: "btl_live_sk_12345",
      cookie: "btl_access_token=abc",
      safeField: "ok",
    },
  };

  const out = redactSecrets(input);
  assert.equal(out.user, "alice@example.com");
  assert.equal(out.password, "[REDACTED]");
  assert.equal(out.nested.authorization, "[REDACTED]");
  assert.equal(out.nested.plainTextKey, "[REDACTED]");
  assert.equal(out.nested.cookie, "[REDACTED]");
  assert.equal(out.nested.safeField, "ok");
});
