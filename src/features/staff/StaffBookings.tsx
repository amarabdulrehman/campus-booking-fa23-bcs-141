"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useRef, useState } from "react";
import { StatusBadge } from "@/features/bookings/StatusBadge";
import { tone } from "@/features/resources/tone";
import { formatDate, formatDay, formatMonth, plural } from "@/lib/format";
import { requestJson } from "@/lib/request";
import type { Booking, BookingStatus } from "@/lib/types";

const staffKey = ["staff", "bookings"] as const;

type NextStatus = Exclude<BookingStatus, "pending">;

const ACTIONS: Record<BookingStatus, { to: NextStatus; label: string }[]> = {
  pending: [
    { to: "confirmed", label: "Confirm" },
    { to: "cancelled", label: "Cancel" },
  ],
  confirmed: [
    { to: "completed", label: "Complete" },
    { to: "cancelled", label: "Cancel" },
  ],
  completed: [],
  cancelled: [],
};

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"] as const;

export function StaffBookings({ initialBookings }: { initialBookings: Booking[] }) {
  const queryClient = useQueryClient();
  const { data: bookings } = useQuery({
    queryKey: staffKey,
    queryFn: async () => (await requestJson<{ data: Booking[] }>("/api/staff/bookings")).data,
    initialData: initialBookings,
  });

  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [search, setSearch] = useState("");
  const [toCancel, setToCancel] = useState<Booking | null>(null);

  const changeStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: NextStatus }) =>
      requestJson<Booking>(`/api/staff/bookings/${id}`, { method: "PATCH", body: { status } }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: staffKey }),
  });

  if (bookings.length === 0) {
    return (
      <div className="panel mt-8 py-12 text-center">
        <h2 className="text-2xl">Nothing to review</h2>
        <p className="text-muted mt-2">New reservations from students appear here.</p>
      </div>
    );
  }

  const words = search.trim().toLowerCase();
  const found = bookings.filter(({ resourceTitle, studentName }) => `${resourceTitle} ${studentName}`.toLowerCase().includes(words));
  const withStatus = (status: (typeof FILTERS)[number]) => (status === "all" ? found : found.filter((b) => b.status === status));
  const shown = withStatus(filter);

  const act = (booking: Booking, status: NextStatus) =>
    status === "cancelled" ? setToCancel(booking) : changeStatus.mutate({ id: booking.id, status });

  return (
    <>
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
              className="border-line bg-paper hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3.5 font-medium capitalize transition-colors aria-pressed:text-white"
            >
              {status}
              <span className="font-bold tabular-nums">{withStatus(status).length}</span>
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <Search aria-hidden className="text-muted pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Find a student or event"
            placeholder="Student or event"
            className="field pl-11"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {changeStatus.isError && (
        <p role="alert" className="bg-danger-soft border-danger text-danger mt-5 rounded-lg border px-4 py-3 font-medium">
          {changeStatus.error.message}
        </p>
      )}

      {shown.length === 0 ? (
        <p role="status" className="border-muted/40 text-muted mt-5 rounded-2xl border-2 border-dashed px-6 py-14 text-center text-lg">
          No reservations match.
        </p>
      ) : (
        <ul aria-label="All reservations" className="divide-line bg-paper ticket-shadow mt-5 divide-y overflow-hidden rounded-2xl">
          {shown.map((booking) => (
            <li
              key={booking.id}
              className="hover:bg-desk/50 grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 px-4 py-4 transition-colors sm:px-5 md:grid-cols-[3.5rem_minmax(0,1fr)_5rem_8rem_13.5rem]"
            >
              <p
                aria-hidden
                className={`${booking.status === "cancelled" ? "tone-spent" : tone(booking.category)} rounded-lg bg-(--tone) py-1.5 text-center text-(--tone-ink)`}
              >
                <span className="font-display block text-2xl leading-none font-bold">{formatDay(booking.startsAt)}</span>
                <span className="block text-sm font-semibold">{formatMonth(booking.startsAt)}</span>
              </p>
              <div>
                <h2 className="text-lg leading-tight sm:text-xl">{booking.resourceTitle}</h2>
                <p className="text-muted mt-0.5">
                  {booking.studentName}, {formatDate(booking.startsAt)}
                </p>
              </div>
              <div className="col-start-2 flex items-center gap-3 md:contents">
                <p className="font-semibold tabular-nums">{plural(booking.seats, "seat")}</p>
                <p>
                  <StatusBadge status={booking.status} />
                </p>
              </div>
              <div className="col-start-2 flex gap-2 empty:hidden md:col-start-auto md:justify-end">
                {ACTIONS[booking.status].map(({ to, label }) => (
                  <button
                    key={to}
                    type="button"
                    className={`btn px-4 ${to === "cancelled" ? "btn-danger" : "btn-primary"}`}
                    disabled={changeStatus.isPending}
                    aria-label={`${label} ${booking.studentName}’s booking for ${booking.resourceTitle}`}
                    onClick={() => act(booking, to)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      {toCancel && (
        <CancelDialog
          booking={toCancel}
          onClose={() => setToCancel(null)}
          onConfirm={() => changeStatus.mutate({ id: toCancel.id, status: "cancelled" })}
        />
      )}
    </>
  );
}

/** Cancelling cannot be undone, so it asks first. A native dialog traps focus and closes on Escape by itself. */
function CancelDialog({ booking, onClose, onConfirm }: { booking: Booking; onClose: () => void; onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement | null>(null);
  return (
    <dialog
      ref={(node) => {
        dialog.current = node;
        if (node && !node.open) node.showModal();
      }}
      onClose={onClose}
      aria-labelledby="cancel-title"
      className="bg-paper backdrop:bg-pine-deep/60 m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl p-6 sm:p-8"
    >
      <h2 id="cancel-title" className="text-2xl">
        Cancel this booking?
      </h2>
      <p className="text-muted mt-3">
        {booking.studentName} loses {plural(booking.seats, "seat")} for {booking.resourceTitle}, and other students can book{" "}
        {booking.seats === 1 ? "it" : "them"}. This can’t be undone.
      </p>
      <div className="mt-7 flex flex-wrap justify-end gap-3">
        <button type="button" className="btn btn-secondary" onClick={() => dialog.current?.close()}>
          Keep booking
        </button>
        <button
          type="button"
          className="btn bg-danger text-white hover:brightness-90"
          onClick={() => {
            onConfirm();
            dialog.current?.close();
          }}
        >
          Cancel booking
        </button>
      </div>
    </dialog>
  );
}
