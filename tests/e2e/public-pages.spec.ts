import { expect, test } from "@playwright/test";

import { hasRealClerkConfig } from "./clerk-config";

test.skip(
  !hasRealClerkConfig,
  "Set real Clerk keys in .env.local to run the browser suite.",
);

test("renders the landing shell and primary navigation", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "A small app",
  );
  await expect(
    page.getByRole("link", { name: /open dashboard/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /sign in/i }).first(),
  ).toBeVisible();
});

test("renders the custom not-found page", async ({ page }) => {
  const response = await page.goto("/this-route-does-not-exist");

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: /page not found/i }),
  ).toBeVisible();
});
