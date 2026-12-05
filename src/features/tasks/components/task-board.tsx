"use client";

import { useEffect, useMemo, useState } from "react";
import { ListTodo, Plus, SearchX } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ApiClientError } from "@/lib/api-client";
import {
  selectFilteredTasks,
  useTaskBoardStore,
} from "@/stores/task-board-store";

import { createTask, deleteTask, updateTask } from "../client";
import { taskStatusLabels } from "../labels";
import type { CreateTaskInput, TaskStatus } from "../schemas";
import type { TaskSummary } from "../types";
import { TaskBoardFilters } from "./task-board-filters";
import { TaskCard } from "./task-card";
import { TaskForm } from "./task-form";

const columns: Array<{ status: TaskStatus; title: string }> = [
  { status: "TODO", title: taskStatusLabels.TODO },
  { status: "IN_PROGRESS", title: taskStatusLabels.IN_PROGRESS },
  { status: "DONE", title: taskStatusLabels.DONE },
];

type FormState =
  { mode: "create" } | { mode: "edit"; task: TaskSummary } | null;

interface TaskBoardProps {
  projectId: string;
  initialTasks: TaskSummary[];
}

function getErrorMessage(error: unknown) {
  return error instanceof ApiClientError
    ? error.message
    : "Something went wrong. Please try again.";
}

export function TaskBoard({ projectId, initialTasks }: TaskBoardProps) {
  const tasks = useTaskBoardStore((state) => state.tasks);
  const filters = useTaskBoardStore((state) => state.filters);
  const pendingTaskIds = useTaskBoardStore((state) => state.pendingTaskIds);
  const lastError = useTaskBoardStore((state) => state.lastError);
  const setTasks = useTaskBoardStore((state) => state.setTasks);
  const addTask = useTaskBoardStore((state) => state.addTask);
  const replaceTask = useTaskBoardStore((state) => state.replaceTask);
  const removeTask = useTaskBoardStore((state) => state.removeTask);
  const setStatusFilter = useTaskBoardStore((state) => state.setStatusFilter);
  const setPriorityFilter = useTaskBoardStore(
    (state) => state.setPriorityFilter,
  );
  const setQuery = useTaskBoardStore((state) => state.setQuery);
  const clearFilters = useTaskBoardStore((state) => state.clearFilters);
  const clearError = useTaskBoardStore((state) => state.clearError);
  const reset = useTaskBoardStore((state) => state.reset);
  const moveTask = useTaskBoardStore((state) => state.moveTask);

  const [formState, setFormState] = useState<FormState>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks, setTasks]);

  useEffect(
    () => () => {
      reset();
    },
    [reset],
  );

  const filteredTasks = useMemo(
    () => selectFilteredTasks({ tasks, filters }),
    [tasks, filters],
  );

  const errorMessage = error ?? lastError;

  function resetMessages() {
    setError(null);
    clearError();
  }

  function openCreateForm() {
    resetMessages();
    setConfirmingDeleteId(null);
    setFormState({ mode: "create" });
  }

  function openEditForm(task: TaskSummary) {
    resetMessages();
    setConfirmingDeleteId(null);
    setFormState({ mode: "edit", task });
  }

  async function handleCreate(values: CreateTaskInput) {
    resetMessages();
    setIsSubmitting(true);

    try {
      const created = await createTask(projectId, values);
      addTask(created);
      setFormState(null);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdate(task: TaskSummary, values: CreateTaskInput) {
    resetMessages();
    setIsSubmitting(true);
    setPendingTaskId(task.id);

    const optimisticTask: TaskSummary = {
      ...task,
      title: values.title,
      description: values.description ?? null,
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate ? values.dueDate.toISOString() : null,
      updatedAt: new Date().toISOString(),
    };

    replaceTask(optimisticTask);

    try {
      const updated = await updateTask(task.id, values);
      replaceTask(updated);
      setFormState(null);
    } catch (submitError) {
      replaceTask(task);
      setError(getErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
      setPendingTaskId(null);
    }
  }

  async function handleDelete(task: TaskSummary) {
    resetMessages();
    setPendingTaskId(task.id);
    setConfirmingDeleteId(null);

    const previousTasks = tasks;
    removeTask(task.id);

    try {
      await deleteTask(task.id);
    } catch (submitError) {
      setTasks(previousTasks);
      setError(getErrorMessage(submitError));
    } finally {
      setPendingTaskId(null);
    }
  }

  function handleSubmit(values: CreateTaskInput) {
    if (formState?.mode === "create") {
      return handleCreate(values);
    }

    if (formState?.mode === "edit") {
      return handleUpdate(formState.task, values);
    }

    return Promise.resolve();
  }

  function handleClearFilters() {
    resetMessages();
    clearFilters();
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Task board</h2>
          <p className="text-sm text-muted-foreground">
            Move tasks across columns, edit details, or add a new task.
          </p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus aria-hidden="true" />
          New task
        </Button>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      ) : null}

      {formState ? (
        <TaskForm
          key={formState.mode === "edit" ? formState.task.id : "create"}
          mode={formState.mode}
          initialTask={formState.mode === "edit" ? formState.task : undefined}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
          onCancel={() => setFormState(null)}
        />
      ) : null}

      <TaskBoardFilters
        query={filters.query}
        status={filters.status}
        priority={filters.priority}
        resultCount={filteredTasks.length}
        totalCount={tasks.length}
        onQueryChange={(value) => {
          resetMessages();
          setQuery(value);
        }}
        onStatusChange={(value) => {
          resetMessages();
          setStatusFilter(value);
        }}
        onPriorityChange={(value) => {
          resetMessages();
          setPriorityFilter(value);
        }}
        onClear={handleClearFilters}
      />

      {tasks.length === 0 ? (
        <EmptyState
          icon={<ListTodo className="size-5" aria-hidden="true" />}
          title="No tasks yet"
          description="Create the first task for this project and move it across the board."
          action={
            <Button onClick={openCreateForm}>Create your first task</Button>
          }
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={<SearchX className="size-5" aria-hidden="true" />}
          title="No tasks match"
          description="Try a different search term or clear the filters to see the whole board."
          action={
            <Button variant="outline" onClick={handleClearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(
              (task) => task.status === column.status,
            );

            return (
              <section
                key={column.status}
                aria-labelledby={`column-${column.status}`}
                className="space-y-3 rounded-xl border border-border bg-muted/20 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3
                    id={`column-${column.status}`}
                    className="text-sm font-semibold"
                  >
                    {column.title}
                  </h3>
                  <Badge variant="secondary">{columnTasks.length}</Badge>
                </div>

                {columnTasks.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
                    No tasks here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isPending={
                          Boolean(pendingTaskIds[task.id]) ||
                          pendingTaskId === task.id
                        }
                        isConfirmingDelete={confirmingDeleteId === task.id}
                        onEdit={() => openEditForm(task)}
                        onDelete={() => {
                          resetMessages();
                          setConfirmingDeleteId(task.id);
                        }}
                        onConfirmDelete={() => {
                          void handleDelete(task);
                        }}
                        onCancelDelete={() => setConfirmingDeleteId(null)}
                        onMove={(status) => {
                          resetMessages();
                          void moveTask(task.id, status);
                        }}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
