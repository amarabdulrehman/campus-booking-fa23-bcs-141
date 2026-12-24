import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { bookingSchema } from "@/features/bookings/schema";
import { createBooking, listMyBookings } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { route } from "@/lib/route";
import { requireAccessToken } from "@/lib/session";

export const GET = route("/api/bookings", async () => {
  const token = await requireAccessToken("student");
  return NextResponse.json({ data: await listMyBookings(token) });
});

export const POST = route("/api/bookings", async (request: Request) => {
  const token = await requireAccessToken("student");
  const parsed = bookingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(422, "VALIDATION_FAILED", parsed.error.issues[0].message);

  const booking = await createBooking(token, parsed.data);
  revalidatePath(`/resources/${booking.resourceId}`); // refresh the ISR page's seat count now
  return NextResponse.json(booking, { status: 201 });
});
