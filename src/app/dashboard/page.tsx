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
    <div className="page">
      <h1 className="text-5xl tracking-[-0.03em] sm:text-7xl">My bookings</h1>
      <p className="text-muted mt-3 text-lg">Signed in as {session.user.name}</p>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[23rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-24">
          <BookingForm initialEventId={typeof event === "string" ? event : undefined} />
        </div>
        <section aria-label="Your reservations">
          <BookingList />
        </section>
      </div>
    </div>
  );
}
