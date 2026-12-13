import { Skeleton, SkeletonStatus } from "./Skeleton";

type ListPageSkeletonProps = {
  /** Approximate table columns for header/row bars. */
  columns?: number;
  rows?: number;
  showFilters?: boolean;
  showAction?: boolean;
};

/** Mirrors common dashboard list pages: title, optional filters/action, table. */
export function ListPageSkeleton({
  columns = 5,
  rows = 8,
  showFilters = true,
  showAction = true,
}: ListPageSkeletonProps) {
  return (
    <SkeletonStatus
      className="w-full max-w-full"
      style={{ color: "var(--ink)" }}
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <Skeleton className="h-10 w-48 max-w-full" />
        <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
          {showFilters ? (
            <div
              className="flex w-full flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
              style={{ minHeight: "var(--touch)" }}
            >
              <Skeleton className="h-11 w-full max-w-xs" />
              <Skeleton className="h-11 w-32" />
              <Skeleton className="h-11 w-32" />
            </div>
          ) : null}
          {showAction ? <Skeleton className="h-11 w-40 shrink-0" /> : null}
        </div>
      </div>

      <div className="wc-panel overflow-hidden p-0">
        <div
          className="flex gap-4 px-5 py-3"
          style={{ background: "var(--surface-header)" }}
        >
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={`h-${i}`} className="h-4 flex-1" />
          ))}
        </div>
        <div className="flex flex-col">
          {Array.from({ length: rows }).map((_, row) => (
            <div
              key={`r-${row}`}
              className="flex gap-4 px-5 py-4"
              style={{
                borderBottom:
                  "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                minHeight: "3.5rem",
              }}
            >
              {Array.from({ length: columns }).map((_, col) => (
                <Skeleton key={`c-${row}-${col}`} className="h-4 flex-1" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </SkeletonStatus>
  );
}

type FormPageSkeletonProps = {
  fields?: number;
};

/** Mirrors form pages (new/edit): title + stacked fields. */
export function FormPageSkeleton({ fields = 8 }: FormPageSkeletonProps) {
  return (
    <SkeletonStatus className="max-w-md">
      <Skeleton className="mb-4 h-8 w-56" />
      <div className="flex flex-col gap-4">
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-11 w-full" />
          </div>
        ))}
        <Skeleton className="mt-2 h-11 w-32" />
      </div>
    </SkeletonStatus>
  );
}

type DetailPageSkeletonProps = {
  sections?: number;
};

/** Mirrors detail pages: title + content blocks. */
export function DetailPageSkeleton({ sections = 3 }: DetailPageSkeletonProps) {
  return (
    <SkeletonStatus className="w-full max-w-full">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-64 max-w-full" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-11 w-36 shrink-0" />
      </div>
      <div className="flex flex-col gap-6">
        {Array.from({ length: sections }).map((_, i) => (
          <div key={i} className="wc-panel flex flex-col gap-4 p-6">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full max-w-md" />
            <Skeleton className="h-4 w-48" />
          </div>
        ))}
      </div>
    </SkeletonStatus>
  );
}
