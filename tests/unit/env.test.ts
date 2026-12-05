import { describe, expect, it } from "vitest";

import { clientEnvSchema, serverEnvSchema } from "@/lib/env/schemas";

const validClientEnv = {
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_example",
  NEXT_PUBLIC_CLERK_SIGN_IN_URL: "/sign-in",
  NEXT_PUBLIC_CLERK_SIGN_UP_URL: "/sign-up",
  NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL: "/dashboard",
  NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL: "/dashboard",
};

const validServerEnv = {
  NODE_ENV: "test",
  DATABASE_URL:
    "postgresql://postgres:postgres@localhost:5433/taskflow?schema=public",
  CLERK_SECRET_KEY: "sk_test_example",
};

describe("clientEnvSchema", () => {
  it("accepts a complete public environment", () => {
    expect(clientEnvSchema.safeParse(validClientEnv).success).toBe(true);
  });

  it("rejects a missing publishable key", () => {
    expect(
      clientEnvSchema.safeParse({
        ...validClientEnv,
        NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: undefined,
      }).success,
    ).toBe(false);
  });
});

describe("serverEnvSchema", () => {
  it("accepts a complete server environment", () => {
    expect(serverEnvSchema.safeParse(validServerEnv).success).toBe(true);
  });

  it("rejects a malformed database URL", () => {
    expect(
      serverEnvSchema.safeParse({
        ...validServerEnv,
        DATABASE_URL: "not-a-url",
      }).success,
    ).toBe(false);
  });

  it("treats empty optional seed values as undefined", () => {
    const parsed = serverEnvSchema.parse({
      ...validServerEnv,
      SEED_CLERK_USER_ID: "",
      SEED_USER_EMAIL: "",
    });

    expect(parsed.SEED_CLERK_USER_ID).toBeUndefined();
    expect(parsed.SEED_USER_EMAIL).toBeUndefined();
  });
});
