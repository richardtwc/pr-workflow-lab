// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({
  prisma: {
    project: {
      findFirst: vi.fn(),
    },
    task: {
      findMany: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

import type { Project, Task } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { ProjectNotFoundError } from "@/features/projects/service";
import {
  createTask,
  deleteTask,
  listTasks,
  TaskNotFoundError,
  updateTask,
} from "@/features/tasks/service";

const project: Project = {
  id: "project_1",
  name: "Demo project",
  description: null,
  ownerId: "user_1",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

const task: Task = {
  id: "task_1",
  title: "Review the PR",
  description: null,
  status: "TODO",
  priority: "MEDIUM",
  dueDate: null,
  projectId: "project_1",
  createdById: "user_1",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(prisma.project.findFirst).mockResolvedValue(project);
});

describe("listTasks", () => {
  it("checks project ownership and applies filters", async () => {
    vi.mocked(prisma.task.findMany).mockResolvedValue([task]);

    await expect(
      listTasks("user_1", "project_1", {
        status: "TODO",
        priority: "HIGH",
        q: "review",
      }),
    ).resolves.toEqual([task]);

    expect(prisma.project.findFirst).toHaveBeenCalledWith({
      where: { id: "project_1", ownerId: "user_1" },
      select: { id: true },
    });
    expect(prisma.task.findMany).toHaveBeenCalledWith({
      where: {
        projectId: "project_1",
        status: "TODO",
        priority: "HIGH",
        OR: [
          { title: { contains: "review", mode: "insensitive" } },
          { description: { contains: "review", mode: "insensitive" } },
        ],
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });
  });

  it("throws not found when the project is not owned by the user", async () => {
    vi.mocked(prisma.project.findFirst).mockResolvedValue(null);

    await expect(listTasks("user_2", "project_1", {})).rejects.toBeInstanceOf(
      ProjectNotFoundError,
    );
  });
});

describe("createTask", () => {
  it("creates a task inside the owned project", async () => {
    vi.mocked(prisma.task.create).mockResolvedValue(task);

    await createTask("user_1", "project_1", {
      title: "Review the PR",
      description: "",
      status: "TODO",
      priority: "MEDIUM",
    });

    expect(prisma.task.create).toHaveBeenCalledWith({
      data: {
        projectId: "project_1",
        createdById: "user_1",
        title: "Review the PR",
        description: null,
        status: "TODO",
        priority: "MEDIUM",
        dueDate: null,
      },
    });
  });

  it("rejects a project owned by another user", async () => {
    vi.mocked(prisma.project.findFirst).mockResolvedValue(null);

    await expect(
      createTask("user_2", "project_1", {
        title: "Review the PR",
        status: "TODO",
        priority: "MEDIUM",
      }),
    ).rejects.toBeInstanceOf(ProjectNotFoundError);
  });
});

describe("updateTask", () => {
  it("updates a task through the owning project", async () => {
    const done = { ...task, status: "DONE" as const };
    vi.mocked(prisma.task.updateMany).mockResolvedValue({ count: 1 });
    vi.mocked(prisma.task.findUniqueOrThrow).mockResolvedValue(done);

    await expect(
      updateTask("user_1", "task_1", { status: "DONE" }),
    ).resolves.toEqual(done);

    expect(prisma.task.updateMany).toHaveBeenCalledWith({
      where: { id: "task_1", project: { ownerId: "user_1" } },
      data: { status: "DONE" },
    });
  });

  it("throws not found when the task is outside the user's projects", async () => {
    vi.mocked(prisma.task.updateMany).mockResolvedValue({ count: 0 });

    await expect(
      updateTask("user_2", "task_1", { status: "DONE" }),
    ).rejects.toBeInstanceOf(TaskNotFoundError);
  });
});

describe("deleteTask", () => {
  it("deletes a task through the owning project", async () => {
    vi.mocked(prisma.task.deleteMany).mockResolvedValue({ count: 1 });

    await expect(deleteTask("user_1", "task_1")).resolves.toBeUndefined();

    expect(prisma.task.deleteMany).toHaveBeenCalledWith({
      where: { id: "task_1", project: { ownerId: "user_1" } },
    });
  });

  it("throws not found for another user's task", async () => {
    vi.mocked(prisma.task.deleteMany).mockResolvedValue({ count: 0 });

    await expect(deleteTask("user_2", "task_1")).rejects.toBeInstanceOf(
      TaskNotFoundError,
    );
  });
});
