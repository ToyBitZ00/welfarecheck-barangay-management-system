import Link from "next/link";
import { Suspense } from "react";
import {
  Button,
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
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import ResidentBadge from "./resident-badge";
import ResidentFilters from "./resident-filters";
import { isSenior } from "./resident-utils";
import type { ResidentsViewProps } from "./types";

const actionLinkClassName =
  "inline-flex min-h-touch cursor-pointer items-center font-normal text-ink underline underline-offset-2 transition-colors duration-200 hover:text-ink-muted focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring/40";

export default function ResidentsView({
  residents,
  role,
  query,
  sector,
  status,
  showArchived,
  focusSearch = false,
  returnTo,
  actions,
  error,
}: ResidentsViewProps) {
  if (error) {
    return (
      <div
        role="alert"
        className="rounded-panel border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger shadow-soft"
      >
        {error}
      </div>
    );
  }

  const residentRows =
    sector === "senior"
      ? residents.filter((resident) => isSenior(resident.birthdate))
      : residents;

  const canManage =
    !!role && ["admin", "secretary", "clerk"].includes(role);

  return (
    <div className="w-full max-w-full">
      <div className="mb-8 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] lg:items-center lg:gap-x-8 lg:gap-y-0">
        <PageHeader
          title="Residents"
          titleClassName="font-sans text-4xl font-extrabold leading-none tracking-tight text-ink"
        />
        <div className="min-w-0 w-full lg:justify-self-stretch">
          <Suspense
            fallback={
              <div
                className="flex min-h-touch w-full flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
                aria-hidden
              />
            }
          >
            <ResidentFilters
              key={`${query}-${focusSearch}`}
              query={query}
              sector={sector}
              status={status}
              showArchived={showArchived}
              focusSearch={focusSearch}
            />
          </Suspense>
        </div>
        {canManage && (
          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row lg:w-48 lg:flex-col">
            {/* Route intentionally unset — Paul will wire transfers. */}
            <Button
              type="button"
              className="inline-flex min-h-touch w-full cursor-pointer items-center justify-center rounded-pill bg-accent px-4 text-sm font-medium text-ink shadow-raised transition-[background-color,box-shadow,transform] duration-200 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring/50 active:scale-[0.98]"
            >
              Transfer Resident
            </Button>
            <Link
              href="/dashboard/residents/new"
              className="inline-flex min-h-touch w-full cursor-pointer items-center justify-center rounded-pill bg-surface-header px-4 text-center text-sm font-medium text-ink shadow-raised transition-[background-color,box-shadow,transform] duration-200 hover:bg-accent-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring/50 active:scale-[0.98]"
            >
              Add Resident
            </Link>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-panel bg-surface p-4 shadow-soft sm:p-5">
        {residentRows.length ? (
          <div className="overflow-x-auto">
            <Table className="w-full min-w-[56rem] border-separate border-spacing-0 text-left text-sm leading-normal text-ink">
              <TableHead>
                <TableRow className="bg-surface-header">
                  <TableHeaderCell className="rounded-l-panel px-4 py-3 text-sm font-extrabold text-ink first:pl-5">
                    Name
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-sm font-extrabold text-ink">
                    Birthdate
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-sm font-extrabold text-ink">
                    Sex
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-sm font-extrabold text-ink">
                    Contact
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-sm font-extrabold text-ink">
                    Status
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-sm font-extrabold text-ink">
                    Sector
                  </TableHeaderCell>
                  <TableHeaderCell className="rounded-r-panel px-4 py-3 text-sm font-extrabold text-ink last:pr-5">
                    Actions
                  </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {residentRows.map((resident) => {
                  const recheckSoloParent =
                    resident.is_solo_parent &&
                    !resident.solo_parent_child_studying;

                  return (
                    <TableRow
                      key={resident.id}
                      className="transition-colors duration-200 hover:bg-surface-hover/70"
                    >
                      <TableCell className="border-b border-border/40 px-4 py-3 first:pl-5">
                        <Link
                          href={`/dashboard/residents/${resident.id}`}
                          className="cursor-pointer font-normal text-ink underline decoration-border-strong/50 underline-offset-2 transition-colors duration-200 hover:text-ink-muted focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring/40"
                        >
                          <span className="line-clamp-1">
                            {resident.last_name}, {resident.first_name}
                            {resident.middle_name && ` ${resident.middle_name}`}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="border-b border-border/40 px-4 py-3 font-normal whitespace-nowrap">
                        {resident.birthdate}
                      </TableCell>
                      <TableCell className="border-b border-border/40 px-4 py-3 font-normal">
                        {resident.sex}
                      </TableCell>
                      <TableCell className="border-b border-border/40 px-4 py-3 font-normal whitespace-nowrap">
                        {resident.contact_no}
                      </TableCell>
                      <TableCell className="border-b border-border/40 px-4 py-3 font-normal capitalize">
                        {resident.status.replace("_", " ")}
                        {resident.archived_at && (
                          <span className="ml-1 text-ink-muted">
                            (archived)
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="border-b border-border/40 px-4 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <div className="flex flex-wrap gap-2">
                            {isSenior(resident.birthdate) && (
                              <ResidentBadge
                                label="Senior"
                                variant="senior"
                              />
                            )}
                            {resident.is_pwd && (
                              <ResidentBadge label="PWD" variant="pwd" />
                            )}
                            {resident.is_solo_parent && (
                              <ResidentBadge
                                label="Solo Parent"
                                variant="solo_parent"
                              />
                            )}
                            {resident.is_4ps && (
                              <ResidentBadge label="4Ps" variant="4ps" />
                            )}
                          </div>
                          {recheckSoloParent && (
                            <ResidentBadge
                              label="Re-Check Eligibility"
                              variant="recheck"
                            />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="border-b border-border/40 px-4 py-3 last:pr-5">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {canManage && !resident.archived_at && (
                            <Link
                              href={`/dashboard/certificates/new?${new URLSearchParams({ residentId: resident.id, returnTo })}`}
                              className={actionLinkClassName}
                            >
                              New Certificate
                            </Link>
                          )}
                          {canManage && (
                            <Link
                              href={`/dashboard/residents/${resident.id}/edit`}
                              className={actionLinkClassName}
                            >
                              Edit
                            </Link>
                          )}
                          {canManage &&
                            (resident.archived_at ? (
                              <form action={actions.restoreResident}>
                                <Input
                                  type="hidden"
                                  name="id"
                                  value={resident.id}
                                />
                                <Button className={actionLinkClassName}>
                                  Restore
                                </Button>
                              </form>
                            ) : (
                              <form action={actions.archiveResident}>
                                <Input
                                  type="hidden"
                                  name="id"
                                  value={resident.id}
                                />
                                <Button className={actionLinkClassName}>
                                  Archive
                                </Button>
                              </form>
                            ))}
                          {role === "admin" && (
                            <form action={actions.deleteResident}>
                              <Input
                                type="hidden"
                                name="id"
                                value={resident.id}
                              />
                              <ConfirmDialog
                                confirmation={`Delete ${resident.first_name} ${resident.last_name}? This cannot be undone.`}
                                className="inline-flex min-h-touch cursor-pointer items-center font-normal text-danger underline underline-offset-2 transition-colors duration-200 hover:opacity-80 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring/40"
                              >
                                Delete
                              </ConfirmDialog>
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
          <EmptyState className="px-4 py-10 text-center text-sm text-ink-muted">
            No residents found.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
