import type { ReactNode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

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

vi.mock("@/features/projects/client", () => ({
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
}));

import { ProjectsDashboard } from "@/features/projects/components/projects-dashboard";
import {
  createProject,
  deleteProject,
  updateProject,
} from "@/features/projects/client";
import type { ProjectSummary } from "@/features/projects/types";
import { ApiClientError } from "@/lib/api-client";

const timestamp = "2026-12-01T00:00:00.000Z";

const alpha: ProjectSummary = {
  id: "project_alpha",
  name: "Alpha",
  description: "First project",
  ownerId: "user_1",
  createdAt: timestamp,
  updatedAt: timestamp,
};

const beta: ProjectSummary = {
  id: "project_beta",
  name: "Beta",
  description: "Second project",
  ownerId: "user_1",
  createdAt: timestamp,
  updatedAt: timestamp,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ProjectsDashboard", () => {
  it("renders projects and the project count", () => {
    render(<ProjectsDashboard initialProjects={[alpha, beta]} />);

    expect(screen.getByRole("heading", { name: "Alpha" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Beta" })).toBeInTheDocument();
    expect(screen.getByText("2 projects")).toBeInTheDocument();
  });

  it("filters projects by name and shows the no-results state", async () => {
    const user = userEvent.setup();

    render(<ProjectsDashboard initialProjects={[alpha, beta]} />);

    await user.type(
      screen.getByRole("searchbox", { name: "Filter projects" }),
      "alpha",
    );

    expect(screen.getByRole("heading", { name: "Alpha" })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Beta" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Showing 1 of 2 projects")).toBeInTheDocument();

    await user.clear(
      screen.getByRole("searchbox", { name: "Filter projects" }),
    );
    await user.type(
      screen.getByRole("searchbox", { name: "Filter projects" }),
      "zzz",
    );

    expect(screen.getByText("No matching projects")).toBeInTheDocument();
  });

  it("creates a project and closes the form", async () => {
    const user = userEvent.setup();
    const gamma: ProjectSummary = {
      ...alpha,
      id: "project_gamma",
      name: "Gamma",
      description: "Third project",
    };
    vi.mocked(createProject).mockResolvedValue(gamma);

    render(<ProjectsDashboard initialProjects={[alpha]} />);

    await user.click(screen.getByRole("button", { name: "New project" }));
    await user.type(screen.getByLabelText("Name"), "Gamma");
    await user.type(screen.getByLabelText("Description"), "Third project");
    await user.click(screen.getByRole("button", { name: "Create project" }));

    await waitFor(() =>
      expect(createProject).toHaveBeenCalledWith({
        name: "Gamma",
        description: "Third project",
      }),
    );

    expect(
      await screen.findByRole("heading", { name: "Gamma" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();
  });

  it("shows a validation error for an empty name", async () => {
    const user = userEvent.setup();

    render(<ProjectsDashboard initialProjects={[alpha]} />);

    await user.click(screen.getByRole("button", { name: "New project" }));
    await user.click(screen.getByRole("button", { name: "Create project" }));

    expect(screen.getByText("Name is required.")).toBeInTheDocument();
    expect(createProject).not.toHaveBeenCalled();
  });

  it("renames a project optimistically", async () => {
    const user = userEvent.setup();
    vi.mocked(updateProject).mockResolvedValue({
      ...alpha,
      name: "Alpha renamed",
    });

    render(<ProjectsDashboard initialProjects={[alpha]} />);

    await user.click(screen.getByRole("button", { name: "Rename" }));
    const nameInput = screen.getByLabelText("Name");
    await user.clear(nameInput);
    await user.type(nameInput, "Alpha renamed");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(updateProject).toHaveBeenCalledWith("project_alpha", {
        name: "Alpha renamed",
        description: "First project",
      }),
    );

    expect(
      await screen.findByRole("heading", { name: "Alpha renamed" }),
    ).toBeInTheDocument();
  });

  it("deletes a project after confirmation", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteProject).mockResolvedValue();

    render(<ProjectsDashboard initialProjects={[alpha, beta]} />);

    await user.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    expect(screen.getByText(/Delete this project\?/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete project" }));

    await waitFor(() =>
      expect(deleteProject).toHaveBeenCalledWith("project_alpha"),
    );
    await waitFor(() =>
      expect(
        screen.queryByRole("heading", { name: "Alpha" }),
      ).not.toBeInTheDocument(),
    );
  });

  it("rolls back an optimistic delete when the request fails", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteProject).mockRejectedValue(
      new ApiClientError("Could not delete the project.", 500),
    );

    render(<ProjectsDashboard initialProjects={[alpha]} />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Delete project" }));

    expect(
      await screen.findByText("Could not delete the project."),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Alpha" })).toBeInTheDocument();
  });

  it("offers project creation from the empty state", async () => {
    const user = userEvent.setup();

    render(<ProjectsDashboard initialProjects={[]} />);

    expect(screen.getByText("No projects yet")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Create your first project" }),
    );

    expect(screen.getByLabelText("Name")).toBeInTheDocument();
  });
});
