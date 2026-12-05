import type { Project } from "@/generated/prisma/client";

import type { ProjectDetail, ProjectSummary } from "./types";

export function toProjectSummary(project: Project): ProjectSummary {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    ownerId: project.ownerId,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

export function toProjectDetail(
  project: Project & { _count: { tasks: number } },
): ProjectDetail {
  return {
    ...toProjectSummary(project),
    taskCount: project._count.tasks,
  };
}
