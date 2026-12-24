import { useMemo } from "react";
import { round, seededRandom } from "@/lib/random";

type Props = {
  capacity: number;
  available: number;
  /** Seats the visitor is about to book, lit up among the free ones. */
  selected?: number;
  className?: string;
};

type Seat = { x: number; y: number };

const SPAN = (128 * Math.PI) / 180;

/** Curved rows facing a stage, with exactly `capacity` seats. One unit is the gap between seats. */
function layOut(capacity: number) {
  let rows = 2;
  let radii: number[];
  let room: number[];
  do {
    const nearest = rows * 0.55 + 1.6;
    radii = Array.from({ length: rows }, (_, i) => nearest + i);
    room = radii.map((r) => Math.floor(SPAN * r) + 1);
    rows += 1;
  } while (room.reduce((a, b) => a + b) < capacity);

  // Share the spare places between the rows, so no row is left half empty.
  for (let spare = room.reduce((a, b) => a + b) - capacity, i = 0; spare > 0; spare--, i++) room[i % room.length] -= 1;

  const random = seededRandom(`seats-${capacity}`);
  const seats = radii.flatMap((r, row) =>
    Array.from({ length: room[row] }, (_, i) => {
      const angle = room[row] === 1 ? 0 : SPAN * (i / (room[row] - 1) - 0.5);
      return { x: round(Math.sin(angle) * r), y: round(Math.cos(angle) * r), order: row / radii.length + random() * 0.8 };
    }),
  );
  // The front fills first, roughly. The order is fixed, so a new booking only ever adds seats to the taken ones.
  seats.sort((a, b) => a.order - b.order);
  return { seats, nearest: radii[0], furthest: radii[radii.length - 1] };
}

/** The first free seat, then the others by how close they are to it, so a group sits together. */
const nextTo = (free: Seat[]) => {
  const distance = ({ x, y }: Seat) => Math.hypot(x - free[0].x, y - free[0].y);
  return [...free].sort((a, b) => distance(a) - distance(b));
};

/**
 * One dot per seat: shows at a glance how full an event is, and how much of what is left you are taking.
 * Drawing seats as dots is an idea from https://21st.dev/@paceui/components/dashboard-widget-2
 */
export function SeatMap({ capacity, available, selected = 0, className }: Props) {
  const { seats, nearest, furthest } = useMemo(() => layOut(capacity), [capacity]);
  const taken = capacity - available;
  const chosen = new Set(nextTo(seats.slice(taken)).slice(0, selected));
  const width = round(Math.sin(SPAN / 2) * furthest * 2 + 1.2);
  const top = round(Math.cos(SPAN / 2) * nearest - 1.4);
  const stage = round(Math.sin(SPAN / 2) * nearest - 1.3); // half its width, kept clear of the front row

  return (
    <svg
      viewBox={`${-width / 2} ${top} ${width} ${round(furthest - top + 0.6)}`}
      role="img"
      aria-label={`${taken} of ${capacity} seats taken`}
      className={className}
    >
      <rect x={-stage} y={round(top + 0.7)} width={stage * 2} height="0.6" rx="0.16" fill="currentColor" />
      {seats.map((seat, i) => {
        const state = i < taken ? "taken" : chosen.has(seat) ? "selected" : "free";
        return <circle key={i} cx={seat.x} cy={seat.y} r={state === "selected" ? 0.46 : 0.36} className={DOT[state]} />;
      })}
    </svg>
  );
}

const DOT = {
  taken: "fill-current transition-colors",
  selected: "seat-selected fill-(--seat-selected,var(--color-pine)) transition-colors",
  free: "fill-(--seat-free,var(--color-line)) transition-colors",
};
