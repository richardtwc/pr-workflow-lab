import Link from "next/link";
import { CheckCircle2, ExternalLink, GitBranch } from "lucide-react";

import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold"
          >
            <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
            {siteConfig.name}
          </Link>
          <p className="max-w-sm text-sm text-muted-foreground">
            {siteConfig.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <a
            href={siteConfig.links.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-foreground"
          >
            <GitBranch className="size-3.5" aria-hidden="true" />
            Repository
          </a>
          <a
            href={siteConfig.links.workflow}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-foreground"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            PR workflow
          </a>
          <span>Sample project</span>
        </div>
      </div>
    </footer>
  );
}
