"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  Button,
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
import {
  DistributionStatusBadge,
  ProgramStatusBadge,
} from "./program-badges";
import EnrollMemberForm from "./enroll-member-form";
import type {
  ProgramActionState,
  ProgramDetailProps,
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

export default function ProgramDetailView({
  program,
  programType,
  members,
  distributions,
  canManageProgram,
  canManageMembers,
  canManagePayouts,
  enrollAction,
  removeMemberAction,
  searchResidents,
  createDistributionAction,
  closeProgramAction,
  activateProgramAction,
  deleteProgramAction,
}: ProgramDetailProps) {
  const [distState, distFormAction, distPending] = useActionState<
    ProgramActionState,
    FormData
  >(createDistributionAction, {});
  const input = "w-full rounded-control border p-control text-sm";
  const closed = program.status === "closed";
  const showPayouts = programType.allows_payouts;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <PageHeader
            title={program.title}
            titleClassName="text-2xl font-semibold"
          />
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <span>{programType.name}</span>
            <ProgramStatusBadge status={program.status} />
            <span className="capitalize">Source: {program.source}</span>
          </p>
          {program.description && (
            <p className="mt-2 text-sm">{program.description}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link
            href={`/dashboard/programs/${program.id}/members/print`}
            className="rounded-control border px-3 py-2"
          >
            Print members
          </Link>
          {canManageProgram && (
            <Link
              href={`/dashboard/programs/${program.id}/edit`}
              className="rounded-control border px-3 py-2"
            >
              Edit
            </Link>
          )}
          <Link
            href="/dashboard/programs"
            className="rounded-control border px-3 py-2"
          >
            Back
          </Link>
        </div>
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-gray-600">Dates</dt>
          <dd>
            {program.starts_on || "—"}
            {program.ends_on ? ` → ${program.ends_on}` : ""}
          </dd>
        </div>
        <div>
          <dt className="text-gray-600">Source detail</dt>
          <dd>{program.source_detail || "—"}</dd>
        </div>
        <div>
          <dt className="text-gray-600">Created</dt>
          <dd>
            {program.created_by_name || "—"}
            <span className="block text-xs text-gray-500">
              {new Date(program.created_at).toLocaleString("en-PH")}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-gray-600">Notes</dt>
          <dd>{program.notes || "—"}</dd>
        </div>
      </dl>

      {canManageProgram && (
        <div className="flex flex-wrap gap-2">
          {activateProgramAction && program.status !== "active" && (
            <form action={activateProgramAction}>
              <Button className="rounded-control border px-3 py-2 text-sm">
                Mark active
              </Button>
            </form>
          )}
          {closeProgramAction && !closed && (
            <form action={closeProgramAction}>
              <ConfirmDialog
                confirmation="Close this program? New members and distributions will be blocked."
                className="rounded-control border px-3 py-2 text-sm"
              >
                Close program
              </ConfirmDialog>
            </form>
          )}
          {deleteProgramAction && (
            <form action={deleteProgramAction}>
              <ConfirmDialog
                confirmation="Hard-delete this program and all members/distributions?"
                className="rounded-control border border-red-300 px-3 py-2 text-sm text-red-700"
              >
                Delete program
              </ConfirmDialog>
            </form>
          )}
        </div>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Members ({members.length})</h2>
        </div>

        {canManageMembers && (
          <EnrollMemberForm
            key={members.length}
            action={enrollAction}
            searchResidents={searchResidents}
            programTypeCode={programType.code}
            showReferralNote={programType.code === "scholarship_referral"}
            disabled={closed}
          />
        )}

        {!members.length ? (
          <EmptyState className="text-sm text-gray-600">
            No members enrolled yet.
          </EmptyState>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Purok</TableHeaderCell>
                <TableHeaderCell>Enrolled</TableHeaderCell>
                {programType.code === "scholarship_referral" && (
                  <TableHeaderCell>Referral note</TableHeaderCell>
                )}
                <TableHeaderCell>Notes</TableHeaderCell>
                {canManageMembers && !closed && (
                  <TableHeaderCell></TableHeaderCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    {member.resident
                      ? personName(member.resident)
                      : member.resident_id}
                  </TableCell>
                  <TableCell>{member.resident?.purok || "—"}</TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {new Date(member.enrolled_at).toLocaleDateString("en-PH")}
                  </TableCell>
                  {programType.code === "scholarship_referral" && (
                    <TableCell className="max-w-xs text-sm">
                      {member.referral_note || "—"}
                    </TableCell>
                  )}
                  <TableCell className="max-w-xs text-sm">
                    {member.notes || "—"}
                  </TableCell>
                  {canManageMembers && !closed && (
                    <TableCell>
                      <form action={removeMemberAction.bind(null, member.id)}>
                        <ConfirmDialog
                          confirmation="Remove this member from the program?"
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

      {showPayouts && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            Distributions ({distributions.length})
          </h2>

          {canManagePayouts && !closed && (
            <form
              action={distFormAction}
              className="space-y-3 rounded border p-3"
            >
              <h3 className="text-sm font-medium">New distribution</h3>
              {distState.error && (
                <p role="alert" className="text-sm text-red-600">
                  {distState.error}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1 text-sm">
                  <span>Title</span>
                  <Input name="title" required className={input} />
                </label>
                <label className="block space-y-1 text-sm">
                  <span>Date</span>
                  <Input
                    type="date"
                    name="distribution_date"
                    required
                    className={input}
                  />
                </label>
                <label className="block space-y-1 text-sm">
                  <span>Source</span>
                  <Select
                    name="source"
                    defaultValue={program.source}
                    className={input}
                  >
                    <option value="barangay">Barangay</option>
                    <option value="municipal">Municipal</option>
                    <option value="provincial">Provincial</option>
                    <option value="other">Other</option>
                  </Select>
                </label>
                <label className="block space-y-1 text-sm">
                  <span>Amount per person</span>
                  <Input
                    type="number"
                    name="amount_per_person"
                    min="0"
                    step="0.01"
                    className={input}
                  />
                </label>
              </div>
              <label className="block space-y-1 text-sm">
                <span>Source detail</span>
                <Input name="source_detail" className={input} />
              </label>
              <label className="block space-y-1 text-sm">
                <span>Notes</span>
                <Textarea name="notes" rows={2} className={input} />
              </label>
              <Button
                type="submit"
                disabled={distPending}
                className="rounded-control bg-action px-3 py-2 text-sm text-white disabled:opacity-60"
              >
                {distPending ? "Creating…" : "Create distribution"}
              </Button>
            </form>
          )}

          {!distributions.length ? (
            <EmptyState className="text-sm text-gray-600">
              No distributions yet.
            </EmptyState>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Title</TableHeaderCell>
                  <TableHeaderCell>Date</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Amount / person</TableHeaderCell>
                  <TableHeaderCell>Source</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {distributions.map((distribution) => (
                  <TableRow key={distribution.id}>
                    <TableCell>
                      <Link
                        href={`/dashboard/programs/${program.id}/distributions/${distribution.id}`}
                        className="underline"
                      >
                        {distribution.title}
                      </Link>
                    </TableCell>
                    <TableCell>{distribution.distribution_date}</TableCell>
                    <TableCell>
                      <DistributionStatusBadge status={distribution.status} />
                    </TableCell>
                    <TableCell>
                      {distribution.amount_per_person != null
                        ? Number(distribution.amount_per_person).toFixed(2)
                        : "—"}
                    </TableCell>
                    <TableCell className="capitalize">
                      {distribution.source}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>
      )}
    </div>
  );
}
