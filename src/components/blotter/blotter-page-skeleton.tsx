import {
  DetailPageSkeleton,
  FormPageSkeleton,
  ListPageSkeleton,
} from "@/components/ui/page-skeletons";

export function BlotterListSkeleton() {
  return <ListPageSkeleton columns={6} rows={8} showFilters showAction />;
}

export function BlotterFormSkeleton() {
  return <FormPageSkeleton fields={8} />;
}

export function BlotterDetailSkeleton() {
  return <DetailPageSkeleton sections={3} />;
}
