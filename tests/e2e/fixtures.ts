/* eslint-disable react-hooks/rules-of-hooks -- Playwright fixtures use `use`, not React hooks. */
import { test as base, expect, type Page } from "@playwright/test";
import { clerk } from "@clerk/testing/playwright";

import { getE2EClerkCredentials } from "./clerk-config";

export const test = base.extend<{ signedInPage: Page }>({
  signedInPage: async ({ page }, use) => {
    const { email, password } = getE2EClerkCredentials();

    await page.goto("/");
    await clerk.signIn({
      page,
      signInParams: {
        strategy: "password",
        identifier: email,
        password,
      },
    });

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard/);

    await use(page);
  },
});

export { expect };
