"use client";

import { FolderPlus, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

interface ProjectEmptyStateProps {
  hasProjects: boolean;
  onCreate: () => void;
  onClearFilter: () => void;
}

export function ProjectEmptyState({
  hasProjects,
  onCreate,
  onClearFilter,
}: ProjectEmptyStateProps) {
  if (!hasProjects) {
    return (
      <EmptyState
        icon={<FolderPlus className="size-5" aria-hidden="true" />}
        title="No projects yet"
        description="Create your first project to start organising tasks and tracking progress."
        action={<Button onClick={onCreate}>Create your first project</Button>}
      />
    );
  }

  return (
    <EmptyState
      icon={<SearchX className="size-5" aria-hidden="true" />}
      title="No matching projects"
      description="Try a different search term or clear the filter to see all projects."
      action={
        <Button variant="outline" onClick={onClearFilter}>
          Clear filter
        </Button>
      }
    />
  );
}
