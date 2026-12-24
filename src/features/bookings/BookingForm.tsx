"use client";

import { CircleAlert, CircleCheck, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { FieldError } from "@/components/FieldError";
import { EventArt } from "@/features/resources/EventArt";
import { SeatMap } from "@/features/resources/SeatMap";
import { tone } from "@/features/resources/tone";
import { formatDate, formatTime, plural } from "@/lib/format";
import type { Resource } from "@/lib/types";
import { useCreateBooking, useEventOptions } from "./hooks";
import { bookingSchema, MAX_SEATS } from "./schema";

type FieldErrors = { resourceId?: string; seats?: string };

export function BookingForm({ initialEventId = "" }: { initialEventId?: string }) {
  const events = useEventOptions();
  const createBooking = useCreateBooking();
  const [eventId, setEventId] = useState(initialEventId);
  const [seats, setSeats] = useState("1");
  const [errors, setErrors] = useState<FieldErrors>({});

  // A link may name an event that no longer exists: treat that as nothing chosen.
  const event = events.data?.find(({ id }) => id === eventId);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = bookingSchema.safeParse({
      resourceId: event?.id ?? "",
      seats: seats.trim() === "" ? undefined : Number(seats),
    });
    if (!parsed.success || !event) {
      const issue = (field: string) => parsed.error?.issues.find((i) => i.path[0] === field)?.message;
      createBooking.reset();
      setErrors({ resourceId: issue("resourceId"), seats: issue("seats") });
      return;
    }
    setErrors({});
    createBooking.mutate({ event, seats: parsed.data.seats }, { onSuccess: () => setSeats("1") });
  }

  function change(update: () => void) {
    update();
    setErrors({});
    if (!createBooking.isPending) createBooking.reset(); // an old message must not sit next to new input
  }

  const wanted = Number(seats);
  const wantedSeats = Number.isInteger(wanted) ? Math.min(Math.max(wanted, 0), MAX_SEATS) : 0;
  const step = (by: 1 | -1) => change(() => setSeats(String(Math.min(Math.max(wantedSeats + by, 1), MAX_SEATS))));

  return (
    <form onSubmit={handleSubmit} noValidate className="panel space-y-5" aria-labelledby="booking-form-title">
      <h2 id="booking-form-title" className="text-3xl">
        Reserve seats
      </h2>

      <div>
        <label htmlFor="event" className="mb-1.5 block font-semibold">
          Event
        </label>
        <select
          id="event"
          className="field"
          value={event?.id ?? ""}
          onChange={(e) => change(() => setEventId(e.target.value))}
          disabled={!events.data}
          aria-invalid={!!errors.resourceId}
          aria-describedby="event-error"
        >
          <option value="">{events.isPending ? "Loading events…" : "Choose an event"}</option>
          {/* Full events stay selectable: this count may be out of date, and the API has the final word. */}
          {events.data?.map(({ id, title, seatsAvailable }) => (
            <option key={id} value={id}>
              {title} ({seatsAvailable ? `${seatsAvailable} left` : "full"})
            </option>
          ))}
        </select>
        <FieldError id="event-error">{errors.resourceId}</FieldError>
        {events.isError && (
          <p className="text-danger mt-1 text-sm font-medium">
            Events could not be loaded.{" "}
            <button type="button" className="cursor-pointer underline" onClick={() => events.refetch()}>
              Try again
            </button>
          </p>
        )}
      </div>

      {event && <EventPreview event={event} seats={wantedSeats} />}

      <div>
        <label htmlFor="seats" className="mb-1.5 block font-semibold">
          Seats
        </label>
        <div className="flex gap-2">
          <button type="button" className="btn btn-secondary w-12 shrink-0 px-0" aria-label="One fewer" onClick={() => step(-1)} disabled={wantedSeats <= 1}>
            <Minus aria-hidden className="size-4" />
          </button>
          <input
            id="seats"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_SEATS}
            className="field font-display [appearance:textfield] text-center text-xl font-bold [&::-webkit-inner-spin-button]:appearance-none"
            value={seats}
            onChange={(e) => change(() => setSeats(e.target.value))}
            aria-invalid={!!errors.seats}
            aria-describedby="seats-error"
          />
          <button type="button" className="btn btn-secondary w-12 shrink-0 px-0" aria-label="One more" onClick={() => step(1)} disabled={wantedSeats >= MAX_SEATS}>
            <Plus aria-hidden className="size-4" />
          </button>
        </div>
        <FieldError id="seats-error">{errors.seats}</FieldError>
      </div>

      <button className="btn btn-primary min-h-12 w-full text-base" disabled={createBooking.isPending}>
        {createBooking.isPending ? "Reserving…" : "Reserve"}
      </button>

      {createBooking.isError && (
        <div role="alert" className="bg-danger-soft border-danger text-danger flex gap-3 rounded-lg border px-4 py-3">
          <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-bold">Booking not made</p>
            <p>{createBooking.error.message}</p>
          </div>
        </div>
      )}
      {createBooking.isSuccess && (
        <p role="status" className="bg-status-confirmed/40 flex gap-3 rounded-lg px-4 py-3 font-medium">
          <CircleCheck aria-hidden className="text-pine mt-0.5 size-5 shrink-0" />
          <span>
            Reserved {plural(createBooking.data.seats, "seat")} for {createBooking.data.resourceTitle}.
          </span>
        </p>
      )}
    </form>
  );
}

/** The chosen event, with the seats being asked for lit up on its seat map. */
function EventPreview({ event, seats }: { event: Resource; seats: number }) {
  const { category, id, startsAt, venue, capacity, seatsAvailable } = event;
  return (
    <div className={`${tone(category)} overflow-hidden rounded-xl bg-(--tone-light) text-(--tone-ink)`}>
      <EventArt category={category} seed={id} className="h-16" />
      <div className="px-4 pt-3 pb-4">
        <p className="text-sm font-medium">
          {formatDate(startsAt)}, {formatTime(startsAt)}
          <br />
          {venue}
        </p>
        <SeatMap
          capacity={capacity}
          available={seatsAvailable}
          selected={seats}
          className="mx-auto mt-3 max-h-40 w-full [--seat-free:#fff] [--seat-selected:var(--tone)] [&_.seat-selected]:stroke-(--tone-ink) [&_.seat-selected]:stroke-[0.16]"
        />
      </div>
    </div>
  );
}
