import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ListChecks } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { projectIdSchema } from "@/features/projects/schemas";
import { getProject, ProjectNotFoundError } from "@/features/projects/service";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Project",
};

export const dynamic = "force-dynamic";

type ProjectPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  const user = await requireUser();
  const { id } = await params;
  const parsedId = projectIdSchema.safeParse(id);

  if (!parsedId.success) {
    notFound();
  }

  const project = await getProject(user.id, parsedId.data).catch(
    (error: unknown) => {
      if (error instanceof ProjectNotFoundError) {
        notFound();
      }

      throw error;
    },
  );

  return (
    <div className="space-y-8">
      <Link
        href="/dashboard"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "-ml-3 w-fit text-muted-foreground",
        )}
      >
        <ArrowLeft aria-hidden="true" />
        Back to dashboard
      </Link>

      <header className="space-y-3">
        <Badge variant="outline">Project</Badge>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            {project.name}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            {project.description || "No description yet."}
          </p>
          <p className="text-xs text-muted-foreground">
            {project._count.tasks}{" "}
            {project._count.tasks === 1 ? "task" : "tasks"} in this project
          </p>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Task board</CardTitle>
          <CardDescription>
            The interactive board, optimistic task state, and task forms land in
            S5 and S6.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={<ListChecks className="size-5" aria-hidden="true" />}
            title="Task board coming next"
            description="The project shell and task counts are ready. The board columns and task CRUD UI are the next slice."
            action={
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                )}
              >
                Back to projects
              </Link>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
