import { prisma } from "@/lib/db";

import type { CreateProjectInput, UpdateProjectInput } from "./schemas";

export class ProjectNotFoundError extends Error {
  constructor() {
    super("Project not found");
    this.name = "ProjectNotFoundError";
  }
}

export class ProjectNameConflictError extends Error {
  constructor() {
    super("A project with that name already exists");
    this.name = "ProjectNameConflictError";
  }
}

function normalizeDescription(value: string | null | undefined) {
  return value === "" ? null : value;
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export function listProjects(ownerId: string) {
  return prisma.project.findMany({
    where: { ownerId },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getProject(ownerId: string, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId },
    include: {
      _count: {
        select: { tasks: true },
      },
    },
  });

  if (!project) {
    throw new ProjectNotFoundError();
  }

  return project;
}

export async function createProject(
  ownerId: string,
  input: CreateProjectInput,
) {
  try {
    return await prisma.project.create({
      data: {
        ownerId,
        name: input.name,
        description: normalizeDescription(input.description),
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new ProjectNameConflictError();
    }

    throw error;
  }
}

export async function updateProject(
  ownerId: string,
  projectId: string,
  input: UpdateProjectInput,
) {
  try {
    const result = await prisma.project.updateMany({
      where: { id: projectId, ownerId },
      data: {
        ...(input.name === undefined ? {} : { name: input.name }),
        ...(input.description === undefined
          ? {}
          : { description: normalizeDescription(input.description) }),
      },
    });

    if (result.count === 0) {
      throw new ProjectNotFoundError();
    }

    return await prisma.project.findUniqueOrThrow({
      where: { id: projectId },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new ProjectNameConflictError();
    }

    throw error;
  }
}

export async function deleteProject(ownerId: string, projectId: string) {
  const result = await prisma.project.deleteMany({
    where: { id: projectId, ownerId },
  });

  if (result.count === 0) {
    throw new ProjectNotFoundError();
  }
}
