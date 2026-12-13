import {
  DetailPageSkeleton,
  FormPageSkeleton,
  ListPageSkeleton,
} from "@/components/ui/page-skeletons";

export function ResidentsListSkeleton() {
  return <ListPageSkeleton columns={6} rows={8} showFilters showAction />;
}

export function ResidentFormSkeleton() {
  return <FormPageSkeleton fields={10} />;
}

export function ResidentDetailSkeleton() {
  return <DetailPageSkeleton sections={2} />;
}
