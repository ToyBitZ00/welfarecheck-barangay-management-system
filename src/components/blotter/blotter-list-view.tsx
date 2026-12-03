import Link from "next/link";
import {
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
import { BlotterStatusBadge, BlotterTypeBadge } from "./blotter-badges";
import type { BlotterListProps } from "./types";

export default function BlotterListView({
  entries,
  role,
  query,
  entryType,
  status,
  fromDate,
  toDate,
  showArchived,
}: BlotterListProps) {
  const input = "rounded-control border p-control text-sm";
  return (
    <div>
      <PageHeader
        title="Blotter"
        titleClassName="text-2xl font-semibold"
        actions={
          role && ["admin", "secretary"].includes(role) ? (
            <a
              href="/dashboard/blotter/new"
              target="_blank"
              rel="noopener"
              className="rounded-control bg-action px-3 py-2 text-sm text-white"
            >
              New Blotter
            </a>
          ) : undefined
        }
      />
      <form method="get" className="my-4 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">
          Search
          <Input
            name="q"
            defaultValue={query}
            placeholder="Entry no. or party name"
            className={input}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Type
          <Select name="type" defaultValue={entryType} className={input}>
            <option value="">All types</option>
            <option value="formal_complaint">Formal complaint</option>
            <option value="record_only">Record only</option>
          </Select>
        </label>
        <label className="grid gap-1 text-sm">
          Status
          <Select name="status" defaultValue={status} className={input}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="under_mediation">Under mediation</option>
            <option value="settled">Settled</option>
            <option value="endorsed">Endorsed</option>
            <option value="dismissed">Dismissed</option>
            <option value="closed">Closed</option>
          </Select>
        </label>
        <label className="grid gap-1 text-sm">
          From
          <Input
            name="from"
            type="date"
            defaultValue={fromDate}
            className={input}
          />
        </label>
        <label className="grid gap-1 text-sm">
          To
          <Input
            name="to"
            type="date"
            defaultValue={toDate}
            className={input}
          />
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <Checkbox
            name="archived"
            value="true"
            defaultChecked={showArchived}
          />
          Show archived
        </label>
        <button
          type="submit"
          className="rounded-control bg-action px-3 py-2 text-sm text-white"
        >
          Apply
        </button>
      </form>

      <Table className="w-full text-left text-sm">
        <TableHead>
          <TableRow className="border-b">
            <TableHeaderCell className="p-2">Entry no.</TableHeaderCell>
            <TableHeaderCell className="p-2">Type</TableHeaderCell>
            <TableHeaderCell className="p-2">Status</TableHeaderCell>
            <TableHeaderCell className="p-2">Incident</TableHeaderCell>
            <TableHeaderCell className="p-2">Location</TableHeaderCell>
            <TableHeaderCell className="p-2">Recorded</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id} className="border-b">
              <TableCell className="p-2">
                <Link
                  href={`/dashboard/blotter/${entry.id}`}
                  className="font-medium underline"
                >
                  {entry.entry_no}
                </Link>
                {entry.archived_at && (
                  <span className="ml-1 text-xs text-gray-500">(archived)</span>
                )}
              </TableCell>
              <TableCell className="p-2">
                <BlotterTypeBadge type={entry.entry_type} />
              </TableCell>
              <TableCell className="p-2">
                <BlotterStatusBadge status={entry.status} />
              </TableCell>
              <TableCell className="p-2">
                {formatDateTime(entry.incident_at)}
              </TableCell>
              <TableCell className="p-2">{entry.incident_location}</TableCell>
              <TableCell className="p-2">
                {entry.recorded_by_name ?? "-"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!entries.length && (
        <EmptyState className="mt-4 text-sm text-gray-600">
          No blotter entries found.
        </EmptyState>
      )}
    </div>
  );
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
