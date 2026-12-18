import { HttpErrorResponse } from '@angular/common/http';

/** Error body every API error returns (server/src/middlewares/error-handler.ts). */
interface ApiErrorBody {
  message: string;
  errors?: { field: string; message: string }[];
}

const FALLBACK = 'Something went wrong. Try again.';

export function setErrorMessage(error: unknown): string | null {
  if (!error) return null;

  // Resources hand HttpErrorResponse over as-is; only non-Error values get wrapped in `.cause`.
  const http =
    error instanceof HttpErrorResponse
      ? error
      : error instanceof Error && error.cause instanceof HttpErrorResponse
        ? error.cause
        : null;

  if (!http) return FALLBACK;
  if (http.status === 0) return 'Could not reach the server. Check your connection and try again.';

  const body = http.error as Partial<ApiErrorBody> | null;
  return body?.errors?.[0]?.message ?? body?.message ?? FALLBACK;
}
