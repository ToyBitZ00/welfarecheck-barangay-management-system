import {
  DetailPageSkeleton,
  ListPageSkeleton,
} from "@/components/ui/page-skeletons";

export function AppointmentsListSkeleton() {
  return <ListPageSkeleton columns={6} rows={8} showFilters showAction={false} />;
}

export function AppointmentDetailSkeleton() {
  return <DetailPageSkeleton sections={3} />;
}
