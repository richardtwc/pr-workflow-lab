import { apiFetch } from "@/lib/api-client";

import type { CreateProjectInput, UpdateProjectInput } from "./schemas";
import type { ProjectSummary } from "./types";

export function createProject(input: CreateProjectInput) {
  return apiFetch<ProjectSummary>("/api/projects", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateProject(id: string, input: UpdateProjectInput) {
  return apiFetch<ProjectSummary>(`/api/projects/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteProject(id: string) {
  return apiFetch<void>(`/api/projects/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
