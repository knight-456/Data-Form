import assert from "node:assert/strict";
import test from "node:test";
import { emitOrgEvent, subscribeOrg } from "../dist/modules/events/events.service.js";

process.env.AUTH_RATE_LIMIT_MAX = "50";
process.env.PORT = "3097";

const base = "http://localhost:3097";

test("Stage 6: native mobile Bearer token flow & org-scoped realtime event bus", async () => {
  await import("../dist/index.js");

  // 1. Mobile register returns token pair; web register does NOT leak raw tokens in JSON
  const webReg = await fetch(`${base}/api/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Web User",
      email: `web-${Date.now()}@s6.test`,
      password: "Password@123",
    }),
  });
  assert.equal(webReg.status, 201);
  const webBody = await webReg.json();
  assert.equal(webBody.tokens, undefined);

  const mobReg = await fetch(`${base}/api/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", "X-Client-Type": "mobile" },
    body: JSON.stringify({
      name: "Mobile User",
      email: `mob-${Date.now()}@s6.test`,
      password: "Password@123",
    }),
  });
  assert.equal(mobReg.status, 201);
  const mobBody = await mobReg.json();
  assert.ok(mobBody.tokens?.accessToken);
  assert.ok(mobBody.tokens?.refreshToken);

  // 2. Bearer token authenticates /auth/me without cookies
  const meRes = await fetch(`${base}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${mobBody.tokens.accessToken}` },
  });
  assert.equal(meRes.status, 200);
  const meData = await meRes.json();
  const mobOrgId = meData.organization.id;

  // 3. Mobile refresh rotates token pair via request body
  const refRes = await fetch(`${base}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "content-type": "application/json", "X-Client-Type": "mobile" },
    body: JSON.stringify({ refreshToken: mobBody.tokens.refreshToken }),
  });
  assert.equal(refRes.status, 200);
  const refBody = await refRes.json();
  assert.ok(refBody.tokens?.accessToken);
  assert.notEqual(refBody.tokens.refreshToken, mobBody.tokens.refreshToken);

  // 4. Org-scoped realtime event bus isolates events strictly by orgId
  const orgAEvents = [];
  const orgBEvents = [];
  const unsubA = subscribeOrg(mobOrgId, (evt) => orgAEvents.push(evt));
  const unsubB = subscribeOrg("org-other", (evt) => orgBEvents.push(evt));

  const taskRes = await fetch(`${base}/api/v1/tasks`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${refBody.tokens.accessToken}`,
    },
    body: JSON.stringify({ title: "Realtime Task" }),
  });
  assert.equal(taskRes.status, 201);

  assert.equal(orgAEvents.length, 1);
  assert.equal(orgAEvents[0].type, "task.created");
  assert.equal(orgBEvents.length, 0);

  unsubA();
  unsubB();
  emitOrgEvent("org-other", "task.deleted", { id: "x" });

  setTimeout(() => process.exit(0), 50);
});
