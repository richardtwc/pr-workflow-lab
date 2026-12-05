import { prisma } from "@/lib/db";

import { ProjectNotFoundError } from "@/features/projects/service";

import type { CreateTaskInput, TaskFilters, UpdateTaskInput } from "./schemas";

export class TaskNotFoundError extends Error {
  constructor() {
    super("Task not found");
    this.name = "TaskNotFoundError";
  }
}

function normalizeDescription(value: string | null | undefined) {
  return value === "" ? null : value;
}

async function assertProjectOwned(ownerId: string, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId },
    select: { id: true },
  });

  if (!project) {
    throw new ProjectNotFoundError();
  }
}

export async function listTasks(
  ownerId: string,
  projectId: string,
  filters: TaskFilters,
) {
  await assertProjectOwned(ownerId, projectId);

  const query = filters.q?.trim();

  return prisma.task.findMany({
    where: {
      projectId,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.priority ? { priority: filters.priority } : {}),
      ...(query
        ? {
            OR: [
              { title: { contains: query, mode: "insensitive" as const } },
              {
                description: {
                  contains: query,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
}

export async function createTask(
  ownerId: string,
  projectId: string,
  input: CreateTaskInput,
) {
  await assertProjectOwned(ownerId, projectId);

  return prisma.task.create({
    data: {
      projectId,
      createdById: ownerId,
      title: input.title,
      description: normalizeDescription(input.description),
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate ?? null,
    },
  });
}

export async function updateTask(
  ownerId: string,
  taskId: string,
  input: UpdateTaskInput,
) {
  const result = await prisma.task.updateMany({
    where: {
      id: taskId,
      project: { ownerId },
    },
    data: {
      ...(input.title === undefined ? {} : { title: input.title }),
      ...(input.description === undefined
        ? {}
        : { description: normalizeDescription(input.description) }),
      ...(input.status === undefined ? {} : { status: input.status }),
      ...(input.priority === undefined ? {} : { priority: input.priority }),
      ...(input.dueDate === undefined ? {} : { dueDate: input.dueDate }),
    },
  });

  if (result.count === 0) {
    throw new TaskNotFoundError();
  }

  return prisma.task.findUniqueOrThrow({
    where: { id: taskId },
  });
}

export async function deleteTask(ownerId: string, taskId: string) {
  const result = await prisma.task.deleteMany({
    where: {
      id: taskId,
      project: { ownerId },
    },
  });

  if (result.count === 0) {
    throw new TaskNotFoundError();
  }
}
