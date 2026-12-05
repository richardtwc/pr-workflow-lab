import { apiFetch } from "@/lib/api-client";

import type { UpdateTaskInput } from "./schemas";
import type { TaskSummary } from "./types";

export function updateTask(id: string, input: UpdateTaskInput) {
  return apiFetch<TaskSummary>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}
