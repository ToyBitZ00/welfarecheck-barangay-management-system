import Link from "next/link";
import {
  Button,
  Checkbox,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import type {
  CertificateLogRow,
  CertificateLogViewProps,
  StatusButtonProps,
} from "./types";

const STATUSES = ["pending", "approved", "released", "rejected", "issued"];
const LEGACY_LABELS: Record<string, string> = {
  clearance: "Barangay Clearance",
  indigency: "Certificate of Indigency",
  residency: "Certificate of Residency",
  business_clearance: "Business Clearance",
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
  setStatus,
}: StatusButtonProps) {
  return (
    <form action={setStatus}>
      <Input type="hidden" name="id" value={id} />
      <Input type="hidden" name="status" value={status} />
      <Button className="underline">{label}</Button>
    </form>
  );
}

export default function CertificateLogView({
  certificateTypes,
  certificates,
  role,
  filters,
  actions,
  error,
}: CertificateLogViewProps) {
  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error}
      </p>
    );
  }

  const selectedType = certificateTypes.some((type) => type.id === filters.type)
    ? filters.type
    : "";
  const selectedStatus = STATUSES.includes(filters.status ?? "")
    ? filters.status
    : "";
  const from = filters.from && isDateInput(filters.from) ? filters.from : "";
  const to = filters.to && isDateInput(filters.to) ? filters.to : "";
  const invalidRange = !!from && !!to && from > to;

  let rows = certificates;
  if (selectedType)
    rows = rows.filter((certificate) => certificate.type_id === selectedType);
  if (selectedStatus)
    rows = rows.filter((certificate) => certificate.status === selectedStatus);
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
  const input = "rounded-control border p-control text-sm";

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <PageHeader
          title="Certificate log"
          titleClassName="text-2xl font-semibold"
          actions={
            canCreate && (
              <Link
                href="/dashboard/certificates/new"
                className="rounded-control bg-action px-3 py-2 text-sm text-white"
              >
                New Certificate
              </Link>
            )
          }
        />
      </div>

      <form method="get" className="mb-4 flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-xs">
          Type
          <Select name="type" defaultValue={selectedType} className={input}>
            <option value="">All types</option>
            {certificateTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1 text-xs">
          Status
          <Select name="status" defaultValue={selectedStatus} className={input}>
            <option value="">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1 text-xs">
          Issued from
          <Input
            type="date"
            name="from"
            defaultValue={from}
            className={input}
          />
        </label>
        <label className="grid gap-1 text-xs">
          Issued to
          <Input type="date" name="to" defaultValue={to} className={input} />
        </label>
        <Button className="rounded border px-3 py-2 text-sm">Filter</Button>
        {(selectedType || selectedStatus || from || to) && (
          <Link
            href="/dashboard/certificates"
            className="px-2 py-2 text-sm underline"
          >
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
        <Table className="w-full text-left text-sm">
          <TableHead>
            <TableRow className="border-b">
              <TableHeaderCell className="p-2">Resident</TableHeaderCell>
              <TableHeaderCell className="p-2">Type</TableHeaderCell>
              <TableHeaderCell className="p-2">Purpose</TableHeaderCell>
              <TableHeaderCell className="p-2">Status</TableHeaderCell>
              <TableHeaderCell className="p-2">Issued date</TableHeaderCell>
              <TableHeaderCell className="p-2">Issued by</TableHeaderCell>
              <TableHeaderCell className="p-2">Prints</TableHeaderCell>
              <TableHeaderCell className="p-2">Actions</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((certificate: CertificateLogRow) => {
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
                <TableRow key={certificate.id} className="border-b">
                  <TableCell className="p-2">{residentName}</TableCell>
                  <TableCell className="p-2">
                    {certificate.certificate_types?.[0]?.name ??
                      LEGACY_LABELS[certificate.type ?? ""] ??
                      certificate.type}
                  </TableCell>
                  <TableCell className="p-2">
                    {certificate.purpose || "—"}
                  </TableCell>
                  <TableCell className="p-2">
                    <span className="capitalize">{certificate.status}</span>
                    {appearancePending && (
                      <span className="mt-1 block text-xs font-medium text-amber-800">
                        Needs in-person release
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="p-2">
                    {displayDate(certificate.issued_at)}
                  </TableCell>
                  <TableCell className="p-2">
                    {certificate.issued_by_name ||
                      certificate.profiles?.[0]?.full_name ||
                      "—"}
                  </TableCell>
                  <TableCell className="p-2">
                    {certificate.print_count ?? 0}
                  </TableCell>
                  <TableCell className="p-2">
                    <div className="flex flex-wrap gap-3">
                      {certificate.status === "pending" && canApprove && (
                        <>
                          <StatusButton
                            id={certificate.id}
                            status="approved"
                            label="Approve"
                            setStatus={actions.setStatus}
                          />
                          {(role === "admin" || role === "secretary") && (
                            <StatusButton
                              id={certificate.id}
                              status="rejected"
                              label="Reject"
                              setStatus={actions.setStatus}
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
                            setStatus={actions.setStatus}
                          />
                        )}
                      {canIssue &&
                        ["pending", "approved"].includes(certificate.status) &&
                        !appearancePending && (
                          <form action={actions.issueCertificate}>
                            <Input
                              type="hidden"
                              name="id"
                              value={certificate.id}
                            />
                            <Button className="font-medium underline">
                              Issue
                            </Button>
                          </form>
                        )}
                      {canVerifyAppearance && (
                        <form
                          action={actions.verifyAppearance}
                          className="grid gap-1"
                        >
                          <Input
                            type="hidden"
                            name="id"
                            value={certificate.id}
                          />
                          <label className="flex items-start gap-1 text-xs">
                            <Checkbox
                              name="confirmed"
                              required
                              className="mt-0.5"
                            />
                            Resident appeared in person (thumbmark and
                            signature)
                          </label>
                          <Button className="w-fit font-medium underline">
                            Confirm appearance
                          </Button>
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
                        <form action={actions.deleteCertificate}>
                          <Input
                            type="hidden"
                            name="id"
                            value={certificate.id}
                          />
                          <Button className="text-red-600 underline">
                            Delete
                          </Button>
                        </form>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {!rows.length && (
        <EmptyState className="mt-4 text-gray-500">
          No certificates found.
        </EmptyState>
      )}
    </div>
  );
}
