import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/Notice";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Notice
      code="404"
      title="404: we can’t find that page"
      action={
        <Link href="/resources" className="btn btn-primary">
          Browse events
        </Link>
      }
    >
      The link may be old, or the event may have been removed.
    </Notice>
  );
}
