import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <section className="panel mx-auto max-w-md sm:p-8">
      <h1 className="text-3xl">Sign in</h1>
      <p className="text-muted mt-2">Students reserve seats. Staff confirm them.</p>
      {/* useSearchParams needs a boundary so the rest of the page can stay static. */}
      <Suspense>
        <LoginForm />
      </Suspense>
      <div className="border-line text-muted mt-6 border-t pt-4 text-sm">
        <p>Exam test accounts, password pass1234:</p>
        <p className="text-ink font-medium">student1 or staff1</p>
      </div>
    </section>
  );
}
