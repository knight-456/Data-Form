import assert from "node:assert/strict";
import test from "node:test";
import {
  createApiKeySchema,
  createProductSchema,
  createTaskSchema,
  loginSchema,
  presignUploadSchema,
  registerSchema,
} from "../dist/index.js";

test("createTaskSchema applies defaults and rejects blank titles", () => {
  assert.equal(createTaskSchema.safeParse({ title: "" }).success, false);
  const parsed = createTaskSchema.parse({ title: "  Ship Phase 6  " });
  assert.equal(parsed.title, "Ship Phase 6");
  assert.equal(parsed.status, "TODO");
  assert.equal(parsed.priority, "MEDIUM");
});

test("createProductSchema coerces numeric fields and rejects negatives", () => {
  assert.equal(
    createProductSchema.safeParse({ name: "P", sku: "SKU", price: -1, stock: 5 }).success,
    false
  );
  const parsed = createProductSchema.parse({ name: "Suite", sku: "S-1", price: "499", stock: "10" });
  assert.equal(parsed.price, 499);
  assert.equal(parsed.stock, 10);
});

test("auth schemas validate email and password lengths", () => {
  assert.equal(loginSchema.safeParse({ email: "not-an-email", password: "password" }).success, false);
  assert.equal(loginSchema.safeParse({ email: "a@b.com", password: "123" }).success, false);
  assert.equal(registerSchema.safeParse({ name: "A", email: "a@b.com", password: "password123" }).success, false);
  assert.equal(registerSchema.safeParse({ name: "Jashwant", email: "a@b.com", password: "password123" }).success, true);
});

test("createApiKeySchema and presignUploadSchema reject invalid inputs", () => {
  assert.equal(createApiKeySchema.safeParse({ name: "" }).success, false);
  assert.equal(createApiKeySchema.parse({ name: "CI Key" }).environment, "TEST");
  assert.equal(presignUploadSchema.safeParse({ filename: "a.pdf", sizeBytes: 0 }).success, false);
  assert.equal(presignUploadSchema.safeParse({ filename: "a.pdf", sizeBytes: 1024 }).success, true);
});
