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

const STATUSES = [
  "pending",
  "approved",
  "issued",
  "released",
  "rejected",
] as const;

function isDateInput(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function issuedLocalDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function slimSnapshot(snapshot: unknown): CertificateLogRow["snapshot"] {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    return null;
  }
  const fullName = (snapshot as { full_name?: unknown }).full_name;
  return {
    full_name: typeof fullName === "string" ? fullName : undefined,
  };
}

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
    { data: allTypes, error: typeError },
    { data: formResidents, error: residentsError },
  ] = await Promise.all([
    supabase
      .from("certificate_types")
      .select("id, code, name, fee, requires_appearance, is_active")
      .order("name"),
    canCreate
      ? supabase
          .from("residents")
          .select("id, first_name, last_name")
          .is("archived_at", null)
          .order("last_name")
      : Promise.resolve({ data: [], error: null }),
  ]);

  const certificateTypes = (allTypes ?? []).map((row) => ({
    id: row.id,
    name: row.name,
  }));
  const formTypes = (allTypes ?? []).filter((row) => row.is_active);

  const selectedType = certificateTypes.some((type) => type.id === filters.type)
    ? (filters.type as string)
    : "";
  const selectedStatus = STATUSES.includes(
    filters.status as (typeof STATUSES)[number]
  )
    ? (filters.status as string)
    : "";
  const from = filters.from && isDateInput(filters.from) ? filters.from : "";
  const to = filters.to && isDateInput(filters.to) ? filters.to : "";
  const invalidRange = !!from && !!to && from > to;

  let certsQuery = supabase
    .from("certificates")
    .select(
      "id, type, type_id, purpose, status, created_at, issued_at, issued_by_name, appearance_verified_at, print_count, snapshot, residents(first_name, last_name), certificate_types(name, requires_appearance), profiles!certificates_issued_by_fkey(full_name)"
    )
    .order("created_at", { ascending: false });

  if (selectedType) certsQuery = certsQuery.eq("type_id", selectedType);
  if (selectedStatus) certsQuery = certsQuery.eq("status", selectedStatus);

  const { data: certs, error } = invalidRange
    ? { data: [], error: null }
    : await certsQuery;

  let rows: CertificateLogRow[] = (certs ?? []).map((row) => ({
    id: row.id,
    type: row.type,
    type_id: row.type_id,
    purpose: row.purpose,
    status: row.status,
    created_at: row.created_at,
    issued_at: row.issued_at,
    issued_by_name: row.issued_by_name,
    appearance_verified_at: row.appearance_verified_at,
    print_count: row.print_count,
    snapshot: slimSnapshot(row.snapshot),
    residents: row.residents as CertificateLogRow["residents"],
    certificate_types:
      row.certificate_types as CertificateLogRow["certificate_types"],
    profiles: row.profiles as CertificateLogRow["profiles"],
  }));

  // Date bounds use Manila calendar days (same as prior client filter).
  if (from) {
    rows = rows.filter(
      (certificate) =>
        !!certificate.issued_at &&
        issuedLocalDate(certificate.issued_at) >= from
    );
  }
  if (to) {
    rows = rows.filter(
      (certificate) =>
        !!certificate.issued_at && issuedLocalDate(certificate.issued_at) <= to
    );
  }

  const formLoadError = residentsError?.message ?? typeError?.message;
  const createFormError =
    formLoadError ??
    (canCreate && !formTypes.length
      ? "No active certificate types are configured."
      : undefined);

  return (
    <CertificateLogView
      certificateTypes={certificateTypes}
      certificates={rows}
      role={role}
      filters={filters}
      error={typeError?.message ?? error?.message}
      createForm={
        canCreate
          ? {
              action: requestCertificate,
              residents: formResidents ?? [],
              certificateTypes: formTypes,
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
