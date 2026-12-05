import "server-only";

import { clientEnv } from "./client";
import { serverEnvSchema } from "./schemas";

const parsed = serverEnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid server environment variables:", parsed.error.issues);
  throw new Error("Invalid server environment variables");
}

export const serverEnv = parsed.data;

export const env = {
  ...serverEnv,
  ...clientEnv,
};
