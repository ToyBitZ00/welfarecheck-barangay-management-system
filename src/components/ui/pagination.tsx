import Link from "next/link";

export type PaginationNavProps = {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  prevHref: string | null;
  nextHref: string | null;
};

/** Presentational list pager — hrefs built by the server page. */
export default function PaginationNav({
  page,
  totalPages,
  totalCount,
  pageSize,
  prevHref,
  nextHref,
}: PaginationNavProps) {
  if (totalCount <= pageSize) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalCount);

  return (
    <nav
      className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Pagination"
    >
      <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
        Showing {start}–{end} of {totalCount}
      </p>
      <div className="flex items-center gap-3">
        {prevHref ? (
          <Link href={prevHref} className="wc-btn wc-btn-secondary wc-btn-row">
            Previous
          </Link>
        ) : (
          <span
            className="wc-btn wc-btn-secondary wc-btn-row pointer-events-none opacity-40"
            aria-disabled="true"
          >
            Previous
          </span>
        )}
        <span className="text-sm font-medium" style={{ color: "var(--ink)" }}>
          Page {page} of {totalPages}
        </span>
        {nextHref ? (
          <Link href={nextHref} className="wc-btn wc-btn-secondary wc-btn-row">
            Next
          </Link>
        ) : (
          <span
            className="wc-btn wc-btn-secondary wc-btn-row pointer-events-none opacity-40"
            aria-disabled="true"
          >
            Next
          </span>
        )}
      </div>
    </nav>
  );
}
