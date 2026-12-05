import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/tasks/client", () => ({
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

import { TaskBoard } from "@/features/tasks/components/task-board";
import { createTask, deleteTask, updateTask } from "@/features/tasks/client";
import type { TaskSummary } from "@/features/tasks/types";
import { ApiClientError } from "@/lib/api-client";
import { useTaskBoardStore } from "@/stores/task-board-store";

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

describe("TaskBoard", () => {
  it("renders tasks in their status columns", async () => {
    render(
      <TaskBoard projectId="project_1" initialTasks={[reviewTask, shipTask]} />,
    );

    await screen.findByText("Review the PR");

    const todoColumn = screen.getByRole("region", { name: "To do" });
    const doneColumn = screen.getByRole("region", { name: "Done" });

    expect(within(todoColumn).getByText("Review the PR")).toBeInTheDocument();
    expect(
      within(doneColumn).getByText("Ship the release"),
    ).toBeInTheDocument();
    expect(screen.getByText("2 tasks")).toBeInTheDocument();
  });

  it("filters tasks and clears the filters", async () => {
    const user = userEvent.setup();

    render(
      <TaskBoard projectId="project_1" initialTasks={[reviewTask, shipTask]} />,
    );

    await screen.findByText("Review the PR");

    await user.type(
      screen.getByRole("searchbox", { name: "Filter tasks" }),
      "ship",
    );

    expect(screen.queryByText("Review the PR")).not.toBeInTheDocument();
    expect(screen.getByText("Ship the release")).toBeInTheDocument();
    expect(screen.getByText("Showing 1 of 2 tasks")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(await screen.findByText("Review the PR")).toBeInTheDocument();
    expect(screen.getByText("Ship the release")).toBeInTheDocument();
  });

  it("creates a task and adds it to the board", async () => {
    const user = userEvent.setup();
    const created: TaskSummary = {
      ...reviewTask,
      id: "task_3",
      title: "Draft release notes",
      description: "",
    };
    vi.mocked(createTask).mockResolvedValue(created);

    render(<TaskBoard projectId="project_1" initialTasks={[reviewTask]} />);

    await screen.findByText("Review the PR");
    await user.click(screen.getByRole("button", { name: "New task" }));
    await user.type(screen.getByLabelText("Title"), "Draft release notes");
    await user.click(screen.getByRole("button", { name: "Create task" }));

    await waitFor(() =>
      expect(createTask).toHaveBeenCalledWith("project_1", {
        title: "Draft release notes",
        description: "",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: null,
      }),
    );

    expect(await screen.findByText("Draft release notes")).toBeInTheDocument();
  });

  it("validates a new task before calling the API", async () => {
    const user = userEvent.setup();

    render(<TaskBoard projectId="project_1" initialTasks={[reviewTask]} />);

    await screen.findByText("Review the PR");
    await user.click(screen.getByRole("button", { name: "New task" }));
    await user.click(screen.getByRole("button", { name: "Create task" }));

    expect(screen.getByText("Title is required.")).toBeInTheDocument();
    expect(createTask).not.toHaveBeenCalled();
  });

  it("edits a task and keeps the API result", async () => {
    const user = userEvent.setup();
    vi.mocked(updateTask).mockResolvedValue({
      ...reviewTask,
      title: "Review the diff",
    });

    render(<TaskBoard projectId="project_1" initialTasks={[reviewTask]} />);

    await screen.findByText("Review the PR");
    await user.click(screen.getByRole("button", { name: "Edit" }));
    const titleInput = screen.getByLabelText("Title");
    await user.clear(titleInput);
    await user.type(titleInput, "Review the diff");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(updateTask).toHaveBeenCalledWith("task_1", {
        title: "Review the diff",
        description: "Check the diff",
        status: "TODO",
        priority: "HIGH",
        dueDate: null,
      }),
    );

    expect(await screen.findByText("Review the diff")).toBeInTheDocument();
  });

  it("moves a task optimistically and keeps the API result", async () => {
    const user = userEvent.setup();
    vi.mocked(updateTask).mockResolvedValue({
      ...reviewTask,
      status: "DONE",
    });

    render(<TaskBoard projectId="project_1" initialTasks={[reviewTask]} />);

    await screen.findByText("Review the PR");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Move Review the PR" }),
      "DONE",
    );

    await waitFor(() =>
      expect(updateTask).toHaveBeenCalledWith("task_1", { status: "DONE" }),
    );

    await waitFor(() => {
      const doneColumn = screen.getByRole("region", { name: "Done" });
      expect(within(doneColumn).getByText("Review the PR")).toBeInTheDocument();
    });
  });

  it("shows the error and rolls back when a move fails", async () => {
    const user = userEvent.setup();
    vi.mocked(updateTask).mockRejectedValue(
      new ApiClientError("Could not move the task.", 500),
    );

    render(<TaskBoard projectId="project_1" initialTasks={[reviewTask]} />);

    await screen.findByText("Review the PR");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Move Review the PR" }),
      "DONE",
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not move the task.",
    );

    const todoColumn = screen.getByRole("region", { name: "To do" });
    expect(within(todoColumn).getByText("Review the PR")).toBeInTheDocument();
  });

  it("deletes a task after confirmation", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteTask).mockResolvedValue();

    render(<TaskBoard projectId="project_1" initialTasks={[reviewTask]} />);

    await screen.findByText("Review the PR");
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Delete task" }));

    await waitFor(() => expect(deleteTask).toHaveBeenCalledWith("task_1"));
    await waitFor(() =>
      expect(screen.queryByText("Review the PR")).not.toBeInTheDocument(),
    );
  });

  it("offers task creation from the empty state", async () => {
    const user = userEvent.setup();

    render(<TaskBoard projectId="project_1" initialTasks={[]} />);

    expect(screen.getByText("No tasks yet")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Create your first task" }),
    );

    expect(screen.getByLabelText("Title")).toBeInTheDocument();
  });
});
