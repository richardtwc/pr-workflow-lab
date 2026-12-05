"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

import { taskPriorityLabels, taskStatusLabels } from "../labels";
import {
  createTaskSchema,
  taskPriorities,
  taskStatuses,
  type CreateTaskInput,
  type TaskPriority,
  type TaskStatus,
} from "../schemas";
import type { TaskSummary } from "../types";

type FieldErrors = Partial<
  Record<"title" | "description" | "status" | "priority" | "dueDate", string>
>;

interface TaskFormProps {
  mode: "create" | "edit";
  initialTask?: TaskSummary;
  isSubmitting: boolean;
  onSubmit: (values: CreateTaskInput) => Promise<void> | void;
  onCancel: () => void;
}

function toDateInputValue(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

export function TaskForm({
  mode,
  initialTask,
  isSubmitting,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [description, setDescription] = useState(
    initialTask?.description ?? "",
  );
  const [status, setStatus] = useState<TaskStatus>(
    initialTask?.status ?? "TODO",
  );
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? "MEDIUM",
  );
  const [dueDate, setDueDate] = useState(
    toDateInputValue(initialTask?.dueDate),
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = createTaskSchema.safeParse({
      title,
      description,
      status,
      priority,
      dueDate: dueDate ? `${dueDate}T00:00:00.000Z` : null,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if (
          field === "title" ||
          field === "description" ||
          field === "status" ||
          field === "priority" ||
          field === "dueDate"
        ) {
          nextErrors[field] = issue.message;
        }
      }

      setErrors(nextErrors);
      return;
    }

    setErrors({});
    await onSubmit(parsed.data);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">
          {mode === "create" ? "New task" : "Edit task"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {mode === "create"
            ? "Add a task to this project's board."
            : "Update the task details or move it to another column."}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="task-title">Title</Label>
        <Input
          id="task-title"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={120}
          aria-required="true"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "task-title-error" : undefined}
          autoFocus
        />
        {errors.title ? (
          <p id="task-title-error" className="text-sm text-destructive">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="task-description">Description</Label>
        <Textarea
          id="task-description"
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={1000}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? "task-description-error" : undefined
          }
        />
        {errors.description ? (
          <p id="task-description-error" className="text-sm text-destructive">
            {errors.description}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="task-status">Status</Label>
          <Select
            id="task-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as TaskStatus)}
            aria-invalid={Boolean(errors.status)}
          >
            {taskStatuses.map((value) => (
              <option key={value} value={value}>
                {taskStatusLabels[value]}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-priority">Priority</Label>
          <Select
            id="task-priority"
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as TaskPriority)
            }
            aria-invalid={Boolean(errors.priority)}
          >
            {taskPriorities.map((value) => (
              <option key={value} value={value}>
                {taskPriorityLabels[value]}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-due-date">Due date</Label>
          <Input
            id="task-due-date"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={
              errors.dueDate ? "task-due-date-error" : undefined
            }
          />
          {errors.dueDate ? (
            <p id="task-due-date-error" className="text-sm text-destructive">
              {errors.dueDate}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : null}
          {isSubmitting
            ? "Saving..."
            : mode === "create"
              ? "Create task"
              : "Save changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
