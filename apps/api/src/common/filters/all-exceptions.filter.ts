import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Response } from "express";

import type { ApiError, ApiErrorCode } from "@marketplace/shared-types";

/**
 * Maps a Nest HTTP status to one of the shared-types error codes so the
 * frontend (web or, eventually, mobile — SRS §2.1) can branch on `code`
 * rather than parsing status numbers or free-text messages.
 */
function statusToCode(status: number): ApiErrorCode {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return "VALIDATION_ERROR";
    case HttpStatus.UNAUTHORIZED:
      return "UNAUTHENTICATED";
    case HttpStatus.FORBIDDEN:
      return "FORBIDDEN";
    case HttpStatus.NOT_FOUND:
      return "NOT_FOUND";
    case HttpStatus.CONFLICT:
      return "CONFLICT";
    case HttpStatus.TOO_MANY_REQUESTS:
      return "RATE_LIMITED";
    default:
      return "INTERNAL_ERROR";
  }
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = isHttpException ? exception.getResponse() : null;
    const message = this.extractMessage(exceptionResponse, exception);
    const details = this.extractDetails(exceptionResponse);

    // Never leak internal error detail (stack traces, raw driver errors)
    // to the client in production — SRS §6 "Security Misconfiguration".
    const safeMessage =
      status === HttpStatus.INTERNAL_SERVER_ERROR && process.env["NODE_ENV"] === "production"
        ? "An unexpected error occurred."
        : message;

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `Unhandled exception: ${message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    const body: ApiError = {
      error: {
        code: statusToCode(status),
        message: safeMessage,
        ...(details ? { details } : {}),
      },
    };

    response.status(status).json(body);
  }

  private extractMessage(exceptionResponse: unknown, exception: unknown): string {
    if (typeof exceptionResponse === "string") return exceptionResponse;
    if (
      exceptionResponse &&
      typeof exceptionResponse === "object" &&
      "message" in exceptionResponse
    ) {
      const msg = (exceptionResponse as { message: unknown }).message;
      return Array.isArray(msg) ? msg.join("; ") : String(msg);
    }
    return exception instanceof Error ? exception.message : "Unknown error";
  }

  private extractDetails(exceptionResponse: unknown): Record<string, unknown> | undefined {
    if (
      exceptionResponse &&
      typeof exceptionResponse === "object" &&
      "message" in exceptionResponse &&
      Array.isArray((exceptionResponse as { message: unknown }).message)
    ) {
      return { validationErrors: (exceptionResponse as { message: string[] }).message };
    }
    return undefined;
  }
}
