import type { User } from "@/generated/prisma/client";
import type { NextResponse } from "next/server";

import { apiError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

type ApiUserResult =
  { user: User; response?: never } | { user?: never; response: NextResponse };

export async function getApiUser(): Promise<ApiUserResult> {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return {
        response: apiError("UNAUTHORIZED", "You must be signed in.", 401),
      };
    }

    return { user };
  } catch (error) {
    console.error("Failed to resolve API user", error);
    return {
      response: apiError(
        "INTERNAL_ERROR",
        "Could not authenticate the request.",
        500,
      ),
    };
  }
}
