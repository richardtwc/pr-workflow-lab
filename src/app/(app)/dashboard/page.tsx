import type { Metadata } from "next";
import Link from "next/link";
import { Folder, Plus } from "lucide-react";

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
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <Badge variant="outline">Auth and project data land in S3 / R5</Badge>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            This protected shell is ready for Clerk session checks and the first
            Prisma-backed project query. The project list, create flow, and
            project detail shell arrive in R5.
          </p>
        </div>
      </header>

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1">
            <CardTitle>Your projects</CardTitle>
            <CardDescription>
              Projects are owned by the signed-in Clerk user.
            </CardDescription>
          </div>
          <span
            className={cn(
              buttonVariants({ size: "sm" }),
              "pointer-events-none opacity-60",
            )}
            aria-disabled="true"
          >
            <Plus aria-hidden="true" />
            New project
          </span>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={<Folder className="size-5" aria-hidden="true" />}
            title="No projects yet"
            description="The real empty state, create dialog, and project cards arrive with the projects UI PR."
            action={
              <Link
                href={siteConfig.links.workflow}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                )}
              >
                Review the workflow
              </Link>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
