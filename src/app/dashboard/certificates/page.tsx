import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import {
  deleteCertificate,
  issueCertificate,
  requestCertificate,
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
  const canCreate =
    !!role && ["admin", "secretary", "clerk"].includes(role);

  const [
    { data: certificateTypes, error: typeError },
    { data: certs, error },
    { data: formResidents, error: residentsError },
    { data: formTypes, error: formTypesError },
  ] = await Promise.all([
    supabase.from("certificate_types").select("id, name").order("name"),
    supabase
      .from("certificates")
      .select(
        "id, type, type_id, purpose, status, created_at, issued_at, issued_by, issued_by_name, appearance_verified_at, print_count, snapshot, residents(first_name, last_name), certificate_types(name, code, requires_appearance), profiles!certificates_issued_by_fkey(full_name)"
      )
      .order("created_at", { ascending: false }),
    canCreate
      ? supabase
          .from("residents")
          .select("id, first_name, last_name")
          .is("archived_at", null)
          .order("last_name")
      : Promise.resolve({ data: [], error: null }),
    canCreate
      ? supabase
          .from("certificate_types")
          .select("id, code, name, fee, requires_appearance")
          .eq("is_active", true)
          .order("name")
      : Promise.resolve({ data: [], error: null }),
  ]);

  const formLoadError = residentsError?.message ?? formTypesError?.message;
  const createFormError =
    formLoadError ??
    (canCreate && !formTypes?.length
      ? "No active certificate types are configured."
      : undefined);

  return (
    <CertificateLogView
      certificateTypes={certificateTypes ?? []}
      certificates={(certs ?? []) as CertificateLogRow[]}
      role={role}
      filters={filters}
      error={typeError?.message ?? error?.message}
      createForm={
        canCreate
          ? {
              action: requestCertificate,
              residents: formResidents ?? [],
              certificateTypes: formTypes ?? [],
              returnTo: "/dashboard/certificates",
              error: createFormError,
            }
          : undefined
      }
      actions={{
        deleteCertificate,
        issueCertificate,
        setStatus,
        verifyAppearance,
      }}
    />
  );
}
