import {
  FormPageSkeleton,
  ListPageSkeleton,
} from "@/components/ui/page-skeletons";

export function CertificateLogSkeleton() {
  return <ListPageSkeleton columns={6} rows={8} showFilters showAction />;
}

export function CertificateFormSkeleton() {
  return <FormPageSkeleton fields={6} />;
}
