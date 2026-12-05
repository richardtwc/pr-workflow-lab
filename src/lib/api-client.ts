interface ApiErrorPayload {
  code?: string;
  message?: string;
  details?: unknown;
}

interface ApiResponseBody<T> {
  data?: T;
  error?: ApiErrorPayload;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(
    message: string,
    status: number,
    code?: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiFetch<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const body = (await response
    .json()
    .catch(() => null)) as ApiResponseBody<T> | null;

  if (!response.ok) {
    throw new ApiClientError(
      body?.error?.message ?? "Request failed. Please try again.",
      response.status,
      body?.error?.code,
      body?.error?.details,
    );
  }

  return body?.data as T;
}
