"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ProjectFilterProps {
  value: string;
  onChange: (value: string) => void;
  resultCount: number;
  totalCount: number;
}

export function ProjectFilter({
  value,
  onChange,
  resultCount,
  totalCount,
}: ProjectFilterProps) {
  const isFiltering = value.trim().length > 0;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card/60 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Filter projects..."
          aria-label="Filter projects"
          className="pr-10 pl-9"
        />
        {value ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-0 right-0"
            onClick={() => onChange("")}
            aria-label="Clear project filter"
          >
            <X aria-hidden="true" />
          </Button>
        ) : null}
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {isFiltering
          ? `Showing ${resultCount} of ${totalCount} projects`
          : `${totalCount} ${totalCount === 1 ? "project" : "projects"}`}
      </p>
    </div>
  );
}
