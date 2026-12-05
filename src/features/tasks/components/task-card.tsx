"use client";

import { CalendarDays, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";

import { taskPriorityLabels, taskStatusLabels } from "../labels";
import { taskStatuses, type TaskPriority, type TaskStatus } from "../schemas";
import type { TaskSummary } from "../types";

const priorityVariants: Record<
  TaskPriority,
  "outline" | "secondary" | "warning"
> = {
  LOW: "outline",
  MEDIUM: "secondary",
  HIGH: "warning",
};

interface TaskCardProps {
  task: TaskSummary;
  isPending: boolean;
  isConfirmingDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  onMove: (status: TaskStatus) => void;
}

function formatDueDate(value: string | null) {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function TaskCard({
  task,
  isPending,
  isConfirmingDelete,
  onEdit,
  onDelete,
  onConfirmDelete,
  onCancelDelete,
  onMove,
}: TaskCardProps) {
  const dueDateLabel = formatDueDate(task.dueDate);

  return (
    <Card data-testid="task-card">
      <CardHeader className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug break-words">
            {task.title}
          </CardTitle>
          <Badge variant={priorityVariants[task.priority]} className="shrink-0">
            {taskPriorityLabels[task.priority]}
          </Badge>
        </div>

        {task.description ? (
          <p className="line-clamp-3 text-sm text-muted-foreground">
            {task.description}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {dueDateLabel ? (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {dueDateLabel}
            </span>
          ) : (
            <span>No due date</span>
          )}
          {isPending ? (
            <span role="status" className="inline-flex items-center gap-1">
              <Spinner className="size-3" />
              Moving...
            </span>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="space-y-3 p-4 pt-0">
        {isConfirmingDelete ? (
          <div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <p className="text-sm text-destructive">Delete this task?</p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={onConfirmDelete}
              >
                Delete task
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onCancelDelete}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Select
              aria-label={`Move ${task.title}`}
              value={task.status}
              onChange={(event) => onMove(event.target.value as TaskStatus)}
              disabled={isPending}
            >
              {taskStatuses.map((value) => (
                <option key={value} value={value}>
                  {taskStatusLabels[value]}
                </option>
              ))}
            </Select>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onEdit}
                disabled={isPending}
              >
                <Pencil aria-hidden="true" />
                Edit
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={onDelete}
                disabled={isPending}
              >
                <Trash2 aria-hidden="true" />
                Delete
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
