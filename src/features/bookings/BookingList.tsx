"use client";

import { useAutoAnimate } from "@formkit/auto-animate/react";
import { CalendarDays, LoaderCircle, MapPin } from "lucide-react";
import Link from "next/link";
import { EventArt } from "@/features/resources/EventArt";
import { tone } from "@/features/resources/tone";
import { formatDate, formatDay, formatMonth, formatTime, plural } from "@/lib/format";
import { useMyBookings, type BookingRow } from "./hooks";
import { StatusBadge } from "./StatusBadge";

export function BookingList() {
  const { data, error, isPending, isFetching, refetch } = useMyBookings();
  const [list] = useAutoAnimate<HTMLUListElement>(); // rows slide in when booked, and back out on a rollback

  if (isPending) {
    return (
      <div role="status" aria-label="Loading your bookings" className="animate-pulse space-y-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-paper/70 h-32 rounded-2xl" />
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
      <div className="border-muted/40 rounded-2xl border-2 border-dashed px-6 py-16 text-center">
        <h3 className="text-3xl">No bookings yet</h3>
        <p className="text-muted mt-2 text-lg">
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
    <>
      <Summary bookings={data} />
      <ul ref={list} aria-label="Your bookings" className="mt-5 space-y-4">
        {data.map((booking, i) => (
          // Numbered from the oldest booking up. New ones go on top, so a row keeps its key
          // when the API's answer replaces the optimistic copy, and does not animate twice.
          <BookingItem key={data.length - i} booking={booking} />
        ))}
      </ul>
    </>
  );
}

function Summary({ bookings }: { bookings: BookingRow[] }) {
  const active = bookings.filter(({ status }) => status === "pending" || status === "confirmed");
  const next = active.map(({ startsAt }) => startsAt).sort()[0];
  const facts = [
    { label: "Seats held", value: active.reduce((sum, { seats }) => sum + seats, 0) },
    { label: "Waiting for staff", value: active.filter(({ status }) => status === "pending").length },
    { label: "Next event", value: next ? `${formatDay(next)} ${formatMonth(next)}` : "None" },
  ];
  return (
    <dl className="divide-line border-line grid grid-cols-3 divide-x border-y py-4">
      {facts.map(({ label, value }) => (
        <div key={label} className="flex flex-col-reverse justify-end px-3 first:pl-0 sm:px-6">
          <dt className="text-muted text-sm sm:text-base">{label}</dt>
          <dd className="font-display text-2xl font-bold tracking-tight sm:text-4xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function BookingItem({ booking }: { booking: BookingRow }) {
  const { category, resourceId, resourceTitle, startsAt, venue, seats, status, optimistic } = booking;
  const cancelled = status === "cancelled";
  return (
    <li className={`ticket-shadow ${optimistic ? "opacity-65" : ""}`}>
      <div className={`${cancelled ? "tone-spent" : tone(category)} ticket min-h-32 [--stub:7.25rem] sm:[--stub:10rem]`}>
        <div className="grid grid-cols-[4.25rem_minmax(0,1fr)] sm:grid-cols-[7rem_minmax(0,1fr)]">
          <div className="relative grid place-items-center bg-(--tone)">
            {!cancelled && <EventArt category={category} seed={resourceId} className="col-start-1 row-start-1 size-full" />}
            <p aria-hidden className="bg-paper text-ink z-1 col-start-1 row-start-1 w-13 rounded-lg py-1.5 text-center sm:w-16 sm:py-2">
              <span className="font-display block text-2xl leading-none font-bold sm:text-3xl">{formatDay(startsAt)}</span>
              <span className="text-muted block text-sm font-semibold">{formatMonth(startsAt)}</span>
            </p>
          </div>
          <div className="self-center px-3.5 py-4 sm:px-6">
            <h3 className={`text-lg leading-tight sm:text-2xl ${cancelled ? "text-muted line-through" : ""}`}>{resourceTitle}</h3>
            <p className="text-muted mt-2 space-y-0.5 text-sm sm:text-base">
              <span className="flex items-start gap-1.5">
                <CalendarDays aria-hidden className="mt-0.5 size-4 shrink-0 max-sm:hidden" />
                {formatDate(startsAt)}, {formatTime(startsAt)}
              </span>
              <span className="flex items-start gap-1.5">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 max-sm:hidden" />
                {venue}
              </span>
            </p>
          </div>
        </div>
        <div className="border-line flex flex-col items-center justify-center gap-2.5 border-l-2 border-dashed px-2 text-center">
          <p className="font-display text-xl leading-none font-bold sm:text-2xl">{plural(seats, "seat")}</p>
          {optimistic ? (
            <span className="text-muted flex items-center gap-1.5 text-sm font-semibold">
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
              Saving…
            </span>
          ) : (
            <StatusBadge status={status} />
          )}
        </div>
      </div>
    </li>
  );
}
