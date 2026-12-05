import { apiFetch } from "@/lib/api-client";

import type { CreateTaskInput, UpdateTaskInput } from "./schemas";
import type { TaskSummary } from "./types";

export function createTask(projectId: string, input: CreateTaskInput) {
  return apiFetch<TaskSummary>(
    `/api/projects/${encodeURIComponent(projectId)}/tasks`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export function updateTask(id: string, input: UpdateTaskInput) {
  return apiFetch<TaskSummary>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteTask(id: string) {
  return apiFetch<void>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
