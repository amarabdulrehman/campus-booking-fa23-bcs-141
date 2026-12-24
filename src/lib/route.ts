import "server-only";

import { NextResponse } from "next/server";
import { ApiError } from "./api-error";
import { withCorrelation } from "./correlation";
import { logger } from "./logger";

/**
 * Wraps a Route Handler with what they all need: the correlation id, a completion
 * log line, and one error shape ({ error: { status, code, message } }).
 */
export function route<R extends Request, Args extends unknown[]>(
  name: string,
  handler: (request: R, ...args: Args) => Promise<Response>,
) {
  return (request: R, ...args: Args): Promise<Response> =>
    withCorrelation(request.headers, async () => {
      const startedAt = performance.now();
      const response = await handler(request, ...args).catch(toErrorResponse);
      logger.info(
        { method: request.method, route: name, status: response.status, durationMs: Math.round(performance.now() - startedAt) },
        "request completed",
      );
      return response;
    });
}

function toErrorResponse(err: unknown): Response {
  if (!(err instanceof ApiError)) logger.error({ err }, "unhandled error");
  const { status, code, message } =
    err instanceof ApiError ? err : new ApiError(500, "INTERNAL_ERROR", "Something went wrong on our side.");
  return NextResponse.json({ error: { status, code, message } }, { status });
}
