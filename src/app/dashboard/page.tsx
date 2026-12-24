import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Notice } from "@/components/Notice";
import { BookingForm } from "@/features/bookings/BookingForm";
import { BookingList } from "@/features/bookings/BookingList";

// Rendered per request, because it reads the session. The list and form inside are Client
// Components: TanStack Query loads and updates the bookings in the browser.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "My bookings" };

type Props = { searchParams: Promise<{ event?: string | string[] }> };

export default async function DashboardPage({ searchParams }: Props) {
  const session = await auth();
  if (!session) redirect("/login?callbackUrl=/dashboard");

  if (session.user.role === "staff") {
    return (
      <Notice
        title="Staff accounts don’t hold bookings"
        action={
          <Link href="/staff" className="btn btn-primary">
            Open the staff desk
          </Link>
        }
      >
        Sign in as a student to reserve seats.
      </Notice>
    );
  }

  const { event } = await searchParams;
  return (
    <>
      <h1 className="text-4xl sm:text-5xl">My bookings</h1>
      <p className="text-muted mt-2">Signed in as {session.user.name}</p>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
        <BookingForm initialEventId={typeof event === "string" ? event : undefined} />
        <section aria-label="Your reservations">
          <BookingList />
        </section>
      </div>
    </>
  );
}
