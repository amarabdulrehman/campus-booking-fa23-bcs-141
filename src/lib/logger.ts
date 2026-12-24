import { AsyncLocalStorage } from "node:async_hooks";
import pino from "pino";

/** Holds the correlation id of the request being served, so any log call can read it. */
export const requestContext = new AsyncLocalStorage<{ correlationId: string }>();

export const logger = pino({
  level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === "test" ? "silent" : "info"),
  base: { service: "booking-web" },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: ["password", "*.password", "accessToken", "*.accessToken", "authorization", "*.authorization"],
  // A copy, because pino merges each line's own fields into the object returned here.
  mixin: () => ({ ...requestContext.getStore() }),
});
