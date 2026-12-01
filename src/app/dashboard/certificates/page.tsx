import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import {
  deleteCertificate,
  issueCertificate,
  setStatus,
  verifyAppearance,
} from "./actions";
import CertificateLogView from "@/components/certificate-log/certificate-log-view";
import type { CertificateLogRow } from "@/components/certificate-log/types";

export default async function CertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    status?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const filters = await searchParams;
  const supabase = await createClient();
  const role = await getCurrentRole();
  const [{ data: certificateTypes, error: typeError }, { data: certs, error }] =
    await Promise.all([
      supabase
        .from("certificate_types")
        .select("id, name")
        .order("name"),
      supabase
        .from("certificates")
        .select(
          "id, type, type_id, purpose, status, created_at, issued_at, issued_by, issued_by_name, appearance_verified_at, print_count, snapshot, residents(first_name, last_name), certificate_types(name, code, requires_appearance), profiles!certificates_issued_by_fkey(full_name)"
        )
        .order("created_at", { ascending: false }),
    ]);
  return (
    <CertificateLogView
      certificateTypes={certificateTypes ?? []}
      certificates={(certs ?? []) as CertificateLogRow[]}
      role={role}
      filters={filters}
      error={typeError?.message ?? error?.message}
      actions={{
        deleteCertificate,
        issueCertificate,
        setStatus,
        verifyAppearance,
      }}
    />
  );
}
