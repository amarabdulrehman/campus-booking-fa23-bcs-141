import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { stubColor } from "@/features/resources/stub";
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
  const soldOut = resource.seatsAvailable === 0;

  return (
    <>
      <Link href="/resources" className="link inline-flex min-h-11 items-center">
        All events
      </Link>
      <article className="ticket mt-3 max-md:block max-md:[mask:none] md:[--stub:17rem]">
        <div className="p-6 sm:p-10">
          <p className="text-muted font-medium">{resource.category}</p>
          <h1 className="mt-1 text-4xl sm:text-5xl">{resource.title}</h1>
          <p className="mt-5 max-w-prose text-lg">{resource.description}</p>
          <dl className="border-line mt-8 grid gap-6 border-t pt-6 sm:grid-cols-3">
            <Fact label="Date">
              <time dateTime={resource.startsAt}>{formatDate(resource.startsAt)}</time>
            </Fact>
            <Fact label="Starts">{formatTime(resource.startsAt)}</Fact>
            <Fact label="Venue">{resource.venue}</Fact>
          </dl>
        </div>
        <div className={`ticket-stub p-6 max-md:border-t-2 max-md:border-l-0 ${soldOut ? "bg-line" : stubColor(resource.category)}`}>
          {soldOut ? (
            <p className="font-display text-3xl font-bold">No seats left</p>
          ) : (
            <p>
              <span className="font-display block text-7xl leading-none font-bold">{resource.seatsAvailable}</span>
              <span className="mt-2 block text-lg font-semibold">{resource.seatsAvailable === 1 ? "seat" : "seats"} left</span>
              <span className="block">of {resource.capacity}</span>
            </p>
          )}
          <Link
            href={soldOut ? "/resources" : `/dashboard?event=${resource.id}`}
            className="btn bg-ink mt-6 w-full max-w-60 text-white hover:bg-black"
          >
            {soldOut ? "Find another event" : "Reserve seats"}
          </Link>
        </div>
      </article>
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted text-sm">{label}</dt>
      <dd className="mt-0.5 font-semibold">{children}</dd>
    </div>
  );
}
