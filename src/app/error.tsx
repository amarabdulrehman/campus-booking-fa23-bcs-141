"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { Notice } from "@/components/Notice";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const retry = () =>
    startTransition(() => {
      router.refresh(); // ask the server again, then clear the error
      reset();
    });
  return (
    <Notice
      title="This page couldn’t load"
      action={
        <button type="button" className="btn btn-primary" onClick={retry}>
          Try again
        </button>
      }
    >
      The booking service is not responding right now. Your existing bookings are safe.
    </Notice>
  );
}
