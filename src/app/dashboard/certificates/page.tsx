import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import {
  deleteCertificate,
  issueCertificate,
  setStatus,
  verifyAppearance,
} from "./actions";

const STATUSES = ["pending", "approved", "released", "rejected", "issued"];
const LEGACY_LABELS: Record<string, string> = {
  clearance: "Barangay Clearance",
  indigency: "Certificate of Indigency",
  residency: "Certificate of Residency",
  business_clearance: "Business Clearance",
};

type CertificateLogRow = {
  id: string;
  type: string | null;
  type_id: string;
  purpose: string | null;
  status: string;
  created_at: string;
  issued_at: string | null;
  issued_by: string | null;
  issued_by_name: string | null;
  appearance_verified_at: string | null;
  print_count: number | null;
  snapshot: { full_name?: string; body?: string } | null;
  residents:
    | { first_name: string; last_name: string }[]
    | { first_name: string; last_name: string }
    | null;
  certificate_types:
    | { name: string; code: string; requires_appearance: boolean }[]
    | null;
  profiles: { full_name: string | null }[] | null;
};

function isDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function issuedLocalDate(value: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function displayDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
}

function StatusButton({
  id,
  status,
  label,
}: {
  id: string;
  status: string;
  label: string;
}) {
  return (
    <form action={setStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button className="underline">{label}</button>
    </form>
  );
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
  if (typeError) throw new Error(typeError.message);
  if (error) throw new Error(error.message);

  const selectedType = certificateTypes?.some((type) => type.id === filters.type)
    ? filters.type
    : "";
  const selectedStatus = STATUSES.includes(filters.status ?? "")
    ? filters.status
    : "";
  const from = filters.from && isDateInput(filters.from) ? filters.from : "";
  const to = filters.to && isDateInput(filters.to) ? filters.to : "";
  const invalidRange = !!from && !!to && from > to;

  let rows = (certs ?? []) as CertificateLogRow[];
  if (selectedType) rows = rows.filter((certificate) => certificate.type_id === selectedType);
  if (selectedStatus) rows = rows.filter((certificate) => certificate.status === selectedStatus);
  if (from)
    rows = rows.filter(
      (certificate) =>
        !!certificate.issued_at && issuedLocalDate(certificate.issued_at) >= from
    );
  if (to)
    rows = rows.filter(
      (certificate) =>
        !!certificate.issued_at && issuedLocalDate(certificate.issued_at) <= to
    );
  if (invalidRange) rows = [];

  const canCreate = !!role && ["admin", "secretary", "clerk"].includes(role);
  const canIssue = role === "admin" || role === "secretary";
  const canApprove =
    role === "admin" || role === "secretary" || role === "captain";
  const input = "rounded border p-2 text-sm";

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Certificate log</h1>
        {canCreate && (
          <Link
            href="/dashboard/certificates/new"
            className="rounded bg-black px-3 py-2 text-sm text-white"
          >
            New Certificate
          </Link>
        )}
      </div>

      <form method="get" className="mb-4 flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-xs">
          Type
          <select name="type" defaultValue={selectedType} className={input}>
            <option value="">All types</option>
            {certificateTypes?.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs">
          Status
          <select name="status" defaultValue={selectedStatus} className={input}>
            <option value="">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs">
          Issued from
          <input
            type="date"
            name="from"
            defaultValue={from}
            className={input}
          />
        </label>
        <label className="grid gap-1 text-xs">
          Issued to
          <input type="date" name="to" defaultValue={to} className={input} />
        </label>
        <button className="rounded border px-3 py-2 text-sm">Filter</button>
        {(selectedType || selectedStatus || from || to) && (
          <Link href="/dashboard/certificates" className="px-2 py-2 text-sm underline">
            Clear
          </Link>
        )}
      </form>
      {invalidRange && (
        <p className="mb-3 text-sm text-red-600">
          The start date must be on or before the end date.
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-2">Resident</th>
              <th className="p-2">Type</th>
              <th className="p-2">Purpose</th>
              <th className="p-2">Status</th>
              <th className="p-2">Issued date</th>
              <th className="p-2">Issued by</th>
              <th className="p-2">Prints</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((certificate) => {
              const resident = Array.isArray(certificate.residents)
                ? certificate.residents[0]
                : certificate.residents;
              const joinedName = resident
                ? `${resident.last_name}, ${resident.first_name}`.trim()
                : "";
              const snapshotName =
                typeof certificate.snapshot?.full_name === "string"
                  ? certificate.snapshot.full_name.trim()
                  : "";
              const isIssued = ["issued", "released"].includes(
                certificate.status
              );
              const residentName = isIssued
                ? snapshotName || joinedName || "—"
                : joinedName || "—";
              const requiresAppearance =
                certificate.certificate_types?.[0]?.requires_appearance ??
                false;
              const appearancePending =
                requiresAppearance && !certificate.appearance_verified_at;
              const canVerifyAppearance =
                !!role &&
                ["admin", "secretary", "clerk"].includes(role) &&
                appearancePending &&
                ["pending", "approved"].includes(certificate.status);
              const canReprint =
                !!certificate.snapshot &&
                ["issued", "released"].includes(certificate.status);

              return (
                <tr key={certificate.id} className="border-b">
                  <td className="p-2">{residentName}</td>
                  <td className="p-2">
                    {certificate.certificate_types?.[0]?.name ??
                      LEGACY_LABELS[certificate.type ?? ""] ??
                      certificate.type}
                  </td>
                  <td className="p-2">{certificate.purpose || "—"}</td>
                  <td className="p-2">
                    <span className="capitalize">{certificate.status}</span>
                    {appearancePending && (
                    <span className="mt-1 block text-xs font-medium text-amber-800">
                      Needs in-person release
                    </span>
                    )}
                  </td>
                  <td className="p-2">{displayDate(certificate.issued_at)}</td>
                  <td className="p-2">
                    {certificate.issued_by_name ||
                      certificate.profiles?.[0]?.full_name ||
                      "—"}
                  </td>
                  <td className="p-2">{certificate.print_count ?? 0}</td>
                  <td className="p-2">
                    <div className="flex flex-wrap gap-3">
                      {certificate.status === "pending" && canApprove && (
                        <>
                          <StatusButton
                            id={certificate.id}
                            status="approved"
                            label="Approve"
                          />
                          {(role === "admin" || role === "secretary") && (
                            <StatusButton
                              id={certificate.id}
                              status="rejected"
                              label="Reject"
                            />
                          )}
                        </>
                      )}
                      {certificate.status === "approved" &&
                        (role === "admin" || role === "secretary") &&
                        !appearancePending && (
                          <StatusButton
                            id={certificate.id}
                            status="released"
                            label="Mark released"
                          />
                        )}
                      {canIssue &&
                        ["pending", "approved"].includes(certificate.status) &&
                        !appearancePending && (
                          <form action={issueCertificate}>
                            <input
                              type="hidden"
                              name="id"
                              value={certificate.id}
                            />
                            <button className="font-medium underline">
                              Issue
                            </button>
                          </form>
                        )}
                      {canVerifyAppearance && (
                        <form action={verifyAppearance} className="grid gap-1">
                          <input
                            type="hidden"
                            name="id"
                            value={certificate.id}
                          />
                          <label className="flex items-start gap-1 text-xs">
                            <input
                              type="checkbox"
                              name="confirmed"
                              required
                              className="mt-0.5"
                            />
                            Resident appeared in person (thumbmark and
                            signature)
                          </label>
                          <button className="w-fit font-medium underline">
                            Confirm appearance
                          </button>
                        </form>
                      )}
                      {canReprint && (
                        <Link
                          href={`/dashboard/certificates/${certificate.id}/print`}
                          className="underline"
                        >
                          Reprint
                        </Link>
                      )}
                      {(role === "admin" || role === "secretary") && (
                        <form action={deleteCertificate}>
                          <input
                            type="hidden"
                            name="id"
                            value={certificate.id}
                          />
                          <button className="text-red-600 underline">
                            Delete
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p className="mt-4 text-gray-500">No certificates found.</p>
      )}
    </div>
  );
}
