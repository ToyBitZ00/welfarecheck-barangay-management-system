"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  Button,
  Input,
  PageHeader,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { BlotterStatusBadge, BlotterTypeBadge } from "./blotter-badges";
import type {
  BlotterActionState,
  BlotterDetailProps,
  BlotterStatus,
} from "./types";

export default function BlotterDetailView({
  entry,
  parties,
  updates,
  role,
  actions,
}: BlotterDetailProps) {
  const [state, formAction, pending] = useActionState<
    BlotterActionState,
    FormData
  >(
    (previousState, formData) => actions.addUpdate(previousState, formData),
    {}
  );
  const canWrite = !!role && ["admin", "secretary"].includes(role);

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title={`${entry.entry_no}`}
        titleClassName="text-2xl font-semibold"
        actions={
          canWrite ? (
            <div className="mt-2 flex flex-wrap gap-2 text-sm">
              <Link
                href={`/dashboard/blotter/${entry.id}/edit`}
                className="underline"
              >
                Edit entry
              </Link>
              {entry.archived_at ? (
                <form action={actions.restoreEntry}>
                  <Input type="hidden" name="id" value={entry.id} />
                  <Button className="underline">Restore</Button>
                </form>
              ) : (
                <form action={actions.archiveEntry}>
                  <Input type="hidden" name="id" value={entry.id} />
                  <Button className="underline">Archive</Button>
                </form>
              )}
              {role === "admin" && (
                <form action={actions.deleteEntry}>
                  <Input type="hidden" name="id" value={entry.id} />
                  <Button className="text-red-600 underline">
                    Hard delete
                  </Button>
                </form>
              )}
            </div>
          ) : undefined
        }
      />

      <section className="space-y-2 rounded border p-4">
        <div className="flex flex-wrap gap-2">
          <BlotterTypeBadge type={entry.entry_type} />
          <BlotterStatusBadge status={entry.status} />
          {entry.archived_at && (
            <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
              Archived
            </span>
          )}
        </div>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <DetailItem
            label="Incident"
            value={formatDateTime(entry.incident_at)}
          />
          <DetailItem label="Location" value={entry.incident_location} />
          <DetailItem
            label="Category"
            value={entry.category ?? "Not specified"}
          />
          <DetailItem
            label="Recorded by"
            value={entry.recorded_by_name ?? "-"}
          />
        </dl>
        <div>
          <h2 className="font-medium">Narrative</h2>
          <p className="mt-1 whitespace-pre-wrap text-sm">{entry.narrative}</p>
        </div>
      </section>

      <section>
        <h2 className="mb-2 font-semibold">Parties</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {parties.map((party) => (
            <div
              key={party.id ?? `${party.role}-${party.full_name}`}
              className="rounded border p-4 text-sm"
            >
              <p className="font-medium capitalize">{party.role}</p>
              <p>{party.full_name}</p>
              {party.address && <p>{party.address}</p>}
              {party.contact_number && <p>{party.contact_number}</p>}
            </div>
          ))}
        </div>
        {!parties.length && (
          <p className="text-sm text-gray-600">No parties recorded.</p>
        )}
      </section>

      {canWrite && (
        <section className="rounded border p-4">
          <h2 className="mb-2 font-semibold">Add update</h2>
          <form action={formAction} className="grid gap-2">
            {state.error && (
              <p role="alert" className="text-sm text-red-600">
                {state.error}
              </p>
            )}
            <label className="grid gap-1 text-sm">
              Note
              <Textarea
                name="note"
                required
                rows={4}
                className="w-full rounded-control border p-control"
              />
              {state.fields?.note && (
                <span role="alert" className="text-red-600">
                  {state.fields.note}
                </span>
              )}
            </label>
            {entry.entry_type === "formal_complaint" && (
              <label className="grid gap-1 text-sm">
                Optional status change
                <Select
                  name="new_status"
                  defaultValue=""
                  className="w-full rounded-control border p-control"
                >
                  <option value="">No status change</option>
                  {formalStatuses(entry.status).map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </option>
                  ))}
                </Select>
              </label>
            )}
            <Button
              disabled={pending}
              className="min-h-10 justify-self-start rounded-control bg-action px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              Add update
            </Button>
          </form>
        </section>
      )}

      <section>
        <h2 className="mb-2 font-semibold">Timeline</h2>
        <div className="space-y-2">
          {updates.map((update) => (
            <article key={update.id} className="rounded border p-4 text-sm">
              <p className="whitespace-pre-wrap">{update.note}</p>
              <p className="mt-2 text-xs text-gray-600">
                {update.created_by_name ?? "Unknown"} -{" "}
                {formatDateTime(update.created_at)}
                {update.new_status &&
                  ` - Status: ${update.new_status.replaceAll("_", " ")}`}
              </p>
            </article>
          ))}
        </div>
        {!updates.length && (
          <p className="text-sm text-gray-600">No updates recorded.</p>
        )}
      </section>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-gray-600">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function formalStatuses(current: BlotterStatus) {
  const statuses: BlotterStatus[] = [
    "open",
    "under_mediation",
    "settled",
    "endorsed",
    "dismissed",
  ];
  return statuses.filter((status) => status !== current);
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
