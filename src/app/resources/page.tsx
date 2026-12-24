import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { headers } from "next/headers";
import { Suspense } from "react";
import { Pagination } from "@/features/resources/Pagination";
import { ResourceCard } from "@/features/resources/ResourceCard";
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
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-4xl sm:text-5xl">Upcoming events</h1>
        <Form action="/resources" role="search" className="flex w-full gap-2 sm:w-auto">
          <label htmlFor="q" className="sr-only">
            Search events
          </label>
          <input key={q} id="q" name="q" type="search" defaultValue={q} placeholder="Title, venue or type" className="field sm:w-72" />
          <button className="btn btn-primary">Search</button>
        </Form>
      </div>
      {/* The heading and search are sent first; the key shows the skeleton again for each new search. */}
      <Suspense key={`${q}|${page}`} fallback={<ResultsSkeleton />}>
        <Results q={q} page={page} />
      </Suspense>
    </>
  );
}

async function Results({ q, page }: { q: string; page: number }) {
  const { data, meta } = await withCorrelation(await headers(), () => listResources({ page, q, limit: PAGE_SIZE }));

  if (data.length === 0) {
    return (
      <div className="panel mt-8 py-12 text-center">
        <h2 className="text-2xl">{q ? `Nothing matches “${q}”` : "No events on this page"}</h2>
        <p className="text-muted mt-2">{q ? "Try a shorter word, or a venue such as “Lab 3”." : "The list is shorter than that."}</p>
        <Link href="/resources" className="btn btn-secondary mt-5">
          Show all events
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="text-muted mt-3" role="status">
        {plural(meta.total, "event")}
        {q && ` matching “${q}”`}
        {meta.totalPages > 1 && `, page ${meta.page} of ${meta.totalPages}`}
      </p>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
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
    <div className="mt-14 grid animate-pulse gap-4 md:grid-cols-2" role="status" aria-label="Loading events">
      {Array.from({ length: PAGE_SIZE }, (_, i) => (
        <div key={i} className="bg-paper/70 h-40 rounded-2xl" />
      ))}
    </div>
  );
}
