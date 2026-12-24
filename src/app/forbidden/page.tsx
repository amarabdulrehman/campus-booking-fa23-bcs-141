import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/Notice";

export const metadata: Metadata = { title: "Staff only" };

export default function ForbiddenPage() {
  return (
    <Notice
      code="403"
      title="403: this page is for staff"
      action={
        <>
          <Link href="/dashboard" className="btn btn-primary">
            Go to my bookings
          </Link>
          <Link href="/resources" className="btn btn-secondary">
            Browse events
          </Link>
        </>
      }
    >
      You are signed in, but your account does not have the staff role.
    </Notice>
  );
}
