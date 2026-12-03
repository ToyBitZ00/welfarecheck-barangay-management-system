import Link from "next/link";
import { Suspense } from "react";
import {
  Button,
  Checkbox,
  EmptyState,
  Input,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import CertificateAddButton from "@/components/certificates/certificate-add-button";
import CertificateLogFilters from "./certificate-log-filters";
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
      <Button
        type="submit"
        className="wc-link-action border-0 bg-transparent p-0"
      >
        {label}
      </Button>
    </form>
  );
}

export default function CertificateLogView({
  certificateTypes,
  certificates,
  role,
  filters,
  actions,
  createForm,
  error,
}: CertificateLogViewProps) {
  if (error) {
    return (
      <div
        role="alert"
        className="rounded-panel px-4 py-3 text-base shadow-soft"
        style={{
          border: "1px solid color-mix(in srgb, var(--danger) 30%, transparent)",
          background: "var(--danger-soft)",
          color: "var(--danger)",
        }}
      >
        {error}
      </div>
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

  return (
    <div className="w-full max-w-full" style={{ color: "var(--ink)" }}>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <PageHeader
          title="Certificate Log"
          titleClassName="font-sans text-3xl font-extrabold leading-none tracking-tight text-[color:var(--ink)] sm:text-4xl"
        />
        <div className="pt-6 sm:pt-10">
          <Suspense
            fallback={
              <div
                className="flex shrink-0 items-center justify-end gap-2"
                style={{ minHeight: "var(--touch)" }}
                aria-hidden
              />
            }
          >
            <CertificateLogFilters
              certificateTypes={certificateTypes}
              selectedType={selectedType ?? ""}
              selectedStatus={selectedStatus ?? ""}
              from={from}
              to={to}
              trailing={
                canCreate ? (
                  createForm ? (
                    <CertificateAddButton
                      action={createForm.action}
                      residents={createForm.residents}
                      certificateTypes={createForm.certificateTypes}
                      returnTo={createForm.returnTo}
                      error={createForm.error}
                      className="wc-btn wc-btn-primary"
                    />
                  ) : (
                    <Link
                      href="/dashboard/certificates/new"
                      className="wc-btn wc-btn-primary"
                    >
                      New Certificate
                    </Link>
                  )
                ) : undefined
              }
            />
          </Suspense>
        </div>
      </div>
      {invalidRange && (
        <p
          className="mb-3 text-base"
          role="alert"
          style={{ color: "var(--danger)" }}
        >
          The start date must be on or before the end date.
        </p>
      )}

      <div className="wc-panel">
        {rows.length ? (
          <div className="-mx-1 overflow-x-auto overscroll-x-contain px-1 sm:mx-0 sm:px-0">
            <Table className="w-full min-w-[64rem] border-separate border-spacing-0 text-left text-base leading-normal">
              <TableHead>
                <TableRow className="wc-table-head">
                  <TableHeaderCell className="rounded-l-panel px-4 py-3 text-base first:pl-5">
                    Resident
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Type
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Purpose
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Status
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Issued date
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Issued by
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Prints
                  </TableHeaderCell>
                  <TableHeaderCell className="rounded-r-panel px-4 py-3 text-base last:pr-5">
                    Actions
                  </TableHeaderCell>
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
                  const cellBorder = {
                    borderBottom:
                      "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                  } as const;

                  return (
                    <TableRow key={certificate.id} className="wc-row">
                      <TableCell
                        className="px-4 py-3 first:pl-5 font-normal"
                        style={cellBorder}
                      >
                        {residentName}
                      </TableCell>
                      <TableCell
                        className="px-4 py-3 font-normal"
                        style={cellBorder}
                      >
                        {certificate.certificate_types?.[0]?.name ??
                          LEGACY_LABELS[certificate.type ?? ""] ??
                          certificate.type}
                      </TableCell>
                      <TableCell
                        className="px-4 py-3 font-normal"
                        style={cellBorder}
                      >
                        {certificate.purpose || "—"}
                      </TableCell>
                      <TableCell
                        className="px-4 py-3 font-normal"
                        style={cellBorder}
                      >
                        <span className="capitalize">{certificate.status}</span>
                        {appearancePending && (
                          <span
                            className="mt-1 block text-sm font-medium"
                            style={{ color: "var(--action-hover-dark)" }}
                          >
                            Needs in-person release
                          </span>
                        )}
                      </TableCell>
                      <TableCell
                        className="whitespace-nowrap px-4 py-3 font-normal"
                        style={cellBorder}
                      >
                        {displayDate(certificate.issued_at)}
                      </TableCell>
                      <TableCell
                        className="px-4 py-3 font-normal"
                        style={cellBorder}
                      >
                        {certificate.issued_by_name ||
                          certificate.profiles?.[0]?.full_name ||
                          "—"}
                      </TableCell>
                      <TableCell
                        className="px-4 py-3 font-normal"
                        style={cellBorder}
                      >
                        {certificate.print_count ?? 0}
                      </TableCell>
                      <TableCell
                        className="px-4 py-3 last:pr-5"
                        style={cellBorder}
                      >
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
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
                            ["pending", "approved"].includes(
                              certificate.status
                            ) &&
                            !appearancePending && (
                              <form action={actions.issueCertificate}>
                                <Input
                                  type="hidden"
                                  name="id"
                                  value={certificate.id}
                                />
                                <Button
                                  type="submit"
                                  className="wc-link-action border-0 bg-transparent p-0"
                                >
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
                              <label
                                className="flex cursor-pointer items-start gap-2 text-sm"
                                style={{ color: "var(--ink-muted)" }}
                              >
                                <Checkbox
                                  name="confirmed"
                                  required
                                  className="mt-0.5 size-4"
                                  style={{ accentColor: "var(--accent)" }}
                                />
                                Resident appeared in person (thumbmark and
                                signature)
                              </label>
                              <Button
                                type="submit"
                                className="wc-link-action w-fit border-0 bg-transparent p-0"
                              >
                                Confirm appearance
                              </Button>
                            </form>
                          )}
                          {canReprint && (
                            <Link
                              href={`/dashboard/certificates/${certificate.id}/print`}
                              className="wc-link-action"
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
                              <Button
                                type="submit"
                                className="wc-link-action border-0 bg-transparent p-0"
                                style={{ color: "var(--danger)" }}
                              >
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
        ) : (
          <EmptyState className="px-4 py-10 text-center text-base text-[color:var(--ink-muted)]">
            No certificates found.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
