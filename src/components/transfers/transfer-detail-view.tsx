"use client";

import Link from "next/link";
import { useActionState, type ReactNode } from "react";
import { Button, PageHeader } from "@/components/ui/primitives";
import { TransferDirectionBadge, TransferStatusBadge } from "./transfer-badges";
import type { TransferActionState, TransferDetailProps } from "./types";

function personName(row: {
  first_name: string;
  middle_name: string | null;
  last_name: string;
}) {
  return [row.first_name, row.middle_name, row.last_name]
    .filter(Boolean)
    .join(" ");
}

function formatWhen(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function TransferDetailView({
  transfer,
  role,
  actions,
}: TransferDetailProps) {
  const canWrite = !!role && ["admin", "secretary"].includes(role);
  const [endorseState, endorseAction, endorsePending] = useActionState<
    TransferActionState,
    FormData
  >(actions.endorse, {});
  const [acceptState, acceptAction, acceptPending] = useActionState<
    TransferActionState,
    FormData
  >(actions.accept, {});
  const [cancelState, cancelAction, cancelPending] = useActionState<
    TransferActionState,
    FormData
  >(actions.cancel, {});

  const canEndorse = canWrite && transfer.status === "pending";
  const canAccept =
    canWrite &&
    ((transfer.direction === "out" && transfer.status === "endorsed") ||
      (transfer.direction === "in" &&
        (transfer.status === "pending" || transfer.status === "endorsed")));
  const canCancel =
    canWrite &&
    (transfer.status === "pending" || transfer.status === "endorsed");
  const canPrint =
    transfer.direction === "out" &&
    (transfer.status === "endorsed" || transfer.status === "accepted") &&
    !!transfer.endorsement_snapshot;

  const actionError =
    endorseState.error || acceptState.error || cancelState.error;

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/dashboard/transfers"
        className="inline-block text-sm underline"
      >
        Back to transfers
      </Link>

      <PageHeader
        title={personName(transfer)}
        titleClassName="text-2xl font-semibold"
        actions={
          <div className="flex flex-wrap gap-2">
            <TransferDirectionBadge direction={transfer.direction} />
            <TransferStatusBadge status={transfer.status} />
          </div>
        }
      />

      {actionError && (
        <p role="alert" className="text-sm text-red-600">
          {actionError}
        </p>
      )}

      {acceptState.duplicate && (
        <div className="rounded border border-amber-500 bg-amber-50 p-4 text-sm text-amber-950">
          <p>
            A resident with the same name and birthdate already exists:{" "}
            <Link
              href={`/dashboard/residents/${acceptState.duplicate.id}`}
              className="font-semibold underline"
            >
              {acceptState.duplicate.name}
            </Link>
            .
          </p>
          <form action={acceptAction} className="mt-2">
            <input type="hidden" name="save_anyway" value="true" />
            <Button
              disabled={acceptPending}
              className="h-8 rounded-control bg-amber-800 px-4 py-1 text-white disabled:opacity-50"
            >
              Accept anyway (create new)
            </Button>
          </form>
        </div>
      )}

      <section className="space-y-2 rounded border p-4 text-sm">
        <dl className="grid gap-2 sm:grid-cols-2">
          <DetailItem label="Birthdate" value={transfer.birthdate} />
          <DetailItem label="Sex" value={transfer.sex || "—"} />
          <DetailItem label="Civil status" value={transfer.civil_status || "—"} />
          <DetailItem label="Purok" value={transfer.purok || "—"} />
          <DetailItem
            label="From"
            value={`${transfer.from_barangay}, ${transfer.from_municipality}, ${transfer.from_province}`}
          />
          <DetailItem
            label="To"
            value={`${transfer.to_barangay}, ${transfer.to_municipality}, ${transfer.to_province}`}
          />
          <DetailItem
            label="Created"
            value={`${formatWhen(transfer.created_at)} · ${transfer.created_by_name || "—"}`}
          />
          {transfer.resident_id && (
            <DetailItem
              label="Resident record"
              value={
                <Link
                  href={`/dashboard/residents/${transfer.resident_id}`}
                  className="underline"
                >
                  Open resident
                </Link>
              }
            />
          )}
        </dl>
        {transfer.notes && (
          <div>
            <h2 className="font-medium">Notes</h2>
            <p className="mt-1 whitespace-pre-wrap">{transfer.notes}</p>
          </div>
        )}
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="font-semibold">Lifecycle</h2>
        <ul className="space-y-1">
          <li>
            Endorsed: {formatWhen(transfer.endorsed_at)}
            {transfer.endorsed_by_name ? ` · ${transfer.endorsed_by_name}` : ""}
          </li>
          <li>
            Accepted: {formatWhen(transfer.accepted_at)}
            {transfer.accepted_by_name ? ` · ${transfer.accepted_by_name}` : ""}
          </li>
          <li>
            Cancelled: {formatWhen(transfer.cancelled_at)}
            {transfer.cancelled_by_name
              ? ` · ${transfer.cancelled_by_name}`
              : ""}
          </li>
        </ul>
      </section>

      {(canEndorse || canAccept || canCancel || canPrint) && (
        <div className="flex flex-wrap gap-2">
          {canEndorse && (
            <form action={endorseAction}>
              <Button
                disabled={endorsePending}
                className="rounded-control bg-action px-4 py-2 text-white disabled:opacity-50"
              >
                {endorsePending ? "Endorsing…" : "Endorse"}
              </Button>
            </form>
          )}
          {canAccept && !acceptState.duplicate && (
            <form action={acceptAction}>
              <Button
                disabled={acceptPending}
                className="rounded-control border px-4 py-2 disabled:opacity-50"
              >
                {acceptPending ? "Accepting…" : "Accept"}
              </Button>
            </form>
          )}
          {canCancel && (
            <form action={cancelAction}>
              <Button
                disabled={cancelPending}
                className="rounded-control px-4 py-2 text-red-700 underline disabled:opacity-50"
              >
                {cancelPending ? "Cancelling…" : "Cancel transfer"}
              </Button>
            </form>
          )}
          {canPrint && (
            <Link
              href={`/dashboard/transfers/${transfer.id}/print`}
              className="rounded-control border px-4 py-2 text-sm"
            >
              Print endorsement
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div>
      <dt className="text-gray-500">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
