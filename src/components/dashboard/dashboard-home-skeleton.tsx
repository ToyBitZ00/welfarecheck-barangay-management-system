import { Skeleton, SkeletonStatus } from "@/components/ui/Skeleton";

export function StatCardsSkeleton({ count = 10 }: { count?: number }) {
  return (
    <SkeletonStatus>
      <ul className="wc-stat-grid">
        {Array.from({ length: count }).map((_, i) => (
          <li key={i}>
            <div className="wc-stat-card" aria-hidden>
              <div className="wc-stat-copy flex w-full flex-col gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </SkeletonStatus>
  );
}

export function DashboardTableSectionSkeleton({
  titleWidth = "16rem",
  rows = 5,
  columns = 3,
}: {
  titleWidth?: string;
  rows?: number;
  columns?: number;
}) {
  return (
    <SkeletonStatus>
      <section className="wc-dash-section">
        <div className="wc-dash-section-head">
          <Skeleton className="h-6" style={{ width: titleWidth }} />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="wc-dash-table-wrap">
          <div className="flex flex-col gap-0">
            <div className="flex gap-4 px-4 py-3">
              {Array.from({ length: columns }).map((_, i) => (
                <Skeleton key={`h-${i}`} className="h-4 flex-1" />
              ))}
            </div>
            {Array.from({ length: rows }).map((_, row) => (
              <div key={row} className="flex gap-4 px-4 py-3">
                {Array.from({ length: columns }).map((_, col) => (
                  <Skeleton key={col} className="h-4 flex-1" />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </SkeletonStatus>
  );
}

/** Full dashboard home layout for loading.tsx. */
export default function DashboardHomeSkeleton() {
  return (
    <SkeletonStatus className="wc-dash-home">
      <header className="wc-dash-home-header">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
      </header>
      <StatCardsSkeleton />
      <section className="wc-dash-section">
        <Skeleton className="mb-4 h-6 w-36" />
        <div className="flex flex-wrap gap-3">
          <Skeleton className="h-11 w-40" />
          <Skeleton className="h-11 w-32" />
          <Skeleton className="h-11 w-36" />
        </div>
      </section>
      <DashboardTableSectionSkeleton titleWidth="18rem" columns={3} />
      <DashboardTableSectionSkeleton titleWidth="12rem" columns={4} />
    </SkeletonStatus>
  );
}
