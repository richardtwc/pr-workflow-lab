import { apiError, apiSuccess, readJsonBody, zodErrorDetails } from "@/lib/api";
import { getApiUser } from "@/lib/api-auth";

import {
  projectIdSchema,
  updateProjectSchema,
} from "@/features/projects/schemas";
import {
  deleteProject,
  ProjectNameConflictError,
  ProjectNotFoundError,
  updateProject,
} from "@/features/projects/service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const auth = await getApiUser();

  if (!auth.user) {
    return auth.response;
  }

  const { id } = await params;
  const idParsed = projectIdSchema.safeParse(id);

  if (!idParsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid project id.",
      422,
      zodErrorDetails(idParsed.error),
    );
  }

  const body = await readJsonBody(request);

  if (!body.ok) {
    return body.response;
  }

  const parsed = updateProjectSchema.safeParse(body.data);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid project data.",
      422,
      zodErrorDetails(parsed.error),
    );
  }

  try {
    const project = await updateProject(
      auth.user.id,
      idParsed.data,
      parsed.data,
    );
    return apiSuccess(project);
  } catch (error) {
    if (error instanceof ProjectNotFoundError) {
      return apiError("NOT_FOUND", "Project not found.", 404);
    }

    if (error instanceof ProjectNameConflictError) {
      return apiError(
        "CONFLICT",
        "A project with that name already exists.",
        409,
      );
    }

    console.error("Failed to update project", error);
    return apiError("INTERNAL_ERROR", "Could not update the project.", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await getApiUser();

  if (!auth.user) {
    return auth.response;
  }

  const { id } = await params;
  const idParsed = projectIdSchema.safeParse(id);

  if (!idParsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid project id.",
      422,
      zodErrorDetails(idParsed.error),
    );
  }

  try {
    await deleteProject(auth.user.id, idParsed.data);
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof ProjectNotFoundError) {
      return apiError("NOT_FOUND", "Project not found.", 404);
    }

    console.error("Failed to delete project", error);
    return apiError("INTERNAL_ERROR", "Could not delete the project.", 500);
  }
}
