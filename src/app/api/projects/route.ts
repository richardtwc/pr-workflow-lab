import { apiError, apiSuccess, readJsonBody, zodErrorDetails } from "@/lib/api";
import { getApiUser } from "@/lib/api-auth";

import { createProjectSchema } from "@/features/projects/schemas";
import {
  createProject,
  listProjects,
  ProjectNameConflictError,
} from "@/features/projects/service";

export async function GET() {
  const auth = await getApiUser();

  if (!auth.user) {
    return auth.response;
  }

  try {
    const projects = await listProjects(auth.user.id);
    return apiSuccess(projects);
  } catch (error) {
    console.error("Failed to list projects", error);
    return apiError("INTERNAL_ERROR", "Could not load projects.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await getApiUser();

  if (!auth.user) {
    return auth.response;
  }

  const body = await readJsonBody(request);

  if (!body.ok) {
    return body.response;
  }

  const parsed = createProjectSchema.safeParse(body.data);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid project data.",
      422,
      zodErrorDetails(parsed.error),
    );
  }

  try {
    const project = await createProject(auth.user.id, parsed.data);
    return apiSuccess(project, { status: 201 });
  } catch (error) {
    if (error instanceof ProjectNameConflictError) {
      return apiError(
        "CONFLICT",
        "A project with that name already exists.",
        409,
      );
    }

    console.error("Failed to create project", error);
    return apiError("INTERNAL_ERROR", "Could not create the project.", 500);
  }
}
