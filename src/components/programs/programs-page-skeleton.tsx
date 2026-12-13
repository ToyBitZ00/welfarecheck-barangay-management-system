import {
  DetailPageSkeleton,
  FormPageSkeleton,
  ListPageSkeleton,
} from "@/components/ui/page-skeletons";

export function ProgramsListSkeleton() {
  return <ListPageSkeleton columns={5} rows={6} showFilters showAction />;
}

export function ProgramFormSkeleton() {
  return <FormPageSkeleton fields={6} />;
}

export function ProgramDetailSkeleton() {
  return <DetailPageSkeleton sections={3} />;
}
