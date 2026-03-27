import { test, expect } from "@playwright/test";

test.describe("Home page", () => {
  test("renders hero heading and navigation links", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Auth Dashboard" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign In" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign Up" })).toBeVisible();
  });

  test("Sign In link navigates to /login", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("Sign Up link navigates to /signup", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Sign Up" }).click();
    await expect(page).toHaveURL(/\/signup/);
  });
});
