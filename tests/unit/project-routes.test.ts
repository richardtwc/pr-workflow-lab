// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {},
}));

vi.mock("@/features/projects/service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/projects/service")>();

  return {
    ...actual,
    listProjects: vi.fn(),
    createProject: vi.fn(),
    updateProject: vi.fn(),
    deleteProject: vi.fn(),
  };
});

import { DELETE, PATCH } from "@/app/api/projects/[id]/route";
import { GET, POST } from "@/app/api/projects/route";
import type { Project, User } from "@/generated/prisma/client";
import { getCurrentUser } from "@/lib/auth";
import {
  createProject,
  deleteProject,
  listProjects,
  ProjectNameConflictError,
  ProjectNotFoundError,
  updateProject,
} from "@/features/projects/service";

const user: User = {
  id: "user_1",
  clerkId: "clerk_1",
  email: "user@example.com",
  name: "Test user",
  imageUrl: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

const project: Project = {
  id: "project_1",
  name: "Demo project",
  description: null,
  ownerId: user.id,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

function serializeProject(value: Project) {
  return {
    ...value,
    createdAt: value.createdAt.toISOString(),
    updatedAt: value.updatedAt.toISOString(),
  };
}

function jsonRequest(body: unknown, method = "POST") {
  return new Request("http://localhost/api/projects", {
    method,
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const routeContext = {
  params: Promise.resolve({ id: project.id }),
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getCurrentUser).mockResolvedValue(user);
});

describe("GET /api/projects", () => {
  it("rejects unauthenticated requests", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  it("returns the current user's projects", async () => {
    vi.mocked(listProjects).mockResolvedValue([project]);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual([serializeProject(project)]);
    expect(listProjects).toHaveBeenCalledWith(user.id);
  });
});

describe("POST /api/projects", () => {
  it("rejects invalid JSON", async () => {
    const response = await POST(jsonRequest("{not-json", "POST"));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("INVALID_JSON");
  });

  it("returns validation details", async () => {
    const response = await POST(jsonRequest({ name: "" }));
    const body = await response.json();

    expect(response.status).toBe(422);
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "name" })]),
    );
  });

  it("creates a project for the current user", async () => {
    vi.mocked(createProject).mockResolvedValue(project);

    const response = await POST(jsonRequest({ name: "Demo project" }));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data).toEqual(serializeProject(project));
    expect(createProject).toHaveBeenCalledWith(user.id, {
      name: "Demo project",
    });
  });

  it("maps duplicate names to a conflict", async () => {
    vi.mocked(createProject).mockRejectedValue(new ProjectNameConflictError());

    const response = await POST(jsonRequest({ name: "Demo project" }));
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.error.code).toBe("CONFLICT");
  });
});

describe("PATCH /api/projects/[id]", () => {
  it("returns not found for another user's project", async () => {
    vi.mocked(updateProject).mockRejectedValue(new ProjectNotFoundError());

    const response = await PATCH(
      jsonRequest({ name: "Renamed" }, "PATCH"),
      routeContext,
    );
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
  });

  it("updates the current user's project", async () => {
    const renamed = { ...project, name: "Renamed" };
    vi.mocked(updateProject).mockResolvedValue(renamed);

    const response = await PATCH(
      jsonRequest({ name: "Renamed" }, "PATCH"),
      routeContext,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual(serializeProject(renamed));
    expect(updateProject).toHaveBeenCalledWith(user.id, project.id, {
      name: "Renamed",
    });
  });
});

describe("DELETE /api/projects/[id]", () => {
  it("deletes the current user's project", async () => {
    vi.mocked(deleteProject).mockResolvedValue();

    const response = await DELETE(
      new Request("http://localhost/api/projects/project_1", {
        method: "DELETE",
      }),
      routeContext,
    );

    expect(response.status).toBe(204);
    expect(deleteProject).toHaveBeenCalledWith(user.id, project.id);
  });
});
