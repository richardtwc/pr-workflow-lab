import Link from "next/link";
import {
  ArrowRight,
  Database,
  Folder,
  GitBranch,
  ListChecks,
  Lock,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const features = [
  {
    title: "Projects",
    description:
      "Create, rename, and delete owned projects. Project data is scoped to the signed-in Clerk user.",
    icon: Folder,
  },
  {
    title: "Task board",
    description:
      "Move tasks between TODO, IN_PROGRESS, and DONE with optimistic Zustand updates and rollback.",
    icon: ListChecks,
  },
  {
    title: "Quality gates",
    description:
      "Lint, format, type-check, unit tests, and Playwright E2E run before a pull request can merge.",
    icon: ShieldCheck,
  },
];

const statusItems = [
  { label: "Next.js, TypeScript, and Tailwind shell", state: "Landed" },
  { label: "Prisma and PostgreSQL data layer", state: "Wave 1" },
  { label: "Clerk authentication", state: "Wave 1" },
  { label: "Projects and task board", state: "Wave 2" },
  { label: "Playwright E2E and GHCR delivery", state: "Wave 3" },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <section className="grid gap-10 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div className="space-y-6">
          <Badge variant="secondary" className="w-fit">
            <GitBranch className="mr-1.5 size-3.5" aria-hidden="true" />
            Phase 0 complete · scaffold landed
          </Badge>

          <div className="space-y-4">
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              A small app for a very real
              <span className="text-primary"> pull-request workflow</span>.
            </h1>
            <p className="max-w-xl text-base leading-7 text-pretty text-muted-foreground sm:text-lg">
              TaskFlow is a deliberately compact fullstack project: Clerk auth,
              Prisma and PostgreSQL, Zod boundaries, Zustand board state, and a
              CI pipeline that gates every merge.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ size: "lg" }))}
            >
              Open dashboard
              <ArrowRight aria-hidden="true" />
            </Link>
            <a
              href={siteConfig.links.workflow}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Read the PR workflow
            </a>
          </div>

          <p className="text-xs text-muted-foreground">
            Two GitHub accounts, one reviewer per PR, and a human merge gate.
          </p>
        </div>

        <Card className="bg-card/80 backdrop-blur">
          <CardHeader>
            <CardTitle>Build status</CardTitle>
            <CardDescription>
              The scaffold is in place. Data, auth, and features land in the
              next waves.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {statusItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-4 border-b border-border/60 pb-3 last:border-0 last:pb-0"
              >
                <span className="text-sm text-muted-foreground">
                  {item.label}
                </span>
                <Badge
                  variant={item.state === "Landed" ? "success" : "outline"}
                  className="shrink-0"
                >
                  {item.state}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="features-heading" className="pb-20">
        <div className="mb-6 space-y-2">
          <h2
            id="features-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            What the app practises
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Each feature is small enough for one reviewable PR, but exercises
            the full stack from database to browser.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Card key={feature.title}>
                <CardHeader>
                  <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <CardTitle className="pt-2">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 pb-20 md:grid-cols-3">
        <Card>
          <CardHeader>
            <Database className="size-5 text-primary" aria-hidden="true" />
            <CardTitle className="pt-2 text-base">
              PostgreSQL + Prisma
            </CardTitle>
            <CardDescription>
              Migrations, seed data, and ownership-scoped queries.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <Lock className="size-5 text-primary" aria-hidden="true" />
            <CardTitle className="pt-2 text-base">Clerk auth</CardTitle>
            <CardDescription>
              Protected routes, server-side session checks, and a test user for
              E2E.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <GitBranch className="size-5 text-primary" aria-hidden="true" />
            <CardTitle className="pt-2 text-base">
              Reviewable by default
            </CardTitle>
            <CardDescription>
              Conventional commits, linked issues, and a non-author approval
              before the manual merge.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>
    </div>
  );
}
