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
import PaginationNav from "@/components/ui/pagination";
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
  pagination,
}: BlotterListProps) {
  return (
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader title="Blotter" titleClassName="wc-page-title" />
          <p className="wc-page-subtitle">
            Formal complaints and record-only blotter entries.
          </p>
        </div>
        {role && ["admin", "secretary"].includes(role) ? (
          <div className="wc-page-actions">
            <a
              href="/dashboard/blotter/new"
              target="_blank"
              rel="noopener"
              className="wc-btn wc-btn-ink wc-btn-row"
            >
              + New Blotter
            </a>
          </div>
        ) : null}
      </div>

      <form method="get" className="wc-filter-bar">
        <label>
          Search
          <Input
            name="q"
            defaultValue={query}
            placeholder="Entry no. or party name"
            className="wc-field"
          />
        </label>
        <label>
          Type
          <Select name="type" defaultValue={entryType} className="wc-select">
            <option value="">All types</option>
            <option value="formal_complaint">Formal complaint</option>
            <option value="record_only">Record only</option>
          </Select>
        </label>
        <label>
          Status
          <Select name="status" defaultValue={status} className="wc-select">
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="under_mediation">Under mediation</option>
            <option value="settled">Settled</option>
            <option value="endorsed">Endorsed</option>
            <option value="dismissed">Dismissed</option>
            <option value="closed">Closed</option>
          </Select>
        </label>
        <label>
          From
          <Input
            name="from"
            type="date"
            defaultValue={fromDate}
            className="wc-field"
          />
        </label>
        <label>
          To
          <Input
            name="to"
            type="date"
            defaultValue={toDate}
            className="wc-field"
          />
        </label>
        <label className="flex items-center gap-2 pb-2 font-semibold">
          <Checkbox
            name="archived"
            value="true"
            defaultChecked={showArchived}
          />
          Show archived
        </label>
        <button type="submit" className="wc-btn wc-btn-primary wc-btn-row">
          Apply
        </button>
      </form>

      {!entries.length ? (
        <EmptyState className="wc-dash-empty-panel">
          No blotter entries found.
        </EmptyState>
      ) : (
        <div className="wc-dash-table-wrap">
          <Table className="wc-dash-table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Entry no.</TableHeaderCell>
                <TableHeaderCell>Type</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Incident</TableHeaderCell>
                <TableHeaderCell>Location</TableHeaderCell>
                <TableHeaderCell>Recorded</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/blotter/${entry.id}`}
                      className="wc-dash-row-link"
                    >
                      {entry.entry_no}
                    </Link>
                    {entry.archived_at && (
                      <span className="ml-1 text-xs text-ink-muted">
                        (archived)
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <BlotterTypeBadge type={entry.entry_type} />
                  </TableCell>
                  <TableCell>
                    <BlotterStatusBadge status={entry.status} />
                  </TableCell>
                  <TableCell>{formatDateTime(entry.incident_at)}</TableCell>
                  <TableCell>{entry.incident_location}</TableCell>
                  <TableCell>{entry.recorded_by_name ?? "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {pagination ? <PaginationNav {...pagination} /> : null}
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
