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
import {
  PAGE_SIZE,
  buildPageInfo,
  hrefWithPage,
  parsePage,
} from "@/lib/pagination";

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
    page?: string;
  }>;
}) {
  const filters = await searchParams;
  const supabase = await createClient();
  const role = await getCurrentRole();
  const canCreate =
    !!role && ["admin", "secretary", "clerk"].includes(role);
  const requestedPage = parsePage(filters.page);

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

  const listParams = new URLSearchParams();
  if (selectedType) listParams.set("type", selectedType);
  if (selectedStatus) listParams.set("status", selectedStatus);
  if (from) listParams.set("from", from);
  if (to) listParams.set("to", to);

  function filteredCerts(withCount: boolean) {
    let query = withCount
      ? supabase
          .from("certificates")
          .select(
            "id, type, type_id, purpose, status, created_at, issued_at, issued_by_name, appearance_verified_at, print_count, snapshot, residents(first_name, last_name), certificate_types(name, requires_appearance), profiles!certificates_issued_by_fkey(full_name)",
            { count: "exact" }
          )
          .order("created_at", { ascending: false })
      : supabase
          .from("certificates")
          .select(
            "id, type, type_id, purpose, status, created_at, issued_at, issued_by_name, appearance_verified_at, print_count, snapshot, residents(first_name, last_name), certificate_types(name, requires_appearance), profiles!certificates_issued_by_fkey(full_name)"
          )
          .order("created_at", { ascending: false });

    if (selectedType) query = query.eq("type_id", selectedType);
    if (selectedStatus) query = query.eq("status", selectedStatus);
    if (from) query = query.gte("issued_at", `${from}T00:00:00+08:00`);
    if (to) query = query.lte("issued_at", `${to}T23:59:59+08:00`);
    return query;
  }

  if (invalidRange) {
    const formLoadError = residentsError?.message ?? typeError?.message;
    const createFormError =
      formLoadError ??
      (canCreate && !formTypes.length
        ? "No active certificate types are configured."
        : undefined);
    return (
      <CertificateLogView
        certificateTypes={certificateTypes}
        certificates={[]}
        role={role}
        filters={filters}
        pagination={{
          page: 1,
          totalPages: 1,
          totalCount: 0,
          pageSize: PAGE_SIZE,
          prevHref: null,
          nextHref: null,
        }}
        error={typeError?.message}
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

  const provisionalFrom = (requestedPage - 1) * PAGE_SIZE;
  const provisionalTo = provisionalFrom + PAGE_SIZE - 1;
  const { data: certs, error, count } = await filteredCerts(true).range(
    provisionalFrom,
    provisionalTo
  );

  const info = buildPageInfo(requestedPage, count ?? 0, PAGE_SIZE);
  let pageCerts = certs;
  let pageError = error;
  if (info.page !== requestedPage && info.totalCount > 0) {
    const clamped = await filteredCerts(false).range(info.from, info.to);
    pageCerts = clamped.data;
    pageError = clamped.error;
  }

  const rows: CertificateLogRow[] = (pageCerts ?? []).map((row) => ({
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

  const pathname = "/dashboard/certificates";
  const pagination = {
    page: info.page,
    totalPages: info.totalPages,
    totalCount: info.totalCount,
    pageSize: info.pageSize,
    prevHref:
      info.page > 1
        ? hrefWithPage(pathname, listParams, info.page - 1)
        : null,
    nextHref:
      info.page < info.totalPages
        ? hrefWithPage(pathname, listParams, info.page + 1)
        : null,
  };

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
      pagination={pagination}
      error={typeError?.message ?? pageError?.message}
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
