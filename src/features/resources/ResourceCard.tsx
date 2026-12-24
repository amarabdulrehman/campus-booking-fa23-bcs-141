import Link from "next/link";
import { formatDate, formatTime } from "@/lib/format";
import type { Resource } from "@/lib/types";
import { stubColor } from "./stub";

export function ResourceCard({ resource }: { resource: Resource }) {
  const { id, title, category, venue, startsAt, seatsAvailable, capacity } = resource;
  const soldOut = seatsAvailable === 0;

  return (
    <article className="ticket group relative h-full transition-transform hover:-translate-y-0.5">
      <div className="flex flex-col p-5">
        <p className="text-muted text-sm font-medium">{category}</p>
        <h2 className="mt-1 text-xl leading-snug">
          {/* The link covers the whole card, but its accessible name stays the title. */}
          <Link href={`/resources/${id}`} className="group-hover:text-pine after:absolute after:inset-0 after:content-['']">
            {title}
          </Link>
        </h2>
        <p className="text-muted mt-auto pt-4 text-sm leading-relaxed">
          <time dateTime={startsAt}>
            {formatDate(startsAt)}, {formatTime(startsAt)}
          </time>
          <br />
          {venue}
        </p>
      </div>
      <div className={`ticket-stub ${soldOut ? "bg-line" : stubColor(category)}`}>
        {soldOut ? (
          <p className="font-display text-xl leading-tight font-bold">No seats left</p>
        ) : (
          <p>
            <span className="font-display block text-4xl leading-none font-bold">{seatsAvailable}</span>
            <span className="mt-1 block text-sm font-semibold">{seatsAvailable === 1 ? "seat" : "seats"} left</span>
            <span className="block text-sm">of {capacity}</span>
          </p>
        )}
      </div>
    </article>
  );
}
