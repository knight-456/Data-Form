import { test, expect } from "@playwright/test";

/**
 * BTL API Routes — E2E Integration Tests
 * Validates REST API endpoints return correct shape
 */

test.describe("BTL REST API Integration Tests", () => {
  test("GET /api/btl/documents should return documents array", async ({ request }) => {
    const res = await request.get("/api/btl/documents");
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(Array.isArray(body.documents)).toBe(true);
    expect(body.documents.length).toBeGreaterThan(0);

    // Validate document shape
    const doc = body.documents[0];
    expect(doc).toHaveProperty("id");
    expect(doc).toHaveProperty("title");
    expect(doc).toHaveProperty("content");
  });

  test("GET /api/btl/tasks should return tasks array", async ({ request }) => {
    const res = await request.get("/api/btl/tasks");
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(Array.isArray(body.tasks)).toBe(true);

    // Validate task shape
    const task = body.tasks[0];
    expect(task).toHaveProperty("id");
    expect(task).toHaveProperty("title");
    expect(task).toHaveProperty("status");
    expect(task).toHaveProperty("priority");
  });

  test("GET /api/btl/products should return products array", async ({ request }) => {
    const res = await request.get("/api/btl/products");
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(Array.isArray(body.products)).toBe(true);

    // Validate product shape
    const product = body.products[0];
    expect(product).toHaveProperty("id");
    expect(product).toHaveProperty("name");
    expect(product).toHaveProperty("sku");
    expect(product).toHaveProperty("price");
    expect(product).toHaveProperty("status");
  });

  test("GET /api/btl/analytics should return metrics", async ({ request }) => {
    const res = await request.get("/api/btl/analytics");
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.metrics).toHaveProperty("mrr");
    expect(body.metrics).toHaveProperty("activeUsers");
    expect(Array.isArray(body.revenueData)).toBe(true);
  });

  test("GET /api/btl/developers should return API keys", async ({ request }) => {
    const res = await request.get("/api/btl/developers");
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(Array.isArray(body.keys)).toBe(true);

    const key = body.keys[0];
    expect(key).toHaveProperty("id");
    expect(key).toHaveProperty("key");
    expect(key.key).toMatch(/^btl_/);
  });

  test("POST /api/btl/tasks should create a new task", async ({ request }) => {
    const res = await request.post("/api/btl/tasks", {
      data: {
        title: "Playwright Test Task",
        description: "Created by E2E integration test",
        priority: "HIGH",
        assigneeName: "E2E Bot",
        dueDate: "2026-12-31",
      },
    });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.task.title).toBe("Playwright Test Task");
  });

  test("POST /api/ai/chat should return AI response", async ({ request }) => {
    const res = await request.post("/api/ai/chat", {
      data: { prompt: "What is BTL?" },
    });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.result).toBeTruthy();
  });
});
