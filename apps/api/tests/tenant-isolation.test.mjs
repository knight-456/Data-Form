import assert from "node:assert/strict";
import test from "node:test";

// Set high auth rate limit before importing API server for test isolation
process.env.AUTH_RATE_LIMIT_MAX = "20";
process.env.PORT = "3099";

const base = "http://localhost:3099";

test("multi-tenant isolation: Org B cannot read, edit, or delete Org A resources", async () => {
  await import("../dist/index.js");

  const regA = await fetch(`${base}/api/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Alice Alpha",
      email: `alice-${Date.now()}@alpha.test`,
      password: "StrongPassword@123",
      organizationName: "Alpha Org",
    }),
  });
  assert.equal(regA.status, 201);
  const jarA = regA.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

  const regB = await fetch(`${base}/api/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Bob Beta",
      email: `bob-${Date.now()}@beta.test`,
      password: "StrongPassword@123",
      organizationName: "Beta Org",
    }),
  });
  assert.equal(regB.status, 201);
  const jarB = regB.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

  // Org A creates resources across domains
  const taskA = (
    await (
      await fetch(`${base}/api/v1/tasks`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: jarA },
        body: JSON.stringify({ title: "Alpha Secret Task" }),
      })
    ).json()
  ).task;

  const docA = (
    await (
      await fetch(`${base}/api/v1/documents`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: jarA },
        body: JSON.stringify({ title: "Alpha Secret Doc", content: "top secret" }),
      })
    ).json()
  ).document;

  const prodA = (
    await (
      await fetch(`${base}/api/v1/products`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: jarA },
        body: JSON.stringify({ name: "Alpha Prod", sku: "SKU-A", price: 100, stock: 5 }),
      })
    ).json()
  ).product;

  const keyA = (
    await (
      await fetch(`${base}/api/v1/developers/keys`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: jarA },
        body: JSON.stringify({ name: "Alpha Key", environment: "TEST" }),
      })
    ).json()
  ).key;

  // Org B sees empty lists and gets 404 on every direct ID access
  for (const [path, prop] of [
    ["/tasks", "tasks"],
    ["/documents", "documents"],
    ["/products", "products"],
    ["/calendar", "events"],
    ["/storage", "files"],
    ["/developers/keys", "keys"],
  ]) {
    const res = await fetch(`${base}/api/v1${path}`, { headers: { cookie: jarB } });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body[prop].length, 0, `Org B should not see Org A ${prop}`);
  }

  assert.equal((await fetch(`${base}/api/v1/tasks/${taskA.id}`, { headers: { cookie: jarB } })).status, 404);
  assert.equal(
    (
      await fetch(`${base}/api/v1/tasks/${taskA.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie: jarB },
        body: JSON.stringify({ status: "COMPLETED" }),
      })
    ).status,
    404
  );
  assert.equal((await fetch(`${base}/api/v1/tasks/${taskA.id}`, { method: "DELETE", headers: { cookie: jarB } })).status, 404);
  assert.equal((await fetch(`${base}/api/v1/documents/${docA.id}`, { headers: { cookie: jarB } })).status, 404);
  assert.equal((await fetch(`${base}/api/v1/products/${prodA.id}`, { headers: { cookie: jarB } })).status, 404);
  assert.equal((await fetch(`${base}/api/v1/developers/keys/${keyA.id}`, { method: "DELETE", headers: { cookie: jarB } })).status, 404);

  // CSRF check rejects disallowed Origin on mutating request
  const csrf = await fetch(`${base}/api/v1/tasks`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: jarA,
      origin: "https://evil.example.com",
    },
    body: JSON.stringify({ title: "CSRF" }),
  });
  assert.equal(csrf.status, 403);

  // Readiness endpoint and security headers
  const ready = await fetch(`${base}/health/ready`);
  assert.equal(ready.status, 200);
  assert.equal(ready.headers.get("x-content-type-options"), "nosniff");
  assert.equal(ready.headers.get("x-frame-options"), "DENY");
  assert.ok(ready.headers.get("x-request-id"));

  // Allow test runner to exit cleanly without masking assertion failures
  setTimeout(() => process.exit(0), 50).unref();
});
