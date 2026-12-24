import { NextResponse } from "next/server";
import { listAllBookings } from "@/lib/api";
import { route } from "@/lib/route";
import { requireAccessToken } from "@/lib/session";

// The role is checked here as well as in middleware, so this data is safe even if middleware is bypassed.
export const GET = route("/api/staff/bookings", async () => {
  const token = await requireAccessToken("staff");
  return NextResponse.json({ data: await listAllBookings(token) });
});
