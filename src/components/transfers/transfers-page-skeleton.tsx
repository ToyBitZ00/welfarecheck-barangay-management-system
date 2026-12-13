import {
  DetailPageSkeleton,
  FormPageSkeleton,
  ListPageSkeleton,
} from "@/components/ui/page-skeletons";

export function TransfersListSkeleton() {
  return <ListPageSkeleton columns={5} rows={6} showFilters showAction />;
}

export function TransferFormSkeleton() {
  return <FormPageSkeleton fields={8} />;
}

export function TransferDetailSkeleton() {
  return <DetailPageSkeleton sections={2} />;
}
