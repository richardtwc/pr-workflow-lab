// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn(),
  currentUser: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    user: {
      upsert: vi.fn(),
    },
  },
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { getCurrentUser, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const dbUser = {
  id: "db_user_1",
  clerkId: "user_1",
  email: "user@example.com",
  name: "Test User",
  imageUrl: "https://example.com/avatar.png",
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
  updatedAt: new Date("2026-12-01T00:00:00.000Z"),
};

const clerkUser = {
  primaryEmailAddress: { emailAddress: "user@example.com" },
  firstName: "Test",
  lastName: "User",
  username: null,
  imageUrl: "https://example.com/avatar.png",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(redirect).mockImplementation(() => {
    throw new Error("NEXT_REDIRECT");
  });
});

describe("getCurrentUser", () => {
  it("returns null without a Clerk session", async () => {
    vi.mocked(auth).mockResolvedValue({ userId: null } as never);

    await expect(getCurrentUser()).resolves.toBeNull();
    expect(currentUser).not.toHaveBeenCalled();
    expect(prisma.user.upsert).not.toHaveBeenCalled();
  });

  it("upserts the Clerk user into Prisma", async () => {
    vi.mocked(auth).mockResolvedValue({ userId: "user_1" } as never);
    vi.mocked(currentUser).mockResolvedValue(clerkUser as never);
    vi.mocked(prisma.user.upsert).mockResolvedValue(dbUser);

    await expect(getCurrentUser()).resolves.toEqual(dbUser);
    expect(prisma.user.upsert).toHaveBeenCalledWith({
      where: { clerkId: "user_1" },
      update: {
        email: "user@example.com",
        name: "Test User",
        imageUrl: "https://example.com/avatar.png",
      },
      create: {
        clerkId: "user_1",
        email: "user@example.com",
        name: "Test User",
        imageUrl: "https://example.com/avatar.png",
      },
    });
  });
});

describe("requireUser", () => {
  it("redirects unauthenticated users to sign-in", async () => {
    vi.mocked(auth).mockResolvedValue({ userId: null } as never);

    await expect(requireUser()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/sign-in");
  });

  it("returns the synced user for an authenticated request", async () => {
    vi.mocked(auth).mockResolvedValue({ userId: "user_1" } as never);
    vi.mocked(currentUser).mockResolvedValue(clerkUser as never);
    vi.mocked(prisma.user.upsert).mockResolvedValue(dbUser);

    await expect(requireUser()).resolves.toEqual(dbUser);
    expect(redirect).not.toHaveBeenCalled();
  });
});
