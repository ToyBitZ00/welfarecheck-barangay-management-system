import { FormPageSkeleton, ListPageSkeleton } from "@/components/ui/page-skeletons";
import { Skeleton, SkeletonStatus } from "@/components/ui/Skeleton";

export function SettingsListSkeleton() {
  return <ListPageSkeleton columns={4} rows={6} showFilters={false} showAction />;
}

export function SettingsEditorSkeleton() {
  return (
    <SkeletonStatus className="w-full max-w-3xl">
      <Skeleton className="mb-8 h-10 w-64" />
      <div className="flex flex-col gap-6">
        <div className="wc-panel flex flex-col gap-4 p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2 sm:flex-row sm:gap-4">
              <Skeleton className="h-11 flex-1" />
              <Skeleton className="h-11 flex-1" />
              <Skeleton className="h-11 w-24" />
            </div>
          ))}
        </div>
        <FormPageSkeleton fields={4} />
      </div>
    </SkeletonStatus>
  );
}
