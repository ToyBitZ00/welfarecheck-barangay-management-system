"use client";

import Link from "next/link";
import { useActionState } from "react";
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
  Textarea,
} from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DistributionStatusBadge } from "./program-badges";
import type {
  DistributionDetailProps,
  ProgramActionState,
} from "./types";

function personName(row: {
  first_name: string;
  middle_name: string | null;
  last_name: string;
}) {
  return [row.first_name, row.middle_name, row.last_name]
    .filter(Boolean)
    .join(" ");
}

export default function DistributionDetailView({
  program,
  distribution,
  payouts,
  members,
  canManagePayouts,
  addPayoutAction,
  updatePayoutAction,
  removePayoutAction,
  finalizeAction,
  deleteDistributionAction,
}: DistributionDetailProps) {
  const [addState, addFormAction, addPending] = useActionState<
    ProgramActionState,
    FormData
  >(addPayoutAction, {});
  const input = "w-full rounded-control border p-control text-sm";
  const isDraft = distribution.status === "draft";
  const defaultAmount =
    distribution.amount_per_person != null
      ? Number(distribution.amount_per_person)
      : "";
  const paidResidentIds = new Set(payouts.map((payout) => payout.resident_id));
  const availableMembers = members.filter(
    (member) => !paidResidentIds.has(member.resident_id)
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <PageHeader
            title={distribution.title}
            titleClassName="text-2xl font-semibold"
          />
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <span>{program.title}</span>
            <DistributionStatusBadge status={distribution.status} />
            <span>{distribution.distribution_date}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link
            href={`/dashboard/programs/${program.id}/distributions/${distribution.id}/print`}
            className="rounded-control border px-4 py-2"
          >
            Print roster
          </Link>
          <Link
            href={`/dashboard/programs/${program.id}`}
            className="rounded-control border px-4 py-2"
          >
            Back to program
          </Link>
        </div>
      </div>

      <dl className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-gray-600">Source</dt>
          <dd className="capitalize">
            {distribution.source}
            {distribution.source_detail
              ? ` · ${distribution.source_detail}`
              : ""}
          </dd>
        </div>
        <div>
          <dt className="text-gray-600">Default amount</dt>
          <dd>
            {distribution.amount_per_person != null
              ? Number(distribution.amount_per_person).toFixed(2)
              : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-gray-600">Created</dt>
          <dd>{distribution.created_by_name || "—"}</dd>
        </div>
        <div>
          <dt className="text-gray-600">Finalized</dt>
          <dd>
            {distribution.finalized_at
              ? `${distribution.finalized_by_name || "—"} · ${new Date(
                  distribution.finalized_at
                ).toLocaleString("en-PH")}`
              : "—"}
          </dd>
        </div>
      </dl>

      {!isDraft && (
        <p className="rounded border border-amber-200 bg-amber-50 px-4 py-2 text-sm">
          This distribution is finalized and read-only.
        </p>
      )}

      {canManagePayouts && isDraft && (
        <div className="flex flex-wrap gap-2">
          {finalizeAction && (
            <form action={finalizeAction}>
              <ConfirmDialog
                confirmation="Finalize this distribution? Payouts will become read-only."
                className="rounded-control bg-action px-4 py-2 text-sm text-white"
              >
                Finalize
              </ConfirmDialog>
            </form>
          )}
          {deleteDistributionAction && (
            <form action={deleteDistributionAction}>
              <ConfirmDialog
                confirmation="Delete this draft distribution and its payouts?"
                className="rounded-control border border-red-300 px-4 py-2 text-sm text-red-700"
              >
                Delete distribution
              </ConfirmDialog>
            </form>
          )}
        </div>
      )}

      {canManagePayouts && isDraft && (
        <form action={addFormAction} className="space-y-2 rounded border p-4">
          <h3 className="text-sm font-medium">Add payout</h3>
          {addState.error && (
            <p role="alert" className="text-sm text-red-600">
              {addState.error}
            </p>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="block space-y-1 text-sm">
              <span>Member</span>
              <Select name="resident_id" required className={input}>
                <option value="">Select enrolled member</option>
                {availableMembers.map((member) => (
                  <option key={member.id} value={member.resident_id}>
                    {member.resident
                      ? personName(member.resident)
                      : member.resident_id}
                  </option>
                ))}
              </Select>
            </label>
            <label className="block space-y-1 text-sm">
              <span>Amount</span>
              <Input
                type="number"
                name="amount"
                required
                min="0"
                step="0.01"
                defaultValue={defaultAmount}
                className={input}
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox name="received" />
            Mark received
          </label>
          <label className="block space-y-1 text-sm">
            <span>Notes</span>
            <Textarea name="notes" rows={2} className={input} />
          </label>
          <Button
            type="submit"
            disabled={addPending || availableMembers.length === 0}
            className="rounded-control bg-action px-4 py-2 text-sm text-white disabled:opacity-60"
          >
            {addPending ? "Adding…" : "Add payout"}
          </Button>
        </form>
      )}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Payouts ({payouts.length})</h2>
        {!payouts.length ? (
          <EmptyState className="text-sm text-gray-600">
            No payouts recorded yet.
          </EmptyState>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Resident</TableHeaderCell>
                <TableHeaderCell>Amount</TableHeaderCell>
                <TableHeaderCell>Received</TableHeaderCell>
                <TableHeaderCell>Notes</TableHeaderCell>
                {canManagePayouts && isDraft && (
                  <TableHeaderCell></TableHeaderCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {payouts.map((payout) => (
                <TableRow key={payout.id}>
                  <TableCell>
                    {payout.resident
                      ? personName(payout.resident)
                      : payout.resident_id}
                  </TableCell>
                  <TableCell>
                    {canManagePayouts && isDraft ? (
                      <PayoutUpdateRow
                        payoutId={payout.id}
                        amount={Number(payout.amount)}
                        received={payout.received}
                        notes={payout.notes}
                        action={updatePayoutAction}
                      />
                    ) : (
                      Number(payout.amount).toFixed(2)
                    )}
                  </TableCell>
                  <TableCell>
                    {canManagePayouts && isDraft
                      ? null
                      : payout.received
                        ? "Yes"
                        : "No"}
                  </TableCell>
                  <TableCell className="max-w-xs text-sm">
                    {canManagePayouts && isDraft ? null : payout.notes || "—"}
                  </TableCell>
                  {canManagePayouts && isDraft && (
                    <TableCell>
                      <form action={removePayoutAction.bind(null, payout.id)}>
                        <ConfirmDialog
                          confirmation="Remove this payout?"
                          className="text-sm text-red-700 underline"
                        >
                          Remove
                        </ConfirmDialog>
                      </form>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  );
}

function PayoutUpdateRow({
  payoutId,
  amount,
  received,
  notes,
  action,
}: {
  payoutId: string;
  amount: number;
  received: boolean;
  notes: string | null;
  action: DistributionDetailProps["updatePayoutAction"];
}) {
  const [state, formAction, pending] = useActionState<
    ProgramActionState,
    FormData
  >(action, {});
  const input = "rounded-control border p-control text-sm";

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="payout_id" value={payoutId} />
      <Input
        type="number"
        name="amount"
        min="0"
        step="0.01"
        defaultValue={amount}
        className={`w-28 ${input}`}
      />
      <label className="flex items-center gap-1 text-xs">
        <Checkbox name="received" defaultChecked={received} />
        Received
      </label>
      <Input
        name="notes"
        defaultValue={notes ?? ""}
        placeholder="Notes"
        className={`min-w-[8rem] flex-1 ${input}`}
      />
      <Button
        type="submit"
        disabled={pending}
        className="rounded-control border px-2 py-1 text-xs disabled:opacity-60"
      >
        {pending ? "…" : "Save"}
      </Button>
      {state.error && (
        <span className="text-xs text-red-600">{state.error}</span>
      )}
    </form>
  );
}
