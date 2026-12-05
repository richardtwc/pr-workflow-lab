"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

import { taskPriorities, taskStatuses } from "../schemas";
import { taskPriorityLabels, taskStatusLabels } from "../labels";
import type {
  TaskPriorityFilter,
  TaskStatusFilter,
} from "@/stores/task-board-store";

interface TaskBoardFiltersProps {
  query: string;
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
  resultCount: number;
  totalCount: number;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: TaskStatusFilter) => void;
  onPriorityChange: (value: TaskPriorityFilter) => void;
  onClear: () => void;
}

export function TaskBoardFilters({
  query,
  status,
  priority,
  resultCount,
  totalCount,
  onQueryChange,
  onStatusChange,
  onPriorityChange,
  onClear,
}: TaskBoardFiltersProps) {
  const hasFilters =
    query.trim().length > 0 || status !== "ALL" || priority !== "ALL";

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card/60 p-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Filter tasks..."
            aria-label="Filter tasks"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(event) =>
              onStatusChange(event.target.value as TaskStatusFilter)
            }
            className="w-auto min-w-36"
          >
            <option value="ALL">All statuses</option>
            {taskStatuses.map((value) => (
              <option key={value} value={value}>
                {taskStatusLabels[value]}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by priority"
            value={priority}
            onChange={(event) =>
              onPriorityChange(event.target.value as TaskPriorityFilter)
            }
            className="w-auto min-w-36"
          >
            <option value="ALL">All priorities</option>
            {taskPriorities.map((value) => (
              <option key={value} value={value}>
                {taskPriorityLabels[value]}
              </option>
            ))}
          </Select>

          {hasFilters ? (
            <Button type="button" variant="outline" onClick={onClear}>
              <X aria-hidden="true" />
              Clear
            </Button>
          ) : null}
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {hasFilters
          ? `Showing ${resultCount} of ${totalCount} tasks`
          : `${totalCount} ${totalCount === 1 ? "task" : "tasks"}`}
      </p>
    </div>
  );
}
