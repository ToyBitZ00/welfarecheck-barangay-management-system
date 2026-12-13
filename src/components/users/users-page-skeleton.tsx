import { ListPageSkeleton } from "@/components/ui/page-skeletons";

export default function UsersPageSkeleton() {
  return <ListPageSkeleton columns={4} rows={6} showFilters={false} showAction />;
}
