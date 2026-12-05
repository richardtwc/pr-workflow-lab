import { apiError, apiSuccess, readJsonBody, zodErrorDetails } from "@/lib/api";
import { getApiUser } from "@/lib/api-auth";

import { projectIdSchema } from "@/features/projects/schemas";
import { ProjectNotFoundError } from "@/features/projects/service";
import { createTaskSchema, taskFilterSchema } from "@/features/tasks/schemas";
import { createTask, listTasks } from "@/features/tasks/service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteContext) {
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

  const searchParams = new URL(request.url).searchParams;
  const filtersParsed = taskFilterSchema.safeParse({
    status: searchParams.get("status") || undefined,
    priority: searchParams.get("priority") || undefined,
    q: searchParams.get("q") || undefined,
  });

  if (!filtersParsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid task filters.",
      422,
      zodErrorDetails(filtersParsed.error),
    );
  }

  try {
    const tasks = await listTasks(
      auth.user.id,
      idParsed.data,
      filtersParsed.data,
    );
    return apiSuccess(tasks);
  } catch (error) {
    if (error instanceof ProjectNotFoundError) {
      return apiError("NOT_FOUND", "Project not found.", 404);
    }

    console.error("Failed to list tasks", error);
    return apiError("INTERNAL_ERROR", "Could not load tasks.", 500);
  }
}

export async function POST(request: Request, { params }: RouteContext) {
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

  const parsed = createTaskSchema.safeParse(body.data);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid task data.",
      422,
      zodErrorDetails(parsed.error),
    );
  }

  try {
    const task = await createTask(auth.user.id, idParsed.data, parsed.data);
    return apiSuccess(task, { status: 201 });
  } catch (error) {
    if (error instanceof ProjectNotFoundError) {
      return apiError("NOT_FOUND", "Project not found.", 404);
    }

    console.error("Failed to create task", error);
    return apiError("INTERNAL_ERROR", "Could not create the task.", 500);
  }
}
