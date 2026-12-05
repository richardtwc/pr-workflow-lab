import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  ExternalLink,
  GitBranch,
  GitPullRequest,
  KanbanSquare,
  Lock,
  ShieldCheck,
  Sparkles,
  TestTube2,
  Users,
  Workflow,
  Zap,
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

const stats = [
  { label: "Roadmap PRs", value: "16" },
  { label: "GitHub identities", value: "2" },
  { label: "Human merge gates", value: "1" },
];

const features = [
  {
    icon: Lock,
    title: "Clerk authentication",
    description:
      "Protected routes, server-side session checks, and a Prisma user record synced from Clerk.",
  },
  {
    icon: Database,
    title: "PostgreSQL + Prisma",
    description:
      "Migrated schema, owner-scoped queries, and a local Docker database for repeatable setup.",
  },
  {
    icon: ShieldCheck,
    title: "Zod at every boundary",
    description:
      "Shared schemas validate environment variables, API bodies, and form input before they reach the database.",
  },
  {
    icon: KanbanSquare,
    title: "Zustand board state",
    description:
      "Optimistic task moves, pending guards, filters, and rollback when the API says no.",
  },
  {
    icon: TestTube2,
    title: "RTL + Playwright",
    description:
      "Component tests for the UI states and a browser suite for the authenticated journey.",
  },
  {
    icon: Workflow,
    title: "GitHub Actions gates",
    description:
      "Format, lint, typecheck, unit tests, and build on every PR, with a quality check that blocks merges.",
  },
];

const workflowSteps = [
  {
    step: "01",
    icon: GitBranch,
    title: "Branch from main",
    description:
      "Every change starts on a typed feature branch with a linked issue and a focused diff.",
  },
  {
    step: "02",
    icon: GitPullRequest,
    title: "Open a linked PR",
    description:
      "The PR template captures the summary, test plan, screenshots, and acceptance criteria.",
  },
  {
    step: "03",
    icon: Users,
    title: "Review from the other account",
    description:
      "One identity authors, the other reviews. Stale approvals are dismissed after new pushes.",
  },
  {
    step: "04",
    icon: CheckCircle2,
    title: "Merge manually",
    description:
      "The agent stops at green checks. A human clicks Squash and merge, then the next branch starts from main.",
  },
];

