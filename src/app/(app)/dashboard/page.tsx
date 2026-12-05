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
import { requireUser } from "@/lib/auth";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <Badge variant="success">Signed in</Badge>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Clerk session active for{" "}
            <span className="font-medium text-foreground">
              {user.name ?? user.email}
            </span>
            . Your Prisma user record is synced on each request. Project data
            arrives in R5.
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
