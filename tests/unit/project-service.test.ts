// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({
  prisma: {
    project: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

import type { Project } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  ProjectNameConflictError,
  ProjectNotFoundError,
  updateProject,
} from "@/features/projects/service";

const project: Project = {
  id: "project_1",
  name: "Demo project",
  description: null,
  ownerId: "user_1",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listProjects", () => {
  it("scopes the query to the owner", async () => {
    vi.mocked(prisma.project.findMany).mockResolvedValue([project]);

    await expect(listProjects("user_1")).resolves.toEqual([project]);
    expect(prisma.project.findMany).toHaveBeenCalledWith({
      where: { ownerId: "user_1" },
      orderBy: { updatedAt: "desc" },
    });
  });
});

describe("getProject", () => {
  it("scopes the query to the owner and includes the task count", async () => {
    const detail = { ...project, _count: { tasks: 3 } };
    vi.mocked(prisma.project.findFirst).mockResolvedValue(detail);

    await expect(getProject("user_1", "project_1")).resolves.toEqual(detail);
    expect(prisma.project.findFirst).toHaveBeenCalledWith({
      where: { id: "project_1", ownerId: "user_1" },
      include: { _count: { select: { tasks: true } } },
    });
  });

  it("throws not found when the owner does not match", async () => {
    vi.mocked(prisma.project.findFirst).mockResolvedValue(null);

    await expect(getProject("user_2", "project_1")).rejects.toBeInstanceOf(
      ProjectNotFoundError,
    );
  });
});

describe("createProject", () => {
  it("creates a project with the owner and normalises an empty description", async () => {
    vi.mocked(prisma.project.create).mockResolvedValue(project);

    await createProject("user_1", {
      name: "Demo project",
      description: "",
    });

    expect(prisma.project.create).toHaveBeenCalledWith({
      data: {
        ownerId: "user_1",
        name: "Demo project",
        description: null,
      },
    });
  });

  it("maps unique-constraint errors to a conflict", async () => {
    vi.mocked(prisma.project.create).mockRejectedValue({ code: "P2002" });

    await expect(
      createProject("user_1", { name: "Duplicate" }),
    ).rejects.toBeInstanceOf(ProjectNameConflictError);
  });
});

describe("updateProject", () => {
  it("updates only the owner's project", async () => {
    const renamed = { ...project, name: "Renamed" };
    vi.mocked(prisma.project.updateMany).mockResolvedValue({ count: 1 });
    vi.mocked(prisma.project.findUniqueOrThrow).mockResolvedValue(renamed);

    await expect(
      updateProject("user_1", "project_1", { name: "Renamed" }),
    ).resolves.toEqual(renamed);

    expect(prisma.project.updateMany).toHaveBeenCalledWith({
      where: { id: "project_1", ownerId: "user_1" },
      data: { name: "Renamed" },
    });
  });

  it("clears a description when null is supplied", async () => {
    vi.mocked(prisma.project.updateMany).mockResolvedValue({ count: 1 });
    vi.mocked(prisma.project.findUniqueOrThrow).mockResolvedValue(project);

    await updateProject("user_1", "project_1", { description: null });

    expect(prisma.project.updateMany).toHaveBeenCalledWith({
      where: { id: "project_1", ownerId: "user_1" },
      data: { description: null },
    });
  });

  it("maps unique-constraint errors to a conflict", async () => {
    vi.mocked(prisma.project.updateMany).mockRejectedValue({ code: "P2002" });

    await expect(
      updateProject("user_1", "project_1", { name: "Duplicate" }),
    ).rejects.toBeInstanceOf(ProjectNameConflictError);
  });

  it("throws not found when the owner does not match", async () => {
    vi.mocked(prisma.project.updateMany).mockResolvedValue({ count: 0 });

    await expect(
      updateProject("user_2", "project_1", { name: "Renamed" }),
    ).rejects.toBeInstanceOf(ProjectNotFoundError);
  });
});

describe("deleteProject", () => {
  it("deletes only the owner's project", async () => {
    vi.mocked(prisma.project.deleteMany).mockResolvedValue({ count: 1 });

    await expect(deleteProject("user_1", "project_1")).resolves.toBeUndefined();

    expect(prisma.project.deleteMany).toHaveBeenCalledWith({
      where: { id: "project_1", ownerId: "user_1" },
    });
  });

  it("throws not found when the owner does not match", async () => {
    vi.mocked(prisma.project.deleteMany).mockResolvedValue({ count: 0 });

    await expect(deleteProject("user_2", "project_1")).rejects.toBeInstanceOf(
      ProjectNotFoundError,
    );
  });
});
