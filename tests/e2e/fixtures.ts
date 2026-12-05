/* eslint-disable react-hooks/rules-of-hooks -- Playwright fixtures use `use`, not React hooks. */
import { test as base, expect, type Page } from "@playwright/test";
import { clerk } from "@clerk/testing/playwright";

import { getE2EClerkCredentials } from "./clerk-config";

export const test = base.extend<{ signedInPage: Page }>({
  signedInPage: async ({ page }, use) => {
    const { email } = getE2EClerkCredentials();

    await page.goto("/");
    await clerk.loaded({ page });
    await clerk.signIn({ page, emailAddress: email });

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard/);

    await use(page);
  },
});

export { expect };
