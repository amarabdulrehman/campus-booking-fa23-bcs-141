import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { CORRELATION_HEADER, resolveCorrelationId } from "@/lib/correlation";
import { logger, requestContext } from "@/lib/logger";

const isUnder = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

export default async function middleware(request: NextRequest) {
  const correlationId = resolveCorrelationId(request.headers);
  return requestContext.run({ correlationId }, async () => {
    logger.info({ method: request.method, path: request.nextUrl.pathname }, "request received");

    // Pass the id on to the page or Route Handler, and send it back to the caller.
    const headers = new Headers(request.headers);
    headers.set(CORRELATION_HEADER, correlationId);
    const response = await guard(request, headers);
    response.headers.set(CORRELATION_HEADER, correlationId);
    return response;
  });
}

async function guard(request: NextRequest, headers: Headers): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const staffOnly = isUnder(pathname, "/staff");

  // The session is read only where it matters, so public pages stay fast and cacheable.
  if (staffOnly || isUnder(pathname, "/dashboard")) {
    const session = await auth();
    if (!session) {
      logger.info({ path: pathname }, "redirected to login");
      const login = new URL("/login", request.url);
      login.searchParams.set("callbackUrl", pathname + search);
      return NextResponse.redirect(login);
    }
    if (staffOnly && session.user.role !== "staff") {
      logger.warn({ path: pathname, role: session.user.role }, "access denied");
      return NextResponse.rewrite(new URL("/forbidden", request.url), { status: 403, request: { headers } });
    }
  }
  return NextResponse.next({ request: { headers } });
}

export const config = {
  runtime: "nodejs", // pino needs Node.js APIs
  matcher: ["/((?!_next/static|_next/image|icon.svg).*)"],
};
