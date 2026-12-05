import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { toProjectSummary } from "@/features/projects/mappers";
import { ProjectsDashboard } from "@/features/projects/components/projects-dashboard";
import { listProjects } from "@/features/projects/service";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const projects = await listProjects(user.id);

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
            . Your Prisma user record is synced on each request.
          </p>
        </div>
      </header>

      <ProjectsDashboard initialProjects={projects.map(toProjectSummary)} />
    </div>
  );
}
