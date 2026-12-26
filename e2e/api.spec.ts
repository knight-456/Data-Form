import { test, expect } from "@playwright/test";

const API_BASE = (
  process.env.API_URL || "http://localhost:3001/api/v1"
).replace(/\/$/, "");

const SEED_EMAIL = process.env.SEED_USER_EMAIL || "jashwant@beyondthelimits.dev";
const SEED_PASSWORD = process.env.SEED_USER_PASSWORD || "BtlDev@2026";

/**
 * BTL Express API (apps/api v1) — Auth, RBAC, CRUD & Key Security Tests
 */

test.describe("BTL Express API v1 Integration Tests", () => {
  test("unauthenticated requests to private routes return 401", async ({ request }) => {
    const res = await request.get(`${API_BASE}/tasks`);
    expect(res.status()).toBe(401);
  });

  test("login -> refresh -> me -> CRUD -> hashed keys -> logout", async ({ request }) => {
    const loginRes = await request.post(`${API_BASE}/auth/login`, {
      data: { email: SEED_EMAIL, password: SEED_PASSWORD },
    });
    expect(loginRes.ok()).toBeTruthy();
    const loginBody = await loginRes.json();
    expect(loginBody.success).toBe(true);
    expect(loginBody.user.email).toBe(SEED_EMAIL);

    const meRes = await request.get(`${API_BASE}/auth/me`);
    expect(meRes.ok()).toBeTruthy();

    const refreshRes = await request.post(`${API_BASE}/auth/refresh`);
    expect(refreshRes.ok()).toBeTruthy();

    const invalidRes = await request.post(`${API_BASE}/tasks`, { data: {} });
    expect(invalidRes.status()).toBe(400);

    const createRes = await request.post(`${API_BASE}/tasks`, {
      data: {
        title: "Playwright Test Task",
        description: "Created by E2E integration test",
        status: "TODO",
        priority: "HIGH",
        assigneeName: "E2E Bot",
        dueDate: "2026-12-31",
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    const patchRes = await request.patch(`${API_BASE}/tasks/${created.task.id}`, {
      data: { status: "COMPLETED" },
    });
    expect(patchRes.ok()).toBeTruthy();
    expect((await patchRes.json()).task.status).toBe("COMPLETED");
    expect((await request.delete(`${API_BASE}/tasks/${created.task.id}`)).ok()).toBeTruthy();

    const keyRes = await request.post(`${API_BASE}/developers/keys`, {
      data: { name: "Playwright Key", environment: "TEST" },
    });
    expect(keyRes.status()).toBe(201);
    const createdKey = await keyRes.json();
    expect(createdKey.plainTextKey).toMatch(/^btl_test_sk_/);
    expect(createdKey.key).not.toHaveProperty("keyHash");
    expect((await request.delete(`${API_BASE}/developers/keys/${createdKey.key.id}`)).ok()).toBeTruthy();

    const logoutRes = await request.post(`${API_BASE}/auth/logout`);
    expect(logoutRes.ok()).toBeTruthy();

    const afterLogout = await request.get(`${API_BASE}/auth/me`);
    expect(afterLogout.status()).toBe(401);
  });
});
