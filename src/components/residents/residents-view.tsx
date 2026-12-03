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
import ResidentAddButton from "./resident-add-button";
import ResidentBadge from "./resident-badge";
import ResidentEditButton from "./resident-edit-button";
import ResidentFilters from "./resident-filters";
import { isSenior } from "./resident-utils";
import type { ResidentsViewProps } from "./types";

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
  createForm,
  editForm,
  error,
}: ResidentsViewProps) {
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

  const residentRows =
    sector === "senior"
      ? residents.filter((resident) => isSenior(resident.birthdate))
      : residents;

  const canManage =
    !!role && ["admin", "secretary", "clerk"].includes(role);
  const canTransfer =
    !!role && ["admin", "secretary"].includes(role);

  return (
    <div className="w-full max-w-full" style={{ color: "var(--ink)" }}>
      <div className="mb-8 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] lg:items-center lg:gap-x-8 lg:gap-y-0">
        <PageHeader
          title="Residents"
          titleClassName="font-sans text-4xl font-extrabold leading-none tracking-tight text-[color:var(--ink)]"
        />
        <div className="min-w-0 w-full lg:justify-self-stretch">
          <Suspense
            fallback={
              <div
                className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
                style={{ minHeight: "var(--touch)" }}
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
        {(canManage || canTransfer) && (
          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row lg:w-48 lg:flex-col">
            {canTransfer && (
              <Link
                href="/dashboard/transfers/new/out"
                className="wc-btn wc-btn-primary"
              >
                Transfer Resident
              </Link>
            )}
            {canManage &&
              (createForm ? (
                <ResidentAddButton
                  action={createForm.action}
                  households={createForm.households}
                  error={createForm.error}
                />
              ) : (
                <Link
                  href="/dashboard/residents/new"
                  className="wc-btn wc-btn-secondary"
                >
                  Add Resident
                </Link>
              ))}
          </div>
        )}
      </div>

      <div className="wc-panel">
        {residentRows.length ? (
          <div className="overflow-x-auto">
            <Table className="w-full min-w-[56rem] border-separate border-spacing-0 text-left text-base leading-normal">
              <TableHead>
                <TableRow className="wc-table-head">
                  <TableHeaderCell className="rounded-l-panel px-4 py-3 text-base first:pl-5">
                    Name
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Birthdate
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Sex
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Contact
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Status
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Sector
                  </TableHeaderCell>
                  <TableHeaderCell className="rounded-r-panel px-4 py-3 text-base last:pr-5">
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
                    <TableRow key={resident.id} className="wc-row">
                      <TableCell
                        className="px-4 py-3 first:pl-5"
                        style={{
                          borderBottom:
                            "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                        }}
                      >
                        <Link
                          href={`/dashboard/residents/${resident.id}`}
                          className="wc-link-action"
                        >
                          <span className="line-clamp-1">
                            {resident.last_name}, {resident.first_name}
                            {resident.middle_name && ` ${resident.middle_name}`}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell
                        className="whitespace-nowrap px-4 py-3 font-normal"
                        style={{
                          borderBottom:
                            "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                        }}
                      >
                        {resident.birthdate}
                      </TableCell>
                      <TableCell
                        className="px-4 py-3 font-normal capitalize"
                        style={{
                          borderBottom:
                            "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                        }}
                      >
                        {resident.sex}
                      </TableCell>
                      <TableCell
                        className="whitespace-nowrap px-4 py-3 font-normal"
                        style={{
                          borderBottom:
                            "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                        }}
                      >
                        {resident.contact_no}
                      </TableCell>
                      <TableCell
                        className="px-4 py-3 font-normal capitalize"
                        style={{
                          borderBottom:
                            "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                        }}
                      >
                        {resident.status.replace("_", " ")}
                        {resident.archived_at && (
                          <span
                            className="ml-1"
                            style={{ color: "var(--ink-muted)" }}
                          >
                            (archived)
                          </span>
                        )}
                      </TableCell>
                      <TableCell
                        className="px-4 py-3"
                        style={{
                          borderBottom:
                            "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                        }}
                      >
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
                      <TableCell
                        className="px-4 py-3 last:pr-5"
                        style={{
                          borderBottom:
                            "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                        }}
                      >
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {canManage && !resident.archived_at && (
                            <Link
                              href={`/dashboard/certificates/new?${new URLSearchParams({ residentId: resident.id, returnTo })}`}
                              className="wc-link-action"
                            >
                              New Certificate
                            </Link>
                          )}
                          {canManage &&
                            (editForm ? (
                              <ResidentEditButton
                                action={editForm.action}
                                households={editForm.households}
                                resident={{
                                  id: resident.id,
                                  first_name: resident.first_name,
                                  middle_name: resident.middle_name ?? "",
                                  last_name: resident.last_name,
                                  birthdate: resident.birthdate,
                                  sex: resident.sex ?? "",
                                  civil_status: resident.civil_status ?? "",
                                  purok: resident.purok ?? "",
                                  contact_no: resident.contact_no ?? "",
                                  pwd_details: resident.pwd_details ?? "",
                                  household_id: resident.household_id ?? "",
                                  is_voter: resident.is_voter,
                                  is_pwd: resident.is_pwd,
                                  is_solo_parent: resident.is_solo_parent,
                                  solo_parent_child_studying:
                                    resident.solo_parent_child_studying ??
                                    false,
                                  is_4ps: resident.is_4ps,
                                  status: resident.status,
                                }}
                              />
                            ) : (
                              <Link
                                href={`/dashboard/residents/${resident.id}/edit`}
                                className="wc-link-action"
                              >
                                Edit
                              </Link>
                            ))}
                          {canManage &&
                            (resident.archived_at ? (
                              <form action={actions.restoreResident}>
                                <Input
                                  type="hidden"
                                  name="id"
                                  value={resident.id}
                                />
                                <Button className="wc-link-action">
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
                                <Button className="wc-link-action">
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
                                className="wc-link-action"
                                style={{ color: "var(--danger)" }}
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
          <EmptyState className="px-4 py-10 text-center text-base text-[color:var(--ink-muted)]">
            No residents found.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
