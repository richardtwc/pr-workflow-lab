import { apiError, apiSuccess, readJsonBody, zodErrorDetails } from "@/lib/api";
import { getApiUser } from "@/lib/api-auth";

import { taskIdSchema, updateTaskSchema } from "@/features/tasks/schemas";
import {
  deleteTask,
  TaskNotFoundError,
  updateTask,
} from "@/features/tasks/service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const auth = await getApiUser();

  if (!auth.user) {
    return auth.response;
  }

  const { id } = await params;
  const idParsed = taskIdSchema.safeParse(id);

  if (!idParsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid task id.",
      422,
      zodErrorDetails(idParsed.error),
    );
  }

  const body = await readJsonBody(request);

  if (!body.ok) {
    return body.response;
  }

  const parsed = updateTaskSchema.safeParse(body.data);

  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid task data.",
      422,
      zodErrorDetails(parsed.error),
    );
  }

  try {
    const task = await updateTask(auth.user.id, idParsed.data, parsed.data);
    return apiSuccess(task);
  } catch (error) {
    if (error instanceof TaskNotFoundError) {
      return apiError("NOT_FOUND", "Task not found.", 404);
    }

    console.error("Failed to update task", error);
    return apiError("INTERNAL_ERROR", "Could not update the task.", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await getApiUser();

  if (!auth.user) {
    return auth.response;
  }

  const { id } = await params;
  const idParsed = taskIdSchema.safeParse(id);

  if (!idParsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid task id.",
      422,
      zodErrorDetails(idParsed.error),
    );
  }

  try {
    await deleteTask(auth.user.id, idParsed.data);
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof TaskNotFoundError) {
      return apiError("NOT_FOUND", "Task not found.", 404);
    }

    console.error("Failed to delete task", error);
    return apiError("INTERNAL_ERROR", "Could not delete the task.", 500);
  }
}
