import { z } from "zod";

export const MAX_SEATS = 5;

const SEATS_MESSAGE = `Enter a whole number from 1 to ${MAX_SEATS}`;

/** Shared by the form and the Route Handler, so both apply the same rules. */
export const bookingSchema = z.object(
  {
    resourceId: z.string({ error: "Choose an event" }).min(1, "Choose an event"),
    seats: z.number({ error: SEATS_MESSAGE }).int(SEATS_MESSAGE).min(1, SEATS_MESSAGE).max(MAX_SEATS, SEATS_MESSAGE),
  },
  { error: "Send a JSON body with resourceId and seats" },
);
