"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

import type { ProjectSummary } from "../types";

interface ProjectCardProps {
  project: ProjectSummary;
  isPending: boolean;
  isConfirmingDelete: boolean;
  onRename: () => void;
  onDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function ProjectCard({
  project,
  isPending,
  isConfirmingDelete,
  onRename,
  onDelete,
  onConfirmDelete,
  onCancelDelete,
}: ProjectCardProps) {
  return (
    <Card data-testid="project-card" className="flex h-full flex-col">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-xl">
              <Link
                href={`/projects/${project.id}`}
                className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                {project.name}
              </Link>
            </CardTitle>
            <CardDescription className="line-clamp-2">
              {project.description || "No description yet."}
            </CardDescription>
          </div>
          <Badge variant="outline" className="shrink-0">
            Project
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="mt-auto space-y-4">
        <p className="text-xs text-muted-foreground">
          Updated {formatUpdatedAt(project.updatedAt)}
        </p>

        {isPending ? (
          <div
            role="status"
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Spinner />
            Saving...
          </div>
        ) : isConfirmingDelete ? (
          <div className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <p className="text-sm text-destructive">
              Delete this project? Its tasks will also be deleted.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={onConfirmDelete}
              >
                Delete project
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
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onRename}
            >
              Rename
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={onDelete}
            >
              Delete
            </Button>
            <Link
              href={`/projects/${project.id}`}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "ml-auto",
              )}
            >
              Open
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
