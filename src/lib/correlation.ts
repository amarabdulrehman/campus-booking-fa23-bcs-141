import { requestContext } from "./logger";

export const CORRELATION_HEADER = "x-correlation-id";

// Only plain ids are accepted, so a caller cannot inject text into the logs.
const SAFE_ID = /^[A-Za-z0-9._-]{1,64}$/;

/** Reuses the caller's id when it is safe to log, otherwise creates one. */
export function resolveCorrelationId(headers: Headers): string {
  const incoming = headers.get(CORRELATION_HEADER);
  return incoming && SAFE_ID.test(incoming) ? incoming : `req-${crypto.randomUUID()}`;
}

/** Runs fn so that every log line written inside it carries the request's correlation id. */
export function withCorrelation<T>(headers: Headers, fn: () => T): T {
  return requestContext.run({ correlationId: resolveCorrelationId(headers) }, fn);
}
