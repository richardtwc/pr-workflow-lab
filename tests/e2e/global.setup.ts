import { clerkSetup } from "@clerk/testing/playwright";

import { hasClerkKeys } from "./clerk-config";

export default async function globalSetup() {
  if (!hasClerkKeys) {
    console.log(
      "Skipping Clerk testing setup: add real Clerk keys to .env.local to run the browser suite.",
    );
    return;
  }

  await clerkSetup();
}
