import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/LoginForm";
import { EventArt } from "@/features/resources/EventArt";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="page">
      <section className="ticket-shadow mx-auto max-w-4xl">
        <div className="ticket max-md:block max-md:[mask:none] md:[--stub:22rem]">
          <div className="p-6 sm:p-10">
            <h1 className="text-4xl sm:text-5xl">Sign in</h1>
            <p className="text-muted mt-2 text-lg">Students reserve seats. Staff confirm them.</p>
            {/* useSearchParams needs a boundary so the rest of the page can stay static. */}
            <Suspense fallback={<div className="h-[26rem]" />}>
              <LoginForm />
            </Suspense>
          </div>
          <div aria-hidden className="tone-showcase relative max-md:hidden">
            <EventArt category="Showcase" seed="stage" className="size-full" />
            <p className="font-display absolute top-8 left-8 rounded-xl bg-(--tone-light) px-4 py-2 text-3xl font-bold text-(--tone-ink)">
              Admit one
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
