const PLACEHOLDER_PUBLISHABLE_KEY =
  "pk_test_ZXhhbXBsZS5jbGVyay5hY2NvdW50cy5kZXYk";
const PLACEHOLDER_SECRET_KEY = "sk_test_dummy";

export const hasRealClerkConfig = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY !==
    PLACEHOLDER_PUBLISHABLE_KEY &&
  process.env.CLERK_SECRET_KEY &&
  process.env.CLERK_SECRET_KEY !== PLACEHOLDER_SECRET_KEY,
);
