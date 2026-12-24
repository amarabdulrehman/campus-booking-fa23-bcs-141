import "server-only";

import { ApiError } from "./api-error";
import { CORRELATION_HEADER } from "./correlation";
import { logger, requestContext } from "./logger";
import type { Booking, BookingStatus, ErrorBody, Page, Resource, Role } from "./types";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  token?: string;
  /** Seconds to keep the response (ISR). Left out: never cached. */
  revalidate?: number;
  timeoutMs?: number;
};

/** The only place that talks to the booking API. It runs on the server, so the API address and tokens stay there. */
async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token, revalidate, timeoutMs = 8000 } = options;
  // Static and ISR renders are not tied to a visitor's request, so they get an id of their own.
  const correlationId = requestContext.getStore()?.correlationId ?? `render-${crypto.randomUUID()}`;
  const call = { correlationId, method, path: path.split("?")[0] };
  const startedAt = performance.now();
  const durationMs = () => Math.round(performance.now() - startedAt);

  let response: Response;
  try {
    const baseUrl = process.env.API_BASE_URL;
    if (!baseUrl) throw new Error("API_BASE_URL is not set");
    response = await fetch(`${baseUrl.replace(/\/+$/, "")}/api/v1${path}`, {
      method,
      headers: {
        [CORRELATION_HEADER]: correlationId,
        ...(body !== undefined && { "content-type": "application/json" }),
        ...(token && { authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      ...(revalidate === undefined ? { cache: "no-store" as const } : { next: { revalidate } }),
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    logger.error({ ...call, durationMs: durationMs(), reason }, "api call failed");
    throw new ApiError(503, "API_UNREACHABLE", "The booking service is not responding. Try again in a moment.");
  }

  const line = { ...call, status: response.status, durationMs: durationMs() };
  if (response.ok) {
    logger.info(line, "api call completed");
    return (await response.json()) as T;
  }

  const problem = ((await response.json().catch(() => null)) as ErrorBody | null)?.error;
  logger.warn({ ...line, code: problem?.code }, "api call rejected");
  throw new ApiError(
    response.status,
    problem?.code ?? "API_ERROR",
    problem?.message ?? "The booking service returned an unexpected error.",
  );
}

export type LoginResult = {
  accessToken: string;
  user: { id: string; username: string; name?: string; role: Role };
};

export const login = (credentials: { username: string; password: string }) =>
  request<LoginResult>("/auth/login", { method: "POST", body: credentials });

export function listResources(
  { page = 1, limit = 6, q = "" }: { page?: number; limit?: number; q?: string },
  options?: Pick<RequestOptions, "revalidate" | "timeoutMs">,
) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit), q });
  return request<Page<Resource>>(`/resources?${query}`, options);
}

export const getResource = (id: string, options?: Pick<RequestOptions, "revalidate">) =>
  request<Resource>(`/resources/${encodeURIComponent(id)}`, options);

export const listMyBookings = async (token: string) =>
  (await request<{ data: Booking[] }>("/bookings/mine", { token })).data;

export const createBooking = (token: string, body: { resourceId: string; seats: number }) =>
  request<Booking>("/bookings", { method: "POST", body, token });

export const listAllBookings = async (token: string) =>
  (await request<{ data: Booking[] }>("/bookings", { token })).data;

export const changeBookingStatus = (token: string, id: string, status: BookingStatus) =>
  request<Booking>(`/bookings/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status }, token });
