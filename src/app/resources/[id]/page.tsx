import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, Clock, MapPin, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { EventArt } from "@/features/resources/EventArt";
import { SeatMap } from "@/features/resources/SeatMap";
import { tone } from "@/features/resources/tone";
import { getResource, listResources } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { formatDate, formatTime } from "@/lib/format";

// ISR: details rarely change, so the page is served from cache and rebuilt at most once a minute.
// A booking or a cancellation also rebuilds it at once (revalidatePath in the Route Handlers).
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  try {
    const { data } = await listResources({ limit: 100 }, { revalidate });
    return data.map(({ id }) => ({ id }));
  } catch {
    return []; // API down during the build: pages are generated on their first visit instead
  }
}

// cache() shares one API call between generateMetadata and the page. null means the id is unknown.
const loadResource = cache(async (id: string) => {
  try {
    return await getResource(id, { revalidate });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resource = await loadResource((await params).id);
  return resource ? { title: resource.title, description: resource.description } : { title: "Event not found" };
}

export default async function ResourcePage({ params }: Props) {
  const resource = await loadResource((await params).id);
  if (!resource) notFound(); // responds 404 and renders ./not-found.tsx
  const { id, title, description, category, venue, startsAt, capacity, seatsAvailable } = resource;
  const soldOut = seatsAvailable === 0;

  return (
    <div className="page">
      <Link href="/resources" className="link inline-flex min-h-11 items-center gap-1.5">
        <ArrowLeft aria-hidden className="size-4" />
        All events
      </Link>
      <article className="ticket-shadow mt-3">
        <div className="ticket max-lg:block max-lg:[mask:none] lg:[--stub:22rem]">
          <div>
            <EventArt category={category} seed={id} className="h-44 sm:h-64" />
            <div className="p-6 sm:p-10">
              <Link href={`/resources?q=${category}`} className="link">
                {category}
              </Link>
              <h1 className="mt-2 text-4xl leading-[1.02] tracking-[-0.03em] sm:text-6xl">{title}</h1>
              <p className="mt-5 max-w-prose text-lg sm:text-xl">{description}</p>
              <dl className="border-line mt-8 grid gap-6 border-t pt-7 sm:grid-cols-3">
                <Fact label="Date" Icon={CalendarDays}>
                  <time dateTime={startsAt}>{formatDate(startsAt)}</time>
                </Fact>
                <Fact label="Starts" Icon={Clock}>
                  {formatTime(startsAt)}
                </Fact>
                <Fact label="Venue" Icon={MapPin}>
                  {venue}
                </Fact>
              </dl>
            </div>
          </div>
          <div
            className={`${soldOut ? "tone-spent" : tone(category)} flex flex-col items-center justify-center gap-7 border-dashed border-(--tone-ink)/45 bg-(--tone) p-6 text-center text-(--tone-ink) max-lg:border-t-2 sm:p-8 lg:border-l-2`}
          >
            <SeatMap capacity={capacity} available={seatsAvailable} className="w-full max-w-72 [--seat-free:var(--tone-light)]" />
            {soldOut ? (
              <p className="font-display text-4xl font-bold">No seats left</p>
            ) : (
              <p className="flex items-center gap-4 text-left">
                <span className="font-display text-8xl leading-[0.8] font-bold tracking-[-0.04em]">{seatsAvailable}</span>
                <span className="leading-tight">
                  <span className="block text-xl font-bold">{seatsAvailable === 1 ? "seat" : "seats"} left</span>
                  <span className="block font-medium">of {capacity}</span>
                </span>
              </p>
            )}
            <Link href={soldOut ? "/resources" : `/dashboard?event=${id}`} className="btn min-h-13 w-full max-w-72 bg-(--tone-ink) text-base text-white hover:bg-black">
              {soldOut ? "Find another event" : "Reserve seats"}
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}

function Fact({ label, Icon, children }: { label: string; Icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted flex items-center gap-1.5">
        <Icon aria-hidden className="size-4" />
        {label}
      </dt>
      <dd className="mt-1 text-lg leading-snug font-semibold">{children}</dd>
    </div>
  );
}
