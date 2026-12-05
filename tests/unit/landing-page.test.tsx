import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { LandingPage } from "@/features/marketing/components/landing-page";

describe("LandingPage", () => {
  it("renders the hero, stats, and primary calls to action", () => {
    render(<LandingPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /build the feature\. practise the pull request/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("Roadmap PRs")).toBeInTheDocument();
    expect(screen.getByText("GitHub identities")).toBeInTheDocument();
    expect(screen.getByText("Human merge gates")).toBeInTheDocument();

    const dashboardLinks = screen.getAllByRole("link", {
      name: /open the dashboard/i,
    });
    expect(dashboardLinks).toHaveLength(2);
    dashboardLinks.forEach((link) =>
      expect(link).toHaveAttribute("href", "/dashboard"),
    );

    expect(
      screen.getByRole("link", { name: /read the pr workflow/i }),
    ).toHaveAttribute(
      "href",
      "https://github.com/richardtwc/pr-workflow-lab/blob/main/docs/workflow.md",
    );
  });

  it("renders the stack and workflow sections", () => {
    render(<LandingPage />);

    expect(
      screen.getByRole("heading", {
        name: /everything a small team actually needs/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /the workflow you are here to practise/i,
      }),
    ).toBeInTheDocument();

    for (const title of [
      "Clerk authentication",
      "PostgreSQL + Prisma",
      "Zod at every boundary",
      "Zustand board state",
      "RTL + Playwright",
      "GitHub Actions gates",
    ]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }

    for (const step of [
      "Branch from main",
      "Open a linked PR",
      "Review from the other account",
      "Merge manually",
    ]) {
      expect(screen.getByText(step)).toBeInTheDocument();
    }
  });

  it("renders the closing call to action", () => {
    render(<LandingPage />);

    expect(screen.getByText("Ready when you are")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /see the exact rules/i }),
    ).toHaveAttribute(
      "href",
      "https://github.com/richardtwc/pr-workflow-lab/blob/main/docs/workflow.md",
    );
    expect(
      screen.getByRole("link", { name: /view the repository/i }),
    ).toHaveAttribute("href", "https://github.com/richardtwc/pr-workflow-lab");
  });
});
