import { ListPageSkeleton } from "@/components/ui/page-skeletons";

export default function HouseholdsPageSkeleton() {
  return <ListPageSkeleton columns={5} rows={6} showFilters={false} showAction />;
}
