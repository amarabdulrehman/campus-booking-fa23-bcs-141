"use client";

import { useState } from "react";
import { FieldError } from "@/components/FieldError";
import { plural } from "@/lib/format";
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

  return (
    <form onSubmit={handleSubmit} noValidate className="panel space-y-4" aria-labelledby="booking-form-title">
      <h2 id="booking-form-title" className="text-2xl">
        Reserve seats
      </h2>

      <div>
        <label htmlFor="event" className="mb-1 block font-medium">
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

      <div>
        <label htmlFor="seats" className="mb-1 block font-medium">
          Seats
        </label>
        <input
          id="seats"
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_SEATS}
          className="field"
          value={seats}
          onChange={(e) => change(() => setSeats(e.target.value))}
          aria-invalid={!!errors.seats}
          aria-describedby="seats-error"
        />
        <FieldError id="seats-error">{errors.seats}</FieldError>
      </div>

      <button className="btn btn-primary w-full" disabled={createBooking.isPending}>
        {createBooking.isPending ? "Reserving…" : "Reserve"}
      </button>

      {createBooking.isError && (
        <div role="alert" className="bg-danger-soft border-danger text-danger rounded-lg border px-4 py-3">
          <p className="font-bold">Booking not made</p>
          <p>{createBooking.error.message}</p>
        </div>
      )}
      {createBooking.isSuccess && (
        <p role="status" className="bg-stub-workshop/40 rounded-lg px-4 py-3 font-medium">
          Reserved {plural(createBooking.data.seats, "seat")} for {createBooking.data.resourceTitle}.
        </p>
      )}
    </form>
  );
}
