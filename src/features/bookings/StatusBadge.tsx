import type { BookingStatus } from "@/lib/types";

const STYLES: Record<BookingStatus, string> = {
  pending: "bg-stub-talk",
  confirmed: "bg-stub-workshop",
  completed: "bg-stub-career",
  cancelled: "bg-line",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`${STYLES[status]} rounded-md px-2.5 py-1 text-sm font-semibold capitalize`}>{status}</span>;
}
