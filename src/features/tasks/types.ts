import type { TaskPriority, TaskStatus } from "./schemas";

export interface TaskSummary {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  projectId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}
