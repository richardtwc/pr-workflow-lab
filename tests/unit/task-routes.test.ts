// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {},
}));

vi.mock("@/features/tasks/service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/tasks/service")>();

  return {
    ...actual,
    listTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
  };
});

import {
  GET as getTasks,
  POST as createTaskRoute,
} from "@/app/api/projects/[id]/tasks/route";
import {
  DELETE as deleteTaskRoute,
  PATCH as updateTaskRoute,
} from "@/app/api/tasks/[id]/route";
import type { Task, User } from "@/generated/prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { ProjectNotFoundError } from "@/features/projects/service";
import {
  createTask,
  deleteTask,
  listTasks,
  TaskNotFoundError,
  updateTask,
} from "@/features/tasks/service";

const user: User = {
  id: "user_1",
  clerkId: "clerk_1",
  email: "user@example.com",
  name: "Test user",
  imageUrl: null,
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
  createdById: user.id,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

const projectContext = {
  params: Promise.resolve({ id: "project_1" }),
};

const taskContext = {
  params: Promise.resolve({ id: "task_1" }),
};

function serializeTask(value: Task) {
  return {
    ...value,
    dueDate: value.dueDate?.toISOString() ?? null,
    createdAt: value.createdAt.toISOString(),
    updatedAt: value.updatedAt.toISOString(),
  };
}

function jsonRequest(
  body: unknown,
  method = "POST",
  url = "http://localhost/api/projects/project_1/tasks",
) {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getCurrentUser).mockResolvedValue(user);
});

describe("GET /api/projects/[id]/tasks", () => {
  it("rejects unauthenticated requests", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const response = await getTasks(
      new Request("http://localhost/api/projects/project_1/tasks"),
      projectContext,
    );
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  it("rejects invalid filters", async () => {
    const response = await getTasks(
      new Request(
        "http://localhost/api/projects/project_1/tasks?status=BLOCKED",
      ),
      projectContext,
    );
    const body = await response.json();

    expect(response.status).toBe(422);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns filtered tasks for the owned project", async () => {
    vi.mocked(listTasks).mockResolvedValue([task]);

    const response = await getTasks(
      new Request(
        "http://localhost/api/projects/project_1/tasks?status=TODO&priority=MEDIUM&q=review",
      ),
      projectContext,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual([serializeTask(task)]);
    expect(listTasks).toHaveBeenCalledWith(user.id, "project_1", {
      status: "TODO",
      priority: "MEDIUM",
      q: "review",
    });
  });

  it("returns not found for another user's project", async () => {
    vi.mocked(listTasks).mockRejectedValue(new ProjectNotFoundError());

    const response = await getTasks(
      new Request("http://localhost/api/projects/project_1/tasks"),
      projectContext,
    );
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
  });
});

describe("POST /api/projects/[id]/tasks", () => {
  it("rejects invalid JSON", async () => {
    const response = await createTaskRoute(
      jsonRequest("{not-json"),
      projectContext,
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("INVALID_JSON");
  });

  it("returns validation details", async () => {
    const response = await createTaskRoute(
      jsonRequest({ title: "" }),
      projectContext,
    );
    const body = await response.json();

    expect(response.status).toBe(422);
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "title" })]),
    );
  });

  it("creates a task for the owned project", async () => {
    vi.mocked(createTask).mockResolvedValue(task);

    const response = await createTaskRoute(
      jsonRequest({ title: "Review the PR" }),
      projectContext,
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data).toEqual(serializeTask(task));
    expect(createTask).toHaveBeenCalledWith(user.id, "project_1", {
      title: "Review the PR",
      status: "TODO",
      priority: "MEDIUM",
    });
  });

  it("returns not found for another user's project", async () => {
    vi.mocked(createTask).mockRejectedValue(new ProjectNotFoundError());

    const response = await createTaskRoute(
      jsonRequest({ title: "Review the PR" }),
      projectContext,
    );
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
  });
});

describe("PATCH /api/tasks/[id]", () => {
  it("returns not found for another user's task", async () => {
    vi.mocked(updateTask).mockRejectedValue(new TaskNotFoundError());

    const response = await updateTaskRoute(
      jsonRequest(
        { status: "DONE" },
        "PATCH",
        "http://localhost/api/tasks/task_1",
      ),
      taskContext,
    );
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
  });

  it("updates a task", async () => {
    const done = { ...task, status: "DONE" as const };
    vi.mocked(updateTask).mockResolvedValue(done);

    const response = await updateTaskRoute(
      jsonRequest(
        { status: "DONE" },
        "PATCH",
        "http://localhost/api/tasks/task_1",
      ),
      taskContext,
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual(serializeTask(done));
    expect(updateTask).toHaveBeenCalledWith(user.id, "task_1", {
      status: "DONE",
    });
  });
});

describe("DELETE /api/tasks/[id]", () => {
  it("deletes a task", async () => {
    vi.mocked(deleteTask).mockResolvedValue();

    const response = await deleteTaskRoute(
      new Request("http://localhost/api/tasks/task_1", { method: "DELETE" }),
      taskContext,
    );

    expect(response.status).toBe(204);
    expect(deleteTask).toHaveBeenCalledWith(user.id, "task_1");
  });
});
