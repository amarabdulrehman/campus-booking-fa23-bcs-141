import "server-only";

import { headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import { auth } from "@/auth";
import { ApiError } from "./api-error";
import type { Role } from "./types";

/** Reads the API access token from the encrypted, httpOnly session cookie. */
async function readAccessToken(): Promise<string | undefined> {
  const requestHeaders = new Headers(await headers());
  // Auth.js adds the __Secure- prefix to its cookie when the site is served over HTTPS.
  const secureCookie = requestHeaders.get("cookie")?.includes("__Secure-authjs.session-token") ?? false;
  const token = await getToken({
    req: { headers: requestHeaders },
    secret: process.env.AUTH_SECRET,
    secureCookie,
  });
  return token?.accessToken;
}

/**
 * Checks the session, and the role when one is given, then returns the API token.
 * Route Handlers call this themselves: middleware is only the first gate.
 */
export async function requireAccessToken(role?: Role): Promise<string> {
  const session = await auth();
  const token = session ? await readAccessToken() : undefined;
  if (!session || !token) throw new ApiError(401, "UNAUTHENTICATED", "Your session has ended. Sign in again.");
  if (role && session.user.role !== role) {
    throw new ApiError(403, "FORBIDDEN", `This action needs the ${role} role.`);
  }
  return token;
}