function BoardPreview() {
  return (
    <div aria-hidden="true" className="relative">
      <div className="absolute -inset-4 rounded-[2rem] bg-primary/10 blur-2xl" />
      <div className="relative rounded-2xl border border-border bg-card p-3 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-3">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-rose-400" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-emerald-400" />
          </div>
          <p className="truncate text-xs font-medium text-muted-foreground">
            TaskFlow / Sprint 1
          </p>
          <Badge variant="outline" className="shrink-0 text-[10px]">
            PR #25
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-3">
          <div className="space-y-2 rounded-lg bg-muted/40 p-2">
            <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              To do
            </p>
            <div className="rounded-md border border-border bg-background p-2 shadow-sm">
              <div className="mb-2 flex items-start justify-between gap-2">
                <p className="text-xs leading-snug font-medium">
                  Wire Playwright auth
                </p>
                <span className="size-2 shrink-0 rounded-full bg-rose-400" />
              </div>
              <span className="text-[10px] text-muted-foreground">
                High priority
              </span>
            </div>
            <div className="rounded-md border border-border bg-background p-2 shadow-sm">
              <div className="mb-2 flex items-start justify-between gap-2">
                <p className="text-xs leading-snug font-medium">
                  Polish empty states
                </p>
                <span className="size-2 shrink-0 rounded-full bg-slate-300" />
              </div>
              <span className="text-[10px] text-muted-foreground">
                Low priority
              </span>
            </div>
          </div>

          <div className="space-y-2 rounded-lg bg-muted/40 p-2">
            <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              In progress
            </p>
            <div className="rounded-md border border-primary/30 bg-primary/5 p-2 shadow-sm">
              <div className="mb-2 flex items-start justify-between gap-2">
                <p className="text-xs leading-snug font-medium">
                  Add board filters
                </p>
                <span className="size-2 shrink-0 rounded-full bg-amber-400" />
              </div>
              <span className="text-[10px] text-muted-foreground">
                Medium priority
              </span>
            </div>
          </div>

          <div className="space-y-2 rounded-lg bg-muted/40 p-2">
            <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Done
            </p>
            <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 p-2 shadow-sm">
              <div className="mb-2 flex items-start justify-between gap-2">
                <p className="text-xs leading-snug font-medium">
                  Ship project dashboard
                </p>
                <span className="size-2 shrink-0 rounded-full bg-emerald-400" />
              </div>
              <span className="text-[10px] text-muted-foreground">
                Approved
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
              R
            </span>
            <span className="flex size-6 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
              S
            </span>
            <span className="text-[10px] text-muted-foreground">
              1 approval
            </span>
          </div>
          <span className="rounded-md bg-emerald-600 px-2 py-1 text-[10px] font-medium text-white">
            Squash and merge
          </span>
        </div>
      </div>

      <div className="absolute -bottom-4 -left-4 hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 shadow-lg sm:flex">
        <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="size-4" />
        </span>
        <div>
          <p className="text-xs font-semibold">Quality passed</p>
          <p className="text-[10px] text-muted-foreground">48s · all checks</p>
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_20%_0%,var(--color-accent),transparent),radial-gradient(50%_50%_at_100%_20%,var(--color-secondary),transparent)]"
        />
        <div className="mx-auto grid w-full max-w-6xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-28">
          <div className="space-y-7">
            <Badge variant="secondary" className="w-fit">
              <Sparkles className="mr-1.5 size-3.5" aria-hidden="true" />A
              fullstack lab for real PR hygiene
            </Badge>

            <div className="space-y-5">
              <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Build the feature. Practise the pull request.
              </h1>
              <p className="max-w-xl text-base leading-7 text-pretty text-muted-foreground sm:text-lg">
                TaskFlow is a compact Next.js app with Clerk auth, Prisma and
                PostgreSQL, Zod boundaries, a Zustand board, and a CI pipeline
                that gates every merge. Two GitHub identities make the review
                loop real.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ size: "lg" }))}
              >
                Open the dashboard
                <ArrowRight aria-hidden="true" />
              </Link>
              <a
                href={siteConfig.links.workflow}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                )}
              >
                Read the PR workflow
                <ExternalLink aria-hidden="true" />
              </a>
            </div>

            <dl className="grid max-w-lg grid-cols-3 gap-4 border-t border-border/70 pt-6">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs text-muted-foreground">
                    {stat.label}
                  </dt>
                  <dd className="text-2xl font-semibold tracking-tight">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Zap className="size-3.5 text-primary" aria-hidden="true" />
              Agent-assisted commits, human-reviewed merges.
            </p>
          </div>

          <BoardPreview />
        </div>
      </section>

      <section
        id="features"
        aria-labelledby="features-heading"
        className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6"
      >
        <div className="mb-8 max-w-2xl space-y-2">
          <p className="text-sm font-medium text-primary">The stack</p>
          <h2
            id="features-heading"
            className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          >
            Everything a small team actually needs.
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            The app is deliberately small, but each layer is production-shaped:
            auth, data ownership, validation, optimistic UI, and a merge gate.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Card key={feature.title} className="h-full">
                <CardHeader>
                  <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <CardTitle className="pt-2 text-base">
                    {feature.title}
                  </CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      <section
        id="workflow"
        aria-labelledby="workflow-heading"
        className="border-y border-border/70 bg-muted/30"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <div className="mb-8 max-w-2xl space-y-2">
            <p className="text-sm font-medium text-primary">The loop</p>
            <h2
              id="workflow-heading"
              className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
            >
              The workflow you are here to practise.
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Branches, reviews, required checks, and a manual merge. The
              repository enforces the loop instead of documenting it and hoping.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {workflowSteps.map((step) => {
              const Icon = step.icon;

              return (
                <Card key={step.step} className="h-full bg-card/80">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-muted-foreground">
                        {step.step}
                      </span>
                      <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                    </div>
                    <CardTitle className="pt-2 text-base">
                      {step.title}
                    </CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-border bg-background px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 size-5 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-medium">
                  Branch protection is the point.
                </p>
                <p className="text-sm text-muted-foreground">
                  One non-author approval, required checks, resolved
                  conversations, and no direct pushes to main.
                </p>
              </div>
            </div>
            <a
              href={siteConfig.links.workflow}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "shrink-0",
              )}
            >
              See the exact rules
              <ExternalLink aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
          <CardContent className="flex flex-col gap-6 p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-medium text-primary-foreground/80">
                Ready when you are
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-balance">
                Start with the dashboard. Finish with a merged PR.
              </h2>
              <p className="text-sm leading-6 text-primary-foreground/80">
                Create a project, add a task, move it across the board, then
                follow the same change through a real review and merge.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "lg" }),
                )}
              >
                Open the dashboard
                <ArrowRight aria-hidden="true" />
              </Link>
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-md px-4 text-sm font-medium text-primary-foreground/90 underline-offset-4 hover:underline"
              >
                View the repository
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
