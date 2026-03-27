import { test, expect } from "@playwright/test";

test.describe("Protected routes", () => {
  test("unauthenticated user visiting /dashboard is redirected to /login", async ({ page }) => {
    await page.goto("/dashboard");
    // Protected layout redirects to /login when no user session
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
  });

  test("unauthenticated user cannot access dashboard content", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForURL(/\/login/, { timeout: 10000 });

    // Should be on login page, not see dashboard content
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  });
});
