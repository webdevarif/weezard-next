import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@weezard.co";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin123";

test.describe("Admin authentication & dashboard shell", () => {
  test("redirects unauthenticated /admin to login, blocks open redirects, signs in, and signs out (AC-1, AC-2, AC-6, AC-7)", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin/);

    await page.goto("/admin/login?next=//evil.com");
    await page.getByLabel("Email address").fill(ADMIN_EMAIL);
    await page.getByLabel("Password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: "Dashboard Overview" })
    ).toBeVisible();

    await page.getByRole("link", { name: "Media Library" }).click();
    await expect(page).toHaveURL(/\/admin\/media$/);
    await expect(page.getByText("Coming soon")).toBeVisible();

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
