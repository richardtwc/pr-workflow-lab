"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ApiClientError } from "@/lib/api-client";

import { createProject, deleteProject, updateProject } from "../client";
import type { CreateProjectInput } from "../schemas";
import type { ProjectSummary } from "../types";
import { ProjectCard } from "./project-card";
import { ProjectEmptyState } from "./project-empty-state";
import { ProjectFilter } from "./project-filter";
import { ProjectForm } from "./project-form";

type FormState =
  { mode: "create" } | { mode: "edit"; project: ProjectSummary } | null;

interface ProjectsDashboardProps {
  initialProjects: ProjectSummary[];
}

function getErrorMessage(error: unknown) {
  return error instanceof ApiClientError
    ? error.message
    : "Something went wrong. Please try again.";
}

export function ProjectsDashboard({ initialProjects }: ProjectsDashboardProps) {
  const [projects, setProjects] = useState(initialProjects);
  const [query, setQuery] = useState("");
  const [formState, setFormState] = useState<FormState>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return projects;
    }

    return projects.filter((project) =>
      `${project.name} ${project.description ?? ""}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [projects, query]);

  function openCreateForm() {
    setError(null);
    setConfirmingDeleteId(null);
    setFormState({ mode: "create" });
  }

  function openEditForm(project: ProjectSummary) {
    setError(null);
    setConfirmingDeleteId(null);
    setFormState({ mode: "edit", project });
  }

  async function handleCreate(values: CreateProjectInput) {
    setError(null);
    setIsSubmitting(true);

    try {
      const created = await createProject(values);
      setProjects((current) => [created, ...current]);
      setFormState(null);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdate(
    project: ProjectSummary,
    values: CreateProjectInput,
  ) {
    setError(null);
    setIsSubmitting(true);
    setPendingId(project.id);

    const previousProjects = projects;
    const optimisticUpdatedAt = new Date().toISOString();

    setProjects((current) =>
      current.map((item) =>
        item.id === project.id
          ? {
              ...item,
              name: values.name,
              description: values.description ?? null,
              updatedAt: optimisticUpdatedAt,
            }
          : item,
      ),
    );

    try {
      const updated = await updateProject(project.id, values);
      setProjects((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setFormState(null);
    } catch (submitError) {
      setProjects(previousProjects);
      setError(getErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
      setPendingId(null);
    }
  }

  async function handleDelete(project: ProjectSummary) {
    setError(null);
    setPendingId(project.id);
    setConfirmingDeleteId(null);

    const previousProjects = projects;
    setProjects((current) => current.filter((item) => item.id !== project.id));

    try {
      await deleteProject(project.id);
    } catch (submitError) {
      setProjects(previousProjects);
      setError(getErrorMessage(submitError));
    } finally {
      setPendingId(null);
    }
  }

  function handleSubmit(values: CreateProjectInput) {
    if (formState?.mode === "create") {
      return handleCreate(values);
    }

    if (formState?.mode === "edit") {
      return handleUpdate(formState.project, values);
    }

    return Promise.resolve();
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Your projects
          </h2>
          <p className="text-sm text-muted-foreground">
            Create a project, then open it to manage its task board.
          </p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus aria-hidden="true" />
          New project
        </Button>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      {formState ? (
        <ProjectForm
          key={formState.mode === "edit" ? formState.project.id : "create"}
          mode={formState.mode}
          initialValues={
            formState.mode === "edit"
              ? {
                  name: formState.project.name,
                  description: formState.project.description,
                }
              : undefined
          }
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
          onCancel={() => setFormState(null)}
        />
      ) : null}

      <ProjectFilter
        value={query}
        onChange={setQuery}
        resultCount={filteredProjects.length}
        totalCount={projects.length}
      />

      {projects.length === 0 ? (
        <ProjectEmptyState
          hasProjects={false}
          onCreate={openCreateForm}
          onClearFilter={() => setQuery("")}
        />
      ) : filteredProjects.length === 0 ? (
        <ProjectEmptyState
          hasProjects
          onCreate={openCreateForm}
          onClearFilter={() => setQuery("")}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isPending={pendingId === project.id}
              isConfirmingDelete={confirmingDeleteId === project.id}
              onRename={() => openEditForm(project)}
              onDelete={() => {
                setError(null);
                setConfirmingDeleteId(project.id);
              }}
              onConfirmDelete={() => {
                void handleDelete(project);
              }}
              onCancelDelete={() => setConfirmingDeleteId(null)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
