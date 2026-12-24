import { handlers } from "@/auth";
import { route } from "@/lib/route";

export const GET = route("/api/auth", handlers.GET);
export const POST = route("/api/auth", handlers.POST);
