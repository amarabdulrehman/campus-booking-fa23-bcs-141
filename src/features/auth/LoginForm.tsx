"use client";

import { useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useState } from "react";
import { FieldError } from "@/components/FieldError";
import { loginSchema } from "./schema";

/** Only paths on this site are followed, so a crafted link cannot send people elsewhere after sign-in. */
function safePath(path: string | null): string | null {
  if (!path) return null;
  const url = new URL(path, window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search : null;
}

export function LoginForm() {
  const callbackUrl = useSearchParams().get("callbackUrl");
  const [errors, setErrors] = useState<{ username?: string; password?: string; form?: string }>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = loginSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      const issue = (field: string) => parsed.error.issues.find((i) => i.path[0] === field)?.message;
      setErrors({ username: issue("username"), password: issue("password") });
      return;
    }

    setErrors({});
    setPending(true);
    try {
      const result = await signIn("credentials", { ...parsed.data, redirect: false });
      if (result?.error) {
        const form =
          result.code === "api_unavailable"
            ? "The booking service is not responding. Try again in a moment."
            : "Wrong username or password.";
        setErrors({ form });
        setPending(false);
        return;
      }
      const session = await getSession();
      const home = session?.user.role === "staff" ? "/staff" : "/dashboard";
      // A full page load, not router.replace: links prefetched while signed out are cached
      // as redirects to this page, and would send the user straight back here.
      window.location.assign(safePath(callbackUrl) ?? home);
    } catch {
      setErrors({ form: "Could not reach the server. Check your connection and try again." });
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      <div>
        <label htmlFor="username" className="mb-1 block font-medium">
          Username
        </label>
        <input
          id="username"
          name="username"
          className="field"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={!!errors.username}
          aria-describedby="username-error"
        />
        <FieldError id="username-error">{errors.username}</FieldError>
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="field"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          aria-describedby="password-error"
        />
        <FieldError id="password-error">{errors.password}</FieldError>
      </div>
      {errors.form && (
        <p role="alert" className="bg-danger-soft text-danger rounded-lg px-4 py-3 font-medium">
          {errors.form}
        </p>
      )}
      <button className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
