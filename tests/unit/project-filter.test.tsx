import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ProjectFilter } from "@/features/projects/components/project-filter";

describe("ProjectFilter", () => {
  it("renders the project count when not filtering", () => {
    render(
      <ProjectFilter
        value=""
        onChange={vi.fn()}
        resultCount={1}
        totalCount={1}
      />,
    );

    expect(screen.getByText("1 project")).toBeInTheDocument();
  });

  it("reports the filtered count and clears the filter", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <ProjectFilter
        value="demo"
        onChange={onChange}
        resultCount={1}
        totalCount={3}
      />,
    );

    expect(screen.getByText("Showing 1 of 3 projects")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Clear project filter" }),
    );

    expect(onChange).toHaveBeenCalledWith("");
  });

  it("passes typed text to the change handler", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <ProjectFilter
        value=""
        onChange={onChange}
        resultCount={0}
        totalCount={0}
      />,
    );

    await user.type(
      screen.getByRole("searchbox", { name: "Filter projects" }),
      "a",
    );

    expect(onChange).toHaveBeenCalledWith("a");
  });
});
