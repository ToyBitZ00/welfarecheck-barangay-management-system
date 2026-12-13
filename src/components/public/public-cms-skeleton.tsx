import {
  FormPageSkeleton,
  ListPageSkeleton,
} from "@/components/ui/page-skeletons";

export function PublicCmsListSkeleton() {
  return <ListPageSkeleton columns={4} rows={6} showFilters={false} showAction />;
}

export function PublicCmsFormSkeleton() {
  return <FormPageSkeleton fields={8} />;
}