"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

import { createProjectSchema, type CreateProjectInput } from "../schemas";

type FieldErrors = Partial<Record<"name" | "description", string>>;

interface ProjectFormProps {
  mode: "create" | "edit";
  initialValues?: {
    name: string;
    description: string | null;
  };
  isSubmitting: boolean;
  onSubmit: (values: CreateProjectInput) => Promise<void> | void;
  onCancel: () => void;
}

export function ProjectForm({
  mode,
  initialValues,
  isSubmitting,
  onSubmit,
  onCancel,
}: ProjectFormProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(
    initialValues?.description ?? "",
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = createProjectSchema.safeParse({ name, description });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if (field === "name" || field === "description") {
          nextErrors[field] = issue.message;
        }
      }

      setErrors(nextErrors);
      return;
    }

    setErrors({});
    await onSubmit(parsed.data);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">
          {mode === "create" ? "New project" : "Rename project"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {mode === "create"
            ? "Give the project a clear name and an optional description."
            : "Update the project name or description."}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-name">Name</Label>
        <Input
          id="project-name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={80}
          aria-required="true"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "project-name-error" : undefined}
          autoFocus
        />
        {errors.name ? (
          <p id="project-name-error" className="text-sm text-destructive">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-description">Description</Label>
        <Textarea
          id="project-description"
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={500}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? "project-description-error" : undefined
          }
        />
        {errors.description ? (
          <p
            id="project-description-error"
            className="text-sm text-destructive"
          >
            {errors.description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : null}
          {isSubmitting
            ? "Saving..."
            : mode === "create"
              ? "Create project"
              : "Save changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
