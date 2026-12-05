// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/tasks/client", () => ({
  updateTask: vi.fn(),
}));

import { updateTask } from "@/features/tasks/client";
import type { TaskSummary } from "@/features/tasks/types";
import { ApiClientError } from "@/lib/api-client";
import {
  defaultTaskFilters,
  selectFilteredTasks,
  useTaskBoardStore,
} from "@/stores/task-board-store";

const timestamp = "2026-12-01T00:00:00.000Z";

const reviewTask: TaskSummary = {
  id: "task_1",
  title: "Review the PR",
  description: "Check the diff",
  status: "TODO",
  priority: "HIGH",
  dueDate: null,
  projectId: "project_1",
  createdById: "user_1",
  createdAt: timestamp,
  updatedAt: timestamp,
};

const shipTask: TaskSummary = {
  id: "task_2",
  title: "Ship the release",
  description: null,
  status: "DONE",
  priority: "LOW",
  dueDate: null,
  projectId: "project_1",
  createdById: "user_1",
  createdAt: timestamp,
  updatedAt: timestamp,
};

beforeEach(() => {
  vi.clearAllMocks();
  useTaskBoardStore.getState().reset();
});

describe("task board filters", () => {
  it("filters by status, priority, and text", () => {
    const store = useTaskBoardStore.getState();
    store.setTasks([reviewTask, shipTask]);

    store.setStatusFilter("DONE");
    expect(
      selectFilteredTasks(useTaskBoardStore.getState()).map((task) => task.id),
    ).toEqual(["task_2"]);

    store.setStatusFilter("ALL");
    store.setPriorityFilter("HIGH");
    expect(
      selectFilteredTasks(useTaskBoardStore.getState()).map((task) => task.id),
    ).toEqual(["task_1"]);

    store.setPriorityFilter("ALL");
    store.setQuery("ship");
    expect(
      selectFilteredTasks(useTaskBoardStore.getState()).map((task) => task.id),
    ).toEqual(["task_2"]);
  });

  it("clears every filter", () => {
    const store = useTaskBoardStore.getState();
    store.setTasks([reviewTask, shipTask]);
    store.setStatusFilter("DONE");
    store.setPriorityFilter("LOW");
    store.setQuery("ship");

    useTaskBoardStore.getState().clearFilters();

    expect(useTaskBoardStore.getState().filters).toEqual(defaultTaskFilters);
    expect(selectFilteredTasks(useTaskBoardStore.getState())).toHaveLength(2);
  });
});

describe("task collection actions", () => {
  it("adds, replaces, and removes tasks", () => {
    const store = useTaskBoardStore.getState();
    store.setTasks([reviewTask]);

    store.addTask(shipTask);
    expect(useTaskBoardStore.getState().tasks.map((task) => task.id)).toEqual([
      "task_2",
      "task_1",
    ]);

    store.replaceTask({ ...reviewTask, title: "Reviewed the PR" });
    expect(
      useTaskBoardStore.getState().tasks.find((task) => task.id === "task_1")
        ?.title,
    ).toBe("Reviewed the PR");

    store.removeTask("task_1");
    expect(useTaskBoardStore.getState().tasks).toEqual([shipTask]);
  });
});

describe("moveTask", () => {
  it("optimistically moves a task and keeps the API result", async () => {
    const updated: TaskSummary = {
      ...reviewTask,
      status: "DONE",
      updatedAt: "2026-12-02T00:00:00.000Z",
    };
    vi.mocked(updateTask).mockResolvedValue(updated);

    useTaskBoardStore.getState().setTasks([reviewTask]);

    const move = useTaskBoardStore.getState().moveTask("task_1", "DONE");

    expect(useTaskBoardStore.getState().tasks[0]?.status).toBe("DONE");
    expect(useTaskBoardStore.getState().pendingTaskIds["task_1"]).toBe(true);

    await expect(move).resolves.toBe(true);

    expect(useTaskBoardStore.getState().tasks[0]).toEqual(updated);
    expect(
      useTaskBoardStore.getState().pendingTaskIds["task_1"],
    ).toBeUndefined();
    expect(useTaskBoardStore.getState().lastError).toBeNull();
    expect(updateTask).toHaveBeenCalledWith("task_1", { status: "DONE" });
  });

  it("rolls back and records the error when the API fails", async () => {
    vi.mocked(updateTask).mockRejectedValue(
      new ApiClientError("Could not move the task.", 500),
    );

    useTaskBoardStore.getState().setTasks([reviewTask]);

    const move = useTaskBoardStore.getState().moveTask("task_1", "DONE");

    expect(useTaskBoardStore.getState().tasks[0]?.status).toBe("DONE");

    await expect(move).resolves.toBe(false);

    expect(useTaskBoardStore.getState().tasks[0]).toEqual(reviewTask);
    expect(
      useTaskBoardStore.getState().pendingTaskIds["task_1"],
    ).toBeUndefined();
    expect(useTaskBoardStore.getState().lastError).toBe(
      "Could not move the task.",
    );
  });

  it("does nothing when the status is unchanged or the task is missing", async () => {
    useTaskBoardStore.getState().setTasks([reviewTask]);

    await expect(
      useTaskBoardStore.getState().moveTask("task_1", "TODO"),
    ).resolves.toBe(true);
    await expect(
      useTaskBoardStore.getState().moveTask("missing", "DONE"),
    ).resolves.toBe(true);

    expect(updateTask).not.toHaveBeenCalled();
  });

  it("ignores a second move while the task is pending", async () => {
    useTaskBoardStore.getState().setTasks([reviewTask]);
    useTaskBoardStore.setState({
      pendingTaskIds: { task_1: true },
    });

    await expect(
      useTaskBoardStore.getState().moveTask("task_1", "DONE"),
    ).resolves.toBe(false);

    expect(updateTask).not.toHaveBeenCalled();
  });
});

describe("reset", () => {
  it("clears tasks, filters, pending state, and errors", () => {
    const store = useTaskBoardStore.getState();
    store.setTasks([reviewTask]);
    store.setStatusFilter("DONE");
    store.setPriorityFilter("HIGH");
    store.setQuery("review");
    useTaskBoardStore.setState({
      pendingTaskIds: { task_1: true },
      lastError: "Something went wrong",
    });

    useTaskBoardStore.getState().reset();

    expect(useTaskBoardStore.getState().tasks).toEqual([]);
    expect(useTaskBoardStore.getState().filters).toEqual(defaultTaskFilters);
    expect(useTaskBoardStore.getState().pendingTaskIds).toEqual({});
    expect(useTaskBoardStore.getState().lastError).toBeNull();
  });
});
