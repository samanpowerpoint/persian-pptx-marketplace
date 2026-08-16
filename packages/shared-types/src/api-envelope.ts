/**
 * Consistent response envelope — SRS §5.2. Every API response, in every
 * module built from Phase 1 onward, uses one of these two shapes. Defined
 * once here so the frontend's API client and the backend's exception
 * filter both derive from the same source of truth.
 */

export interface ApiSuccess<TData> {
  data: TData;
  meta?: {
    cursor?: string | null;
    hasMore?: boolean;
    locale?: "fa" | "en";
  };
}

/**
 * Machine-parseable error codes — SRS §5.2. Extend this union as each
 * module is built; never reuse a generic string where the frontend needs
 * to branch on a specific failure reason.
 */
export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "PAYMENT_DECLINED"
  | "DOWNLOAD_TOKEN_EXPIRED"
  | "DOWNLOAD_ATTEMPTS_EXHAUSTED"
  | "INTERNAL_ERROR";

export interface ApiError {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: Record<string, unknown>;
  };
}

export type ApiResponse<TData> = ApiSuccess<TData> | ApiError;

export function isApiError<TData>(response: ApiResponse<TData>): response is ApiError {
  return "error" in response;
}
