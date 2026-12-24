"use client";

import { Footer } from "@/components/Footer";
import "./globals.css";

/** Replaces the root layout when the layout itself fails, so it brings its own footer. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
          <h1 className="text-3xl">Campus Booking couldn’t load</h1>
          <button type="button" className="btn btn-primary" onClick={reset}>
            Try again
          </button>
        </main>
        <Footer />
      </body>
    </html>
  );
}
