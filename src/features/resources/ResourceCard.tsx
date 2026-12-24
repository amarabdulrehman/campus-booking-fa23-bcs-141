import { MapPin } from "lucide-react";
import Link from "next/link";
import { formatDate, formatDay, formatMonth, formatTime } from "@/lib/format";
import type { Resource } from "@/lib/types";
import { EventArt } from "./EventArt";
import { tone } from "./tone";

export function ResourceCard({ resource }: { resource: Resource }) {
  const { id, title, category, venue, startsAt, seatsAvailable, capacity } = resource;
  const soldOut = seatsAvailable === 0;

  return (
    <article className="ticket-shadow group relative h-full hover:-translate-y-1.5 hover:-rotate-[0.6deg]">
      <div className="ticket-tall h-full">
        <div className="flex flex-col">
          <div className="relative">
            <EventArt category={category} seed={id} className="h-40" />
            <p className="text-ink bg-paper absolute top-4 left-4 rounded-md px-2.5 py-1 text-sm font-semibold">{category}</p>
            {/* The full date is below; this is the part people scan for. */}
            <p aria-hidden className="bg-paper absolute right-4 -bottom-6 w-16 rounded-xl py-2 text-center shadow-sm">
              <span className="font-display block text-3xl leading-none font-bold">{formatDay(startsAt)}</span>
              <span className="text-muted mt-0.5 block text-sm font-semibold">{formatMonth(startsAt)}</span>
            </p>
          </div>
          <div className="flex flex-1 flex-col px-5 pt-5 pb-6">
            <h2 className="text-2xl leading-tight text-wrap before:float-right before:h-7 before:w-18 before:content-['']">
              {/* The link covers the whole card, but its accessible name stays the title. */}
              <Link href={`/resources/${id}`} className="after:absolute after:inset-0 after:z-1 after:content-['']">
                {title}
              </Link>
            </h2>
            <p className="text-muted mt-auto pt-4 leading-relaxed">
              <time dateTime={startsAt}>
                {formatDate(startsAt)}, {formatTime(startsAt)}
              </time>
              <span className="mt-1 flex items-center gap-1.5">
                <MapPin aria-hidden className="size-4 shrink-0" />
                {venue}
              </span>
            </p>
          </div>
        </div>
        <div className={`${soldOut ? "tone-spent" : tone(category)} flex items-center border-t-2 border-dashed border-(--tone-ink)/40 bg-(--tone) px-5 text-(--tone-ink)`}>
          {soldOut ? (
            <p className="font-display text-2xl font-bold">No seats left</p>
          ) : (
            <p className="flex items-center gap-3">
              <span className="font-display text-5xl leading-none font-bold tracking-tight">{seatsAvailable}</span>
              <span className="leading-tight">
                <span className="block font-bold">{seatsAvailable === 1 ? "seat" : "seats"} left</span>
                <span className="block text-sm font-medium">of {capacity}</span>
              </span>
            </p>
          )}
          {!soldOut && (
            <span aria-hidden className="ml-auto h-2 w-20 overflow-hidden rounded-full bg-(--tone-light)">
              <span className="block h-full rounded-full bg-(--tone-ink)" style={{ width: `${100 - (100 * seatsAvailable) / capacity}%` }} />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
