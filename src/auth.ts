import NextAuth, { CredentialsSignin, type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { login } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { logger } from "@/lib/logger";
import { loginSchema } from "@/features/auth/schema";
import type { Role } from "@/lib/types";

declare module "next-auth" {
  interface User {
    role: Role;
    accessToken: string;
  }
  interface Session {
    user: { id: string; role: Role } & DefaultSession["user"];
  }
}
declare module "@auth/core/jwt" {
  interface JWT {
    role: Role;
    accessToken: string;
    accessTokenExpires: number;
  }
}

const SESSION_SECONDS = 2 * 60 * 60;

/** Lets the login page tell "wrong password" apart from "the API is down". */
class ApiUnavailable extends CredentialsSignin {
  code = "api_unavailable";
}

/** Reads the expiry out of the API's token, so our session never outlives it. */
function expiryOf(accessToken: string): number {
  try {
    const { exp } = JSON.parse(Buffer.from(accessToken.split(".")[1], "base64url").toString());
    if (typeof exp === "number") return exp * 1000;
  } catch {
    // Not a JWT: fall through to our own limit.
  }
  return Date.now() + SESSION_SECONDS * 1000;
}

export const { handlers, auth } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: SESSION_SECONDS },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { username: {}, password: { type: "password" } },
      async authorize(input) {
        const parsed = loginSchema.safeParse(input);
        if (!parsed.success) return null;
        try {
          const { accessToken, user } = await login(parsed.data);
          return { id: user.id, name: user.name ?? user.username, role: user.role, accessToken };
        } catch (err) {
          if (err instanceof ApiError && err.status < 500) return null;
          throw new ApiUnavailable();
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.accessToken = user.accessToken;
        token.accessTokenExpires = expiryOf(user.accessToken);
      }
      return Date.now() < token.accessTokenExpires ? token : null;
    },
    // The browser can read the session, so it gets the role but never the access token.
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.role = token.role;
      return session;
    },
  },
  logger: {
    error: (err) => logger.warn({ reason: err.name }, "auth error"),
    warn: (code) => logger.debug({ code }, "auth warning"),
    debug: () => {},
  },
});
