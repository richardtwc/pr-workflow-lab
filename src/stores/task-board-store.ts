import { create } from "zustand";

import type { TaskPriority, TaskStatus } from "@/features/tasks/schemas";
import type { TaskSummary } from "@/features/tasks/types";
import { updateTask } from "@/features/tasks/client";
import { ApiClientError } from "@/lib/api-client";

export type TaskStatusFilter = TaskStatus | "ALL";
export type TaskPriorityFilter = TaskPriority | "ALL";

export interface TaskFilters {
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
  query: string;
}

export interface TaskBoardState {
  tasks: TaskSummary[];
  filters: TaskFilters;
  pendingTaskIds: Record<string, true>;
  lastError: string | null;
  setTasks: (tasks: TaskSummary[]) => void;
  addTask: (task: TaskSummary) => void;
  replaceTask: (task: TaskSummary) => void;
  removeTask: (taskId: string) => void;
  setStatusFilter: (status: TaskStatusFilter) => void;
  setPriorityFilter: (priority: TaskPriorityFilter) => void;
  setQuery: (query: string) => void;
  clearFilters: () => void;
  clearError: () => void;
  reset: () => void;
  moveTask: (taskId: string, status: TaskStatus) => Promise<boolean>;
}

export const defaultTaskFilters: TaskFilters = {
  status: "ALL",
  priority: "ALL",
  query: "",
};

function withoutPending(pendingTaskIds: Record<string, true>, taskId: string) {
  const next = { ...pendingTaskIds };
  delete next[taskId];
  return next;
}

function getErrorMessage(error: unknown) {
  return error instanceof ApiClientError
    ? error.message
    : "Could not move the task. Please try again.";
}

export const useTaskBoardStore = create<TaskBoardState>((set, get) => ({
  tasks: [],
  filters: { ...defaultTaskFilters },
  pendingTaskIds: {},
  lastError: null,

  setTasks: (tasks) =>
    set({
      tasks,
      pendingTaskIds: {},
      lastError: null,
    }),

  addTask: (task) =>
    set((state) => ({
      tasks: [task, ...state.tasks],
    })),

  replaceTask: (task) =>
    set((state) => ({
      tasks: state.tasks.map((item) => (item.id === task.id ? task : item)),
    })),

  removeTask: (taskId) =>
    set((state) => ({
      tasks: state.tasks.filter((item) => item.id !== taskId),
    })),

  setStatusFilter: (status) =>
    set((state) => ({
      filters: { ...state.filters, status },
    })),

  setPriorityFilter: (priority) =>
    set((state) => ({
      filters: { ...state.filters, priority },
    })),

  setQuery: (query) =>
    set((state) => ({
      filters: { ...state.filters, query },
    })),

  clearFilters: () =>
    set({
      filters: { ...defaultTaskFilters },
    }),

  clearError: () =>
    set({
      lastError: null,
    }),

  reset: () =>
    set({
      tasks: [],
      filters: { ...defaultTaskFilters },
      pendingTaskIds: {},
      lastError: null,
    }),

  moveTask: async (taskId, status) => {
    const currentTask = get().tasks.find((task) => task.id === taskId);

    if (!currentTask || currentTask.status === status) {
      return true;
    }

    if (get().pendingTaskIds[taskId]) {
      return false;
    }

    const previousTask = currentTask;
    const optimisticUpdatedAt = new Date().toISOString();

    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId
          ? { ...task, status, updatedAt: optimisticUpdatedAt }
          : task,
      ),
      pendingTaskIds: { ...state.pendingTaskIds, [taskId]: true },
      lastError: null,
    }));

    try {
      const updated = await updateTask(taskId, { status });

      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === taskId ? updated : task)),
        pendingTaskIds: withoutPending(state.pendingTaskIds, taskId),
      }));

      return true;
    } catch (error) {
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === taskId ? previousTask : task,
        ),
        pendingTaskIds: withoutPending(state.pendingTaskIds, taskId),
        lastError: getErrorMessage(error),
      }));

      return false;
    }
  },
}));

export function selectFilteredTasks(
  state: Pick<TaskBoardState, "tasks" | "filters">,
) {
  const query = state.filters.query.trim().toLowerCase();

  return state.tasks.filter((task) => {
    if (
      state.filters.status !== "ALL" &&
      task.status !== state.filters.status
    ) {
      return false;
    }

    if (
      state.filters.priority !== "ALL" &&
      task.priority !== state.filters.priority
    ) {
      return false;
    }

    if (
      query &&
      !`${task.title} ${task.description ?? ""}`.toLowerCase().includes(query)
    ) {
      return false;
    }

    return true;
  });
}
