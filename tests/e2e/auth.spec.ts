import { expect, test } from "./fixtures";
import { hasAuthenticatedE2E } from "./clerk-config";

test.skip(
  !hasAuthenticatedE2E,
  "Set real Clerk keys plus E2E_CLERK_USER_EMAIL and E2E_CLERK_USER_PASSWORD to run authenticated E2E tests.",
);

test("signed-in user reaches the dashboard", async ({ signedInPage }) => {
  await expect(signedInPage).toHaveURL(/\/dashboard/);
  await expect(
    signedInPage.getByRole("heading", { name: "Dashboard" }),
  ).toBeVisible();
  await expect(
    signedInPage.getByRole("heading", { name: "Your projects" }),
  ).toBeVisible();
});
