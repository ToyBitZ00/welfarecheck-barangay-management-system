import {
  DetailPageSkeleton,
  FormPageSkeleton,
  ListPageSkeleton,
} from "@/components/ui/page-skeletons";

export function ReportsListSkeleton() {
  return <ListPageSkeleton columns={5} rows={6} showFilters showAction />;
}

export function ReportFormSkeleton() {
  return <FormPageSkeleton fields={5} />;
}

export function ReportDetailSkeleton() {
  return <DetailPageSkeleton sections={3} />;
}
