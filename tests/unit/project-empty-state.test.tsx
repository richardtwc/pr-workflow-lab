import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ProjectEmptyState } from "@/features/projects/components/project-empty-state";

describe("ProjectEmptyState", () => {
  it("offers project creation when there are no projects", async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();

    render(
      <ProjectEmptyState
        hasProjects={false}
        onCreate={onCreate}
        onClearFilter={vi.fn()}
      />,
    );

    expect(screen.getByText("No projects yet")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Create your first project" }),
    );

    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  it("offers clearing the filter when there are no matches", async () => {
    const user = userEvent.setup();
    const onClearFilter = vi.fn();

    render(
      <ProjectEmptyState
        hasProjects
        onCreate={vi.fn()}
        onClearFilter={onClearFilter}
      />,
    );

    expect(screen.getByText("No matching projects")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filter" }));

    expect(onClearFilter).toHaveBeenCalledTimes(1);
  });
});
