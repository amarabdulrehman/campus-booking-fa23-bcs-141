"use client";

import { Eye, EyeOff } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useRef, useState } from "react";
import { FieldError } from "@/components/FieldError";
import { loginSchema } from "./schema";

/** The accounts named in the exam paper. A tap fills in the form. */
const TEST_ACCOUNTS = ["student1", "staff1"];
const TEST_PASSWORD = "pass1234";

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
  const [showPassword, setShowPassword] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  function fillIn(username: string) {
    const fields = form.current?.elements;
    (fields?.namedItem("username") as HTMLInputElement).value = username;
    (fields?.namedItem("password") as HTMLInputElement).value = TEST_PASSWORD;
    setErrors({});
  }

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
    <form ref={form} onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
      <div>
        <label htmlFor="username" className="mb-1.5 block font-semibold">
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
        <label htmlFor="password" className="mb-1.5 block font-semibold">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            className="field pr-12"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby="password-error"
          />
          <button
            type="button"
            className="text-muted hover:text-ink absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-lg"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
          </button>
        </div>
        <FieldError id="password-error">{errors.password}</FieldError>
      </div>
      {errors.form && (
        <p role="alert" className="bg-danger-soft text-danger rounded-lg px-4 py-3 font-medium">
          {errors.form}
        </p>
      )}
      <button className="btn btn-primary min-h-12 w-full text-base" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <div className="border-line flex flex-wrap items-center gap-2 border-t pt-5">
        <p className="text-muted w-full">Exam test accounts, password {TEST_PASSWORD}:</p>
        {TEST_ACCOUNTS.map((username) => (
          <button key={username} type="button" className="btn btn-secondary px-4" onClick={() => fillIn(username)}>
            {username}
          </button>
        ))}
      </div>
    </form>
  );
}
