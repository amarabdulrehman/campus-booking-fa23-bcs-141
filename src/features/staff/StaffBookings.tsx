"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { StatusBadge } from "@/features/bookings/StatusBadge";
import { formatDate, plural } from "@/lib/format";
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

export function StaffBookings({ initialBookings }: { initialBookings: Booking[] }) {
  const queryClient = useQueryClient();
  const { data: bookings } = useQuery({
    queryKey: staffKey,
    queryFn: async () => (await requestJson<{ data: Booking[] }>("/api/staff/bookings")).data,
    initialData: initialBookings,
  });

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

  return (
    <>
      {changeStatus.isError && (
        <p role="alert" className="bg-danger-soft border-danger text-danger mt-6 rounded-lg border px-4 py-3 font-medium">
          {changeStatus.error.message}
        </p>
      )}
      <ul aria-label="All reservations" className="mt-8 space-y-3">
        {bookings.map((booking) => (
          <li key={booking.id} className="panel grid items-center gap-x-6 gap-y-3 md:grid-cols-[1fr_auto_13rem]">
            <div>
              <h2 className="text-lg">{booking.resourceTitle}</h2>
              <p className="text-muted text-sm">
                {booking.studentName}, {plural(booking.seats, "seat")}, {formatDate(booking.startsAt)}
              </p>
            </div>
            <p>
              <StatusBadge status={booking.status} />
            </p>
            <div className="flex gap-2 md:justify-end">
              {ACTIONS[booking.status].map(({ to, label }) => (
                <button
                  key={to}
                  type="button"
                  className={`btn px-4 ${to === "cancelled" ? "btn-danger" : "btn-primary"}`}
                  disabled={changeStatus.isPending}
                  aria-label={`${label} ${booking.studentName}’s booking for ${booking.resourceTitle}`}
                  onClick={() => changeStatus.mutate({ id: booking.id, status: to })}
                >
                  {label}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
