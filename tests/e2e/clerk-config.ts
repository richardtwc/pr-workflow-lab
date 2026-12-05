const PLACEHOLDER_PUBLISHABLE_KEY =
  "pk_test_ZXhhbXBsZS5jbGVyay5hY2NvdW50cy5kZXYk";
const PLACEHOLDER_SECRET_KEY = "sk_test_dummy";

export const hasClerkKeys = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY !==
    PLACEHOLDER_PUBLISHABLE_KEY &&
  process.env.CLERK_SECRET_KEY &&
  process.env.CLERK_SECRET_KEY !== PLACEHOLDER_SECRET_KEY,
);

export const hasE2EClerkUser = Boolean(
  process.env.E2E_CLERK_USER_EMAIL && process.env.E2E_CLERK_USER_PASSWORD,
);

export const hasAuthenticatedE2E = hasClerkKeys && hasE2EClerkUser;

export function getE2EClerkCredentials() {
  const email = process.env.E2E_CLERK_USER_EMAIL;
  const password = process.env.E2E_CLERK_USER_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "E2E_CLERK_USER_EMAIL and E2E_CLERK_USER_PASSWORD must be set to run authenticated E2E tests.",
    );
  }

  return { email, password };
}
