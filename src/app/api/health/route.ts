import { NextResponse } from "next/server";
import { listResources } from "@/lib/api";
import { route } from "@/lib/route";

export const dynamic = "force-dynamic";

export const GET = route("/api/health", async () => {
  // A one-row read goes through the API to its database, so "up" means it can really serve events.
  const api = await listResources({ limit: 1 }, { timeoutMs: 4000 }).then(
    () => "up" as const,
    () => "down" as const,
  );
  const healthy = api === "up";
  return NextResponse.json(
    {
      status: healthy ? "healthy" : "unhealthy",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: { api },
    },
    { status: healthy ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
});
