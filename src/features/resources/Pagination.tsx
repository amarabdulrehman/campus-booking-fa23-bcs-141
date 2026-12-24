import Link from "next/link";

type Props = { page: number; totalPages: number; q: string };

const hrefFor = (page: number, q: string) => {
  const params = new URLSearchParams({ ...(q && { q }), ...(page > 1 && { page: String(page) }) });
  return params.size ? `/resources?${params}` : "/resources";
};

export function Pagination({ page, totalPages, q }: Props) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link className="btn btn-secondary" rel="prev" href={hrefFor(page - 1, q)}>
          Previous
        </Link>
      )}
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          href={hrefFor(n, q)}
          aria-label={`Page ${n}`}
          aria-current={n === page ? "page" : undefined}
          className="btn btn-secondary aria-[current=page]:bg-ink aria-[current=page]:border-ink w-11 px-0 tabular-nums aria-[current=page]:text-white"
        >
          {n}
        </Link>
      ))}
      {page < totalPages && (
        <Link className="btn btn-secondary" rel="next" href={hrefFor(page + 1, q)}>
          Next
        </Link>
      )}
    </nav>
  );
}
