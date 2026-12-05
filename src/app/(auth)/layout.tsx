import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  GitPullRequest,
  ShieldCheck,
  Users,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const highlights = [
  {
    icon: ShieldCheck,
    text: "Clerk sessions protect the dashboard and project routes.",
  },
  {
    icon: GitPullRequest,
    text: "Every change follows the branch, review, and merge loop.",
  },
  {
    icon: Users,
    text: "Two identities make the non-author approval real.",
  },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-20">
      <aside className="hidden space-y-6 lg:block">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md text-sm font-semibold tracking-tight focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <CheckCircle2 className="size-4" aria-hidden="true" />
          </span>
          TaskFlow
        </Link>

        <div className="space-y-3">
          <p className="text-sm font-medium text-primary">Authentication</p>
          <h2 className="text-3xl font-semibold tracking-tight text-balance">
            One account. One clear review loop.
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Sign in to manage projects and tasks, or create an account to start
            your first board.
          </p>
        </div>

        <ul className="space-y-3">
          {highlights.map((highlight) => {
            const Icon = highlight.icon;

            return (
              <li
                key={highlight.text}
                className="flex items-start gap-3 text-sm text-muted-foreground"
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                <span>{highlight.text}</span>
              </li>
            );
          })}
        </ul>

        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "-ml-3 w-fit text-muted-foreground",
          )}
        >
          <ArrowLeft aria-hidden="true" />
          Back to home
        </Link>
      </aside>

      <div className="w-full max-w-md justify-self-center">{children}</div>
    </div>
  );
}
