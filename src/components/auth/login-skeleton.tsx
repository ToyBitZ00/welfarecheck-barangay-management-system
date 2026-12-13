import { Skeleton, SkeletonStatus } from "@/components/ui/Skeleton";

export default function LoginSkeleton() {
  return (
    <SkeletonStatus className="flex min-h-full flex-1 items-center justify-center p-8">
      <div
        className="flex w-full max-w-md flex-col gap-6 rounded-panel p-8"
        style={{
          background: "var(--login-card)",
          boxShadow: "var(--elev-soft)",
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-11 w-full" />
          </div>
          <Skeleton className="mt-2 h-11 w-full" />
        </div>
      </div>
    </SkeletonStatus>
  );
}
