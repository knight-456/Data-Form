import assert from "node:assert/strict";
import test from "node:test";

process.env.AUTH_RATE_LIMIT_MAX = "50";
process.env.SUPER_ADMIN_EMAILS = "jashwant@beyondthelimits.dev";
process.env.PORT = "3096";

const base = "http://localhost:3096";

test("Super-Admin Console: RBAC 403 for regular org admins, global overview/AI tokens, suspend blocks login", async () => {
  await import("../dist/index.js");

  // Regular tenant admin registers
  const tenantEmail = `tenant-${Date.now()}@org.test`;
  const reg = await fetch(`${base}/api/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Tenant Admin",
      email: tenantEmail,
      password: "Password@123",
      organizationName: "Customer Corp",
    }),
  });
  assert.equal(reg.status, 201);
  const tenantJar = reg.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const tenantOrgId = (await reg.json()).organization.id;

  // Regular org ADMIN gets 403 on super-admin routes
  assert.equal(
    (await fetch(`${base}/api/v1/admin/overview`, { headers: { cookie: tenantJar } })).status,
    403
  );
  assert.equal(
    (await fetch(`${base}/api/v1/admin/organizations`, { headers: { cookie: tenantJar } })).status,
    403
  );

  // Tenant uses AI -> tokens get tracked globally
  const aiRes = await fetch(`${base}/api/v1/ai/chat`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: tenantJar },
    body: JSON.stringify({ prompt: "Explain BTL architecture" }),
  });
  assert.equal(aiRes.status, 200);

  // Platform super-admin logs in
  const saLogin = await fetch(`${base}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "jashwant@beyondthelimits.dev",
      password: process.env.SEED_USER_PASSWORD || "BtlDev@2026",
    }),
  });
  assert.equal(saLogin.status, 200);
  const saJar = saLogin.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

  const overview = (
    await (await fetch(`${base}/api/v1/admin/overview`, { headers: { cookie: saJar } })).json()
  ).overview;
  assert.ok(overview.totalOrganizations >= 2);
  assert.ok(overview.totalAiTokens > 0);

  const orgs = (
    await (await fetch(`${base}/api/v1/admin/organizations`, { headers: { cookie: saJar } })).json()
  ).organizations;
  assert.ok(orgs.some((o) => o.id === tenantOrgId && o.aiTokens > 0));

  // Suspend tenant -> login returns 403
  const susp = await fetch(`${base}/api/v1/admin/organizations/${tenantOrgId}/suspend`, {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie: saJar },
    body: JSON.stringify({ suspended: true }),
  });
  assert.equal(susp.status, 200);
  assert.ok((await susp.json()).organization.suspendedAt);

  const blockedLogin = await fetch(`${base}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: tenantEmail, password: "Password@123" }),
  });
  assert.equal(blockedLogin.status, 403);

  // Restore tenant -> login returns 200
  const restore = await fetch(`${base}/api/v1/admin/organizations/${tenantOrgId}/suspend`, {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie: saJar },
    body: JSON.stringify({ suspended: false }),
  });
  assert.equal(restore.status, 200);
  assert.equal((await restore.json()).organization.suspendedAt, null);

  const unblockedLogin = await fetch(`${base}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: tenantEmail, password: "Password@123" }),
  });
  assert.equal(unblockedLogin.status, 200);

  setTimeout(() => process.exit(0), 50);
});
