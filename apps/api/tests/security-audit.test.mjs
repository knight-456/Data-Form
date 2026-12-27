import assert from "node:assert/strict";
import test from "node:test";

process.env.AUTH_RATE_LIMIT_MAX = "50";
process.env.SUPER_ADMIN_EMAILS = "jashwant@beyondthelimits.dev";
process.env.PORT = "3095";

const base = "http://localhost:3095";

test("Security Audit Regression Suite", async () => {
  const { escapeHtml } = await import("../dist/shared/services/email.service.js");
  await import("../dist/index.js");

  // 1. HTML escaping prevents email template injection
  assert.equal(
    escapeHtml('<script>alert("x")</script>'),
    "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
  );

  // Register Org A and Org B
  const regA = await fetch(`${base}/api/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Alice",
      email: `alice-sec-${Date.now()}@test.local`,
      password: "Password@123",
      organizationName: "SecOrg A",
    }),
  });
  const dataA = await regA.json();
  const jarA = regA.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

  const regB = await fetch(`${base}/api/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Bob",
      email: `bob-sec-${Date.now()}@test.local`,
      password: "Password@123",
      organizationName: "SecOrg B",
    }),
  });
  const jarB = regB.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

  // 2. CRITICAL FIX: Org B cannot register Org A's R2 storageKey or traverse with ..
  const hijackKey = await fetch(`${base}/api/v1/storage`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: jarB },
    body: JSON.stringify({
      name: "stolen.pdf",
      storageKey: `org/${dataA.organization.id}/secret.pdf`,
    }),
  });
  assert.equal(hijackKey.status, 403);

  const traversalKey = await fetch(`${base}/api/v1/storage`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: jarB },
    body: JSON.stringify({
      name: "traversal.pdf",
      storageKey: `org/anything/../${dataA.organization.id}/secret.pdf`,
    }),
  });
  assert.equal(traversalKey.status, 403);

  // 3. MEDIUM FIX: Last admin cannot demote themselves to VIEWER (409)
  const demoteSelf = await fetch(`${base}/api/v1/team/members/${dataA.user.id}/role`, {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie: jarA },
    body: JSON.stringify({ role: "VIEWER" }),
  });
  assert.equal(demoteSelf.status, 409);

  // 4. HIGH FIX: Accepting an invite for an existing account requires the existing password
  const captured = [];
  const origLog = console.log;
  console.log = (...args) => {
    const s = args.join(" ");
    if (s.includes("accept-invite?token=")) captured.push(s);
    else origLog(...args);
  };
  try {
    await fetch(`${base}/api/v1/team/invitations`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: jarB },
      body: JSON.stringify({ email: dataA.user.email, role: "MEMBER" }),
    });
    const invMsg = captured[0];
    assert.ok(invMsg);
    const invToken = decodeURIComponent(invMsg.match(/token=([^\s]+)/)[1]);

    const takeoverAttempt = await fetch(`${base}/api/v1/team/invitations/accept`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: invToken, name: "Attacker", password: "WrongPassword@999" }),
    });
    assert.equal(takeoverAttempt.status, 401);
  } finally {
    console.log = origLog;
  }

  // 5. CRITICAL FIX: Suspending an org blocks EXISTING access tokens & refresh tokens
  const saLogin = await fetch(`${base}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "jashwant@beyondthelimits.dev",
      password: process.env.SEED_USER_PASSWORD || "BtlDev@2026",
    }),
  });
  const saData = await saLogin.json();
  const saJar = saLogin.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

  // 6. MEDIUM FIX: Super-admin cannot suspend their own org (409)
  const selfSuspend = await fetch(`${base}/api/v1/admin/organizations/${saData.organization.id}/suspend`, {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie: saJar },
    body: JSON.stringify({ suspended: true }),
  });
  assert.equal(selfSuspend.status, 409);

  // Suspend Org A -> existing cookie fails IMMEDIATELY on /tasks and /auth/refresh
  await fetch(`${base}/api/v1/admin/organizations/${dataA.organization.id}/suspend`, {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie: saJar },
    body: JSON.stringify({ suspended: true }),
  });

  assert.equal(
    (await fetch(`${base}/api/v1/tasks`, { headers: { cookie: jarA } })).status,
    403
  );
  assert.equal(
    (await fetch(`${base}/api/v1/auth/refresh`, { method: "POST", headers: { cookie: jarA } })).status,
    403
  );

  setTimeout(() => process.exit(0), 50);
});
