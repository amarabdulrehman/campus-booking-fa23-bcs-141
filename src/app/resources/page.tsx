import type { Metadata } from "next";
import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { headers } from "next/headers";
import { Suspense } from "react";
import { Pagination } from "@/features/resources/Pagination";
import { ResourceCard } from "@/features/resources/ResourceCard";
import { CATEGORIES, tone } from "@/features/resources/tone";
import { listResources } from "@/lib/api";
import { withCorrelation } from "@/lib/correlation";
import { plural } from "@/lib/format";

// SSR: seat counts change with every booking and the URL holds the search, so nothing is cached.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Events" };

const PAGE_SIZE = 6;

type SearchParams = Promise<{ q?: string | string[]; page?: string | string[] }>;

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function ResourcesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q).trim();
  const page = Math.max(1, Math.trunc(Number(first(params.page))) || 1);

  return (
    <div className="page">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="text-5xl tracking-[-0.03em] sm:text-7xl">Upcoming events</h1>
        <Form action="/resources" role="search" className="flex w-full gap-2 lg:max-w-sm">
          <div className="relative flex-1">
            <Search aria-hidden className="text-muted pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2" />
            <label htmlFor="q" className="sr-only">
              Search events
            </label>
            <input key={q} id="q" name="q" type="search" defaultValue={q} placeholder="Title, venue or type" className="field pl-11" />
          </div>
          <button className="btn btn-primary">Search</button>
        </Form>
      </div>
      <Kinds q={q} />
      {/* The heading and search are sent first; the key shows the skeleton again for each new search. */}
      <Suspense key={`${q}|${page}`} fallback={<ResultsSkeleton />}>
        <Results q={q} page={page} />
      </Suspense>
    </div>
  );
}

/** One-tap searches. They are links, so they work before any JavaScript has loaded. */
function Kinds({ q }: { q: string }) {
  const chip =
    "border-line bg-paper hover:border-ink aria-[current=true]:border-ink aria-[current=true]:bg-ink flex min-h-11 items-center gap-2 rounded-lg border px-3.5 whitespace-nowrap font-medium transition-colors aria-[current=true]:text-white";
  return (
    <ul aria-label="Kinds of event" className="mt-6 flex gap-2 overflow-x-auto max-sm:-mx-4 max-sm:px-4 max-sm:py-1 sm:flex-wrap sm:overflow-visible">
      <li>
        <Link href="/resources" className={chip} aria-current={!q || undefined}>
          All
        </Link>
      </li>
      {CATEGORIES.map((kind) => (
        <li key={kind}>
          <Link href={`/resources?q=${kind}`} className={chip} aria-current={q.toLowerCase() === kind.toLowerCase() || undefined}>
            <span aria-hidden className={`${tone(kind)} size-3 rounded-full bg-(--tone)`} />
            {kind}
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function Results({ q, page }: { q: string; page: number }) {
  const { data, meta } = await withCorrelation(await headers(), () => listResources({ page, q, limit: PAGE_SIZE }));

  if (data.length === 0) {
    return (
      <div className="panel mt-8 py-16 text-center">
        <h2 className="text-3xl">{q ? `Nothing matches “${q}”` : "No events on this page"}</h2>
        <p className="text-muted mt-2">{q ? "Try a shorter word, or a venue such as “Lab 3”." : "The list is shorter than that."}</p>
        <Link href="/resources" className="btn btn-secondary mt-6">
          Show all events
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="text-muted mt-6" role="status">
        {plural(meta.total, "event")}
        {q && ` matching “${q}”`}
        {meta.totalPages > 1 && `, page ${meta.page} of ${meta.totalPages}`}
      </p>
      <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((resource) => (
          <li key={resource.id}>
            <ResourceCard resource={resource} />
          </li>
        ))}
      </ul>
      <Pagination page={meta.page} totalPages={meta.totalPages} q={q} />
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading events">
      {Array.from({ length: PAGE_SIZE }, (_, i) => (
        <div key={i} className="ticket-tall h-[25.5rem] animate-pulse">
          <div>
            <div className="bg-line h-40" />
            <div className="bg-line/70 mx-5 mt-6 h-6 w-1/2 rounded" />
            <div className="bg-line/70 mx-5 mt-14 h-4 w-2/3 rounded" />
          </div>
          <div className="bg-line/60" />
        </div>
      ))}
    </div>
  );
}
