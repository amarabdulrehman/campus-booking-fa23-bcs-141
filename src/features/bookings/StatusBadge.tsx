import { Check, CheckCheck, Clock, X, type LucideIcon } from "lucide-react";
import type { BookingStatus } from "@/lib/types";

const STYLES: Record<BookingStatus, { colour: string; Icon: LucideIcon }> = {
  pending: { colour: "bg-status-pending", Icon: Clock },
  confirmed: { colour: "bg-status-confirmed", Icon: Check },
  completed: { colour: "bg-status-completed", Icon: CheckCheck },
  cancelled: { colour: "bg-line", Icon: X },
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const { colour, Icon } = STYLES[status];
  return (
    <span className={`${colour} text-ink inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm leading-tight font-semibold capitalize`}>
      <Icon aria-hidden className="size-3.5" strokeWidth={2.75} />
      {status}
    </span>
  );
}
