import Link from "next/link";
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
  if (error) return <p className="text-red-600">{error}</p>;

  const residentRows =
    sector === "senior"
      ? residents.filter((resident) => isSenior(resident.birthdate))
      : residents;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <PageHeader
          title="Residents"
          titleClassName="text-2xl font-semibold"
          actions={
            <ResidentFilters
              key={`${query}-${focusSearch}`}
              query={query}
              sector={sector}
              status={status}
              showArchived={showArchived}
              focusSearch={focusSearch}
            />
          }
        >
          {role && ["admin", "secretary", "clerk"].includes(role) && (
            <Link
              href="/dashboard/residents/new"
              className="rounded-control bg-action px-3 py-2 text-sm text-white"
            >
              Add resident
            </Link>
          )}
        </PageHeader>
      </div>
      <Table className="w-full text-left text-sm">
        <TableHead>
          <TableRow className="border-b">
            <TableHeaderCell className="p-2">Name</TableHeaderCell>
            <TableHeaderCell className="p-2">Birthdate</TableHeaderCell>
            <TableHeaderCell className="p-2">Sex</TableHeaderCell>
            <TableHeaderCell className="p-2">Contact</TableHeaderCell>
            <TableHeaderCell className="p-2">Status</TableHeaderCell>
            <TableHeaderCell className="p-2">Sectors</TableHeaderCell>
            <TableHeaderCell className="p-2" />
          </TableRow>
        </TableHead>
        <TableBody>
          {residentRows.map((resident) => {
            const recheckSoloParent =
              resident.is_solo_parent &&
              !resident.solo_parent_child_studying;

            return (
              <TableRow key={resident.id} className="border-b">
                <TableCell className="p-2">
                  <Link
                    href={`/dashboard/residents/${resident.id}`}
                    className="underline"
                  >
                    {resident.last_name}, {resident.first_name}
                    {resident.middle_name && ` ${resident.middle_name}`}
                  </Link>
                </TableCell>
                <TableCell className="p-2">{resident.birthdate}</TableCell>
                <TableCell className="p-2">{resident.sex}</TableCell>
                <TableCell className="p-2">{resident.contact_no}</TableCell>
                <TableCell className="p-2">
                  {resident.status.replace("_", " ")}
                  {resident.archived_at && (
                    <span className="ml-1 text-gray-500">(archived)</span>
                  )}
                </TableCell>
                <TableCell className="space-x-1 p-2">
                  {resident.is_pwd && <ResidentBadge label="PWD" />}
                  {resident.is_solo_parent && (
                    <ResidentBadge label="Solo parent" />
                  )}
                  {isSenior(resident.birthdate) && (
                    <ResidentBadge label="Senior" />
                  )}
                  {resident.is_4ps && <ResidentBadge label="4Ps" />}
                  {recheckSoloParent && (
                    <span className="inline-block rounded bg-amber-100 px-2 py-1 text-xs text-amber-900">
                      Re-check eligibility
                    </span>
                  )}
                </TableCell>
                <TableCell className="p-2">
                  <div className="flex flex-wrap gap-3">
                    {role &&
                      ["admin", "secretary", "clerk"].includes(role) &&
                      !resident.archived_at && (
                        <Link
                          href={`/dashboard/certificates/new?${new URLSearchParams({ residentId: resident.id, returnTo })}`}
                          className="underline"
                        >
                          New Certificate
                        </Link>
                      )}
                    {role && ["admin", "secretary", "clerk"].includes(role) && (
                      <Link
                        href={`/dashboard/residents/${resident.id}/edit`}
                        className="underline"
                      >
                        Edit
                      </Link>
                    )}
                    {role &&
                      ["admin", "secretary", "clerk"].includes(role) &&
                      (resident.archived_at ? (
                        <form action={actions.restoreResident}>
                          <Input
                            type="hidden"
                            name="id"
                            value={resident.id}
                          />
                          <Button className="underline">Restore</Button>
                        </form>
                      ) : (
                        <form action={actions.archiveResident}>
                          <Input
                            type="hidden"
                            name="id"
                            value={resident.id}
                          />
                          <Button className="underline">Archive</Button>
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
                          className="text-red-600 underline"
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
      {!residentRows.length && (
        <EmptyState className="mt-4 text-gray-500">
          No residents found.
        </EmptyState>
      )}
    </div>
  );
}
