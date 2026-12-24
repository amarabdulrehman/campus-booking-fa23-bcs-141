import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { StaffBookings } from "@/features/staff/StaffBookings";
import { listAllBookings } from "@/lib/api";
import { withCorrelation } from "@/lib/correlation";
import { requireAccessToken } from "@/lib/session";

// SSR: staff must act on current data, and it is private, so it is never cached.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Staff desk" };

export default async function StaffPage() {
  // Checked again on the server. Middleware is only the first gate.
  const session = await auth();
  if (!session) redirect("/login?callbackUrl=/staff");
  if (session.user.role !== "staff") redirect("/forbidden");

  const bookings = await withCorrelation(await headers(), async () => listAllBookings(await requireAccessToken("staff")));

  return (
    <>
      <h1 className="text-4xl sm:text-5xl">Staff desk</h1>
      <p className="text-muted mt-2">Confirm, complete or cancel reservations. A status can only move forward.</p>
      <StaffBookings initialBookings={bookings} />
    </>
  );
}
