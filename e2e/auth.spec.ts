import { test, expect } from "@playwright/test";

test.describe("Login page", () => {
  test("renders login heading and description", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    await expect(page.getByText("Sign in to your account to continue")).toBeVisible();
  });

  test("renders GitHub sign-in button", async ({ page }) => {
    await page.goto("/login");

    const githubBtn = page.getByRole("button", { name: /continue with github/i });
    await expect(githubBtn).toBeVisible();
    await expect(githubBtn).toBeEnabled();
  });

  test("has link to signup page", async ({ page }) => {
    await page.goto("/login");

    const signupLink = page.getByRole("link", { name: /sign up/i });
    await expect(signupLink).toBeVisible();
    await signupLink.click();
    await expect(page).toHaveURL(/\/signup/);
  });
});

test.describe("Signup page", () => {
  test("renders signup heading and description", async ({ page }) => {
    await page.goto("/signup");

    await expect(page.getByRole("heading", { name: "Create an account" })).toBeVisible();
    await expect(page.getByText("Get started with your new account")).toBeVisible();
  });

  test("renders GitHub sign-up button", async ({ page }) => {
    await page.goto("/signup");

    const githubBtn = page.getByRole("button", { name: /continue with github/i });
    await expect(githubBtn).toBeVisible();
    await expect(githubBtn).toBeEnabled();
  });

  test("has link back to login page", async ({ page }) => {
    await page.goto("/signup");

    const signinLink = page.getByRole("link", { name: /sign in/i });
    await expect(signinLink).toBeVisible();
    await signinLink.click();
    await expect(page).toHaveURL(/\/login/);
  });
});
