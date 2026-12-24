import type { ErrorBody } from "./types";

/** A failed call from the browser to our own Route Handlers. */
export class RequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "RequestError";
  }
}

/** fetch for Client Components: resolves with JSON, or throws the message the API sent. */
export async function requestJson<T>(url: string, init?: { method: string; body: unknown }): Promise<T> {
  const response = await fetch(url, init && {
    method: init.method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(init.body),
  }).catch(() => {
    throw new RequestError(0, "NETWORK", "You appear to be offline. Check your connection and try again.");
  });
  if (response.ok) return response.json();

  const problem = ((await response.json().catch(() => null)) as ErrorBody | null)?.error;
  throw new RequestError(response.status, problem?.code ?? "UNKNOWN", problem?.message ?? "Something went wrong. Try again.");
}
