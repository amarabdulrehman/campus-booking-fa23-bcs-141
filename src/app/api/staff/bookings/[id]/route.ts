import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { changeBookingStatus } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { route } from "@/lib/route";
import { requireAccessToken } from "@/lib/session";

const bodySchema = z.object({ status: z.enum(["confirmed", "completed", "cancelled"]) });

export const PATCH = route(
  "/api/staff/bookings/[id]",
  async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const token = await requireAccessToken("staff");
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new ApiError(422, "VALIDATION_FAILED", "Choose a valid status.");

    const booking = await changeBookingStatus(token, (await params).id, parsed.data.status);
    revalidatePath(`/resources/${booking.resourceId}`); // cancelling gives seats back
    return NextResponse.json(booking);
  },
);
