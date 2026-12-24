import { NextResponse, type NextRequest } from "next/server";
import { listResources } from "@/lib/api";
import { route } from "@/lib/route";

export const GET = route("/api/resources", async (request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  return NextResponse.json(
    await listResources({
      page: Number(params.get("page")) || 1,
      limit: Number(params.get("limit")) || 6,
      q: params.get("q") ?? "",
    }),
  );
});
