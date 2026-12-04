"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import {
  Button,
  FormField,
  Input,
  PageHeader,
  Textarea,
} from "@/components/ui/primitives";
import { AppointmentStatusBadge } from "./appointment-badges";
import type {
  AppointmentActionState,
  AppointmentDetailProps,
  AppointmentResidentSearchResult,
} from "./types";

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

function timeLabel(value: string | null) {
  if (value === "morning") return "Morning";
  if (value === "afternoon") return "Afternoon";
  return "—";
}

function documentLabel(row: {
  document_type_name: string | null;
  document_label: string | null;
}) {
  return row.document_type_name || row.document_label || "—";
}

export default function AppointmentDetailView({
  appointment,
  canManage,
  actions,
  searchResidents,
}: AppointmentDetailProps) {
  const [confirmState, confirmAction, confirmPending] = useActionState<
    AppointmentActionState,
    FormData
  >(actions.confirm, {});
  const [completeState, completeAction, completePending] = useActionState<
    AppointmentActionState,
    FormData
  >(actions.complete, {});
  const [cancelState, cancelAction, cancelPending] = useActionState<
    AppointmentActionState,
    FormData
  >(actions.cancel, {});
  const [noShowState, noShowAction, noShowPending] = useActionState<
    AppointmentActionState,
    FormData
  >(actions.noShow, {});
  const [linkState, linkAction, linkPending] = useActionState<
    AppointmentActionState,
    FormData
  >(actions.linkResident, {});

  const [residentQuery, setResidentQuery] = useState("");
  const [residentResults, setResidentResults] = useState<
    AppointmentResidentSearchResult[]
  >([]);
  const [selectedResident, setSelectedResident] =
    useState<AppointmentResidentSearchResult | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!canManage || selectedResident || residentQuery.trim().length < 2) {
      return;
    }
    const handle = window.setTimeout(async () => {
      const results = await searchResidents(residentQuery);
      setResidentResults(results);
      setSearching(false);
    }, 300);
    return () => window.clearTimeout(handle);
  }, [residentQuery, canManage, searchResidents, selectedResident]);

  const canConfirm = canManage && appointment.status === "pending";
  const canComplete =
    canManage && appointment.status === "confirmed";
  const canCancel =
    canManage &&
    (appointment.status === "pending" || appointment.status === "confirmed");
  const canNoShow = canManage && appointment.status === "confirmed";
  const canLink =
    canManage &&
    !["completed", "cancelled", "no_show"].includes(appointment.status);

  const actionError =
    confirmState.error ||
    completeState.error ||
    cancelState.error ||
    noShowState.error ||
    linkState.error;

  const input = "rounded-control border p-control w-full text-sm";

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/dashboard/appointments"
        className="inline-block text-sm underline"
      >
        Back to appointments
      </Link>

      <PageHeader
        title={appointment.requester_name}
        titleClassName="text-2xl font-semibold"
        actions={<AppointmentStatusBadge status={appointment.status} />}
      />

      {actionError ? (
        <p role="alert" className="text-sm text-red-600">
          {actionError}
        </p>
      ) : null}

      <section className="space-y-3 rounded border p-4 text-sm">
        <dl className="grid gap-3 sm:grid-cols-2">
          <DetailItem label="Contact" value={appointment.contact_no} />
          <DetailItem
            label="Document"
            value={documentLabel(appointment)}
          />
          <DetailItem
            label="Preferred date"
            value={appointment.preferred_date}
          />
          <DetailItem
            label="Preferred time"
            value={timeLabel(appointment.preferred_time)}
          />
          <DetailItem
            label="Scheduled"
            value={formatWhen(appointment.scheduled_at)}
          />
          <DetailItem
            label="Created"
            value={formatWhen(appointment.created_at)}
          />
          <DetailItem
            label="Resident"
            value={
              appointment.resident_id ? (
                <Link
                  href={`/dashboard/residents/${appointment.resident_id}`}
                  className="underline"
                >
                  {appointment.resident_name || "Open resident"}
                </Link>
              ) : (
                "Not linked"
              )
            }
          />
        </dl>
        {appointment.purpose ? (
          <div>
            <h2 className="font-medium">Purpose</h2>
            <p className="mt-1 whitespace-pre-wrap">{appointment.purpose}</p>
          </div>
        ) : null}
        {canManage && appointment.staff_notes ? (
          <div>
            <h2 className="font-medium">Staff notes</h2>
            <p className="mt-1 whitespace-pre-wrap">{appointment.staff_notes}</p>
          </div>
        ) : null}
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="font-semibold">Lifecycle</h2>
        <ul className="space-y-1">
          <li>
            Confirmed: {formatWhen(appointment.confirmed_at)}
            {appointment.confirmed_by_name
              ? ` · ${appointment.confirmed_by_name}`
              : ""}
          </li>
          <li>Completed: {formatWhen(appointment.completed_at)}</li>
          <li>Cancelled / no-show: {formatWhen(appointment.cancelled_at)}</li>
        </ul>
      </section>

      {canConfirm && (
        <section className="space-y-3 rounded border p-4">
          <h2 className="font-semibold">Confirm appointment</h2>
          <form action={confirmAction} className="space-y-3">
            <input type="hidden" name="appointment_id" value={appointment.id} />
            {appointment.resident_id ? (
              <input
                type="hidden"
                name="resident_id"
                value={appointment.resident_id}
              />
            ) : null}
            <FormField
              label="Scheduled date & time"
              htmlFor="scheduled_at"
              error={confirmState.fields?.scheduled_at}
            >
              <Input
                id="scheduled_at"
                name="scheduled_at"
                type="datetime-local"
                required
                className={input}
              />
            </FormField>
            <FormField label="Staff notes (optional)" htmlFor="staff_notes_confirm">
              <Textarea
                id="staff_notes_confirm"
                name="staff_notes"
                rows={2}
                className={input}
                defaultValue={appointment.staff_notes ?? ""}
              />
            </FormField>
            <Button
              type="submit"
              disabled={confirmPending}
              className="rounded-control bg-action px-3 py-2 text-sm text-white disabled:opacity-50"
            >
              {confirmPending ? "Confirming…" : "Confirm"}
            </Button>
          </form>
        </section>
      )}

      {canLink && (
        <section className="space-y-3 rounded border p-4">
          <h2 className="font-semibold">Link resident</h2>
          <FormField label="Search residents" htmlFor="resident_search">
            <Input
              id="resident_search"
              value={residentQuery}
              onChange={(event) => {
                setResidentQuery(event.target.value);
                setSelectedResident(null);
                setResidentResults([]);
                setSearching(event.target.value.trim().length >= 2);
              }}
              placeholder="Type at least 2 letters"
              className={input}
            />
          </FormField>
          {searching ? (
            <p className="text-sm text-stone-500">Searching…</p>
          ) : null}
          {residentResults.length > 0 && (
            <ul className="max-h-40 space-y-1 overflow-auto text-sm">
              {residentResults.map((resident) => (
                <li key={resident.id}>
                  <button
                    type="button"
                    className="w-full rounded border px-2 py-1 text-left hover:bg-stone-50"
                    onClick={() => {
                      setSelectedResident(resident);
                      setResidentQuery(resident.full_name);
                      setResidentResults([]);
                      setSearching(false);
                    }}
                  >
                    {resident.full_name}
                    <span className="text-stone-500">
                      {" "}
                      · {resident.birthdate}
                      {resident.purok ? ` · ${resident.purok}` : ""}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form action={linkAction} className="space-y-3">
            <input type="hidden" name="appointment_id" value={appointment.id} />
            <input
              type="hidden"
              name="resident_id"
              value={selectedResident?.id ?? ""}
            />
            {linkState.fields?.resident_id ? (
              <p className="text-sm text-red-600">
                {linkState.fields.resident_id}
              </p>
            ) : null}
            {selectedResident ? (
              <p className="text-sm">
                Selected: <strong>{selectedResident.full_name}</strong>
              </p>
            ) : null}
            <Button
              type="submit"
              disabled={linkPending || !selectedResident}
              className="rounded-control border px-3 py-2 text-sm disabled:opacity-50"
            >
              {linkPending ? "Linking…" : "Link resident"}
            </Button>
          </form>
        </section>
      )}

      {(canComplete || canCancel || canNoShow) && (
        <div className="flex flex-wrap gap-3">
          {canComplete && (
            <form action={completeAction}>
              <input
                type="hidden"
                name="appointment_id"
                value={appointment.id}
              />
              <Button
                type="submit"
                disabled={completePending}
                className="rounded-control bg-emerald-800 px-3 py-2 text-sm text-white disabled:opacity-50"
              >
                {completePending ? "Saving…" : "Mark completed"}
              </Button>
            </form>
          )}
          {canNoShow && (
            <form action={noShowAction}>
              <input
                type="hidden"
                name="appointment_id"
                value={appointment.id}
              />
              <Button
                type="submit"
                disabled={noShowPending}
                className="rounded-control border px-3 py-2 text-sm disabled:opacity-50"
              >
                {noShowPending ? "Saving…" : "Mark no-show"}
              </Button>
            </form>
          )}
          {canCancel && (
            <form action={cancelAction}>
              <input
                type="hidden"
                name="appointment_id"
                value={appointment.id}
              />
              <Button
                type="submit"
                disabled={cancelPending}
                className="rounded-control border border-rose-300 px-3 py-2 text-sm text-rose-800 disabled:opacity-50"
              >
                {cancelPending ? "Cancelling…" : "Cancel"}
              </Button>
            </form>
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
      <dt className="text-stone-500">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}
