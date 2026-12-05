import { expect, test } from "@playwright/test";

import { hasClerkKeys } from "./clerk-config";

test.skip(
  !hasClerkKeys,
  "Set real Clerk keys in .env.local to run the auth redirect suite.",
);

test("redirects unauthenticated dashboard visits to sign-in", async ({
  page,
}) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/sign-in/);
  await expect(
    page.getByRole("heading", { name: /sign in/i }).first(),
  ).toBeVisible();
});

test("redirects unauthenticated project visits to sign-in", async ({
  page,
}) => {
  await page.goto("/projects/example-project");

  await expect(page).toHaveURL(/\/sign-in/);
});

test("renders the sign-up route", async ({ page }) => {
  await page.goto("/sign-up");

  await expect(page).toHaveURL(/\/sign-up/);
  await expect(
    page.getByRole("heading", { name: /create a taskflow account/i }).first(),
  ).toBeVisible();
});
