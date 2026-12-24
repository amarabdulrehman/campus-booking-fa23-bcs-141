"use client";

import Link from "next/link";
import { formatDate, formatTime, plural } from "@/lib/format";
import { useMyBookings, type BookingRow } from "./hooks";
import { StatusBadge } from "./StatusBadge";

export function BookingList() {
  const { data, error, isPending, isFetching, refetch } = useMyBookings();

  if (isPending) {
    return (
      <div role="status" aria-label="Loading your bookings" className="animate-pulse space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-paper/70 h-24 rounded-2xl" />
        ))}
      </div>
    );
  }

  // Keep showing the last good list if only a background refresh failed.
  if (!data) {
    return (
      <div role="alert" className="panel text-center">
        <h3 className="text-xl">Your bookings could not be loaded</h3>
        <p className="text-muted mt-2">{error?.message}</p>
        <button type="button" className="btn btn-secondary mt-4" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? "Trying again…" : "Try again"}
        </button>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="panel text-center">
        <h3 className="text-xl">No bookings yet</h3>
        <p className="text-muted mt-2">
          Pick an event in the form, or{" "}
          <Link href="/resources" className="link">
            browse the full list
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <ul aria-label="Your bookings" className="space-y-3">
      {data.map((booking) => (
        <BookingItem key={booking.id} booking={booking} />
      ))}
    </ul>
  );
}

function BookingItem({ booking }: { booking: BookingRow }) {
  return (
    <li className={`panel flex flex-wrap items-center justify-between gap-x-6 gap-y-3 ${booking.optimistic ? "opacity-60" : ""}`}>
      <div>
        <h3 className="text-lg">{booking.resourceTitle}</h3>
        <p className="text-muted text-sm">
          {formatDate(booking.startsAt)}, {formatTime(booking.startsAt)}, {booking.venue}
        </p>
      </div>
      <p className="flex items-center gap-4">
        <span className="font-semibold tabular-nums">{plural(booking.seats, "seat")}</span>
        {booking.optimistic ? <span className="text-muted text-sm font-semibold">Saving…</span> : <StatusBadge status={booking.status} />}
      </p>
    </li>
  );
}
