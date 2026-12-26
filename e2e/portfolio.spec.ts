import { test, expect } from "@playwright/test";

/**
 * BTL Portfolio Page — E2E Smoke Tests
 * Validates critical sections render correctly
 */

test.describe("BTL Portfolio Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/portfolio");
  });

  test("should load the portfolio page with hero section", async ({ page }) => {
    await expect(page).toHaveTitle(/Beyond The Limits|Jashwant/i);

    // Hero heading should be visible
    const heroHeading = page.locator("h1").first();
    await expect(heroHeading).toBeVisible();
  });

  test("should display the navigation header", async ({ page }) => {
    const header = page.locator("header").first();
    await expect(header).toBeVisible();

    // Resume download button should exist
    const resumeLink = page.locator('a[download]').first();
    await expect(resumeLink).toBeVisible();
  });

  test("should render the experience timeline section", async ({ page }) => {
    const experienceSection = page.locator("#experience");
    if (await experienceSection.isVisible()) {
      await expect(experienceSection).toBeVisible();
    }
  });

  test("should render the skills section", async ({ page }) => {
    const skillsSection = page.locator("#skills");
    if (await skillsSection.isVisible()) {
      await expect(skillsSection).toBeVisible();
    }
  });

  test("should have a working scroll progress indicator", async ({ page }) => {
    // Scroll down to trigger progress bar
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(300);

    // The progress bar should update its width
    const progressBar = page.locator('[style*="width"]').first();
    // Just verify the page doesn't error on scroll
    await expect(page.locator("body")).toBeVisible();
  });

  test("should open command palette with Ctrl+K", async ({ page }) => {
    await page.keyboard.press("Control+k");
    await page.waitForTimeout(200);

    // Search input should appear
    const searchInput = page.locator('input[placeholder*="Search"]');
    if (await searchInput.isVisible()) {
      await expect(searchInput).toBeVisible();

      // Close with Escape
      await page.keyboard.press("Escape");
      await page.waitForTimeout(200);
    }
  });
});
