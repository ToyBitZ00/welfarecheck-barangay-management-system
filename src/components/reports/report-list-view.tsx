import Link from "next/link";
import {
  Button,
  EmptyState,
  PageHeader,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import type { ReportListProps } from "./types";

export default function ReportListView({
  rows,
  reportTypes,
  filters,
  years,
  canCreate,
}: ReportListProps) {
  return (
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader title="Reports" titleClassName="wc-page-title" />
          <p className="wc-page-subtitle">
            Generated and submitted barangay reports.
          </p>
        </div>
        {canCreate && (
          <div className="wc-page-actions">
            <Link
              href="/dashboard/reports/new"
              className="wc-btn wc-btn-ink wc-btn-row"
            >
              + New report
            </Link>
          </div>
        )}
      </div>

      <form className="wc-filter-bar">
        <label>
          Type
          <Select
            name="type"
            defaultValue={filters.type}
            className="wc-select"
          >
            <option value="">All types</option>
            {reportTypes.map((type) => (
              <option key={type.id} value={type.code}>
                {type.name}
              </option>
            ))}
          </Select>
        </label>
        <label>
          Status
          <Select
            name="status"
            defaultValue={filters.status}
            className="wc-select"
          >
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="submitted">Submitted</option>
          </Select>
        </label>
        <label>
          Year
          <Select name="year" defaultValue={filters.year} className="wc-select">
            <option value="">All years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Select>
        </label>
        <Button type="submit" className="wc-btn wc-btn-secondary wc-btn-row">
          Filter
        </Button>
      </form>

      {rows.length === 0 ? (
        <EmptyState className="wc-dash-empty-panel">No reports found.</EmptyState>
      ) : (
        <div className="wc-dash-table-wrap">
          <Table className="wc-dash-table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Type</TableHeaderCell>
                <TableHeaderCell>Period</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Generated</TableHeaderCell>
                <TableHeaderCell>Submitted</TableHeaderCell>
                <TableHeaderCell>Submitted by</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/reports/${row.id}`}
                      className="wc-dash-row-link"
                    >
                      {row.type_name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {row.period_start} – {row.period_end}
                    <span className="ml-1 text-xs text-ink-muted">
                      ({row.period_kind})
                    </span>
                  </TableCell>
                  <TableCell className="capitalize">{row.status}</TableCell>
                  <TableCell>{formatDate(row.generated_at)}</TableCell>
                  <TableCell>{formatDate(row.submitted_at)}</TableCell>
                  <TableCell>{row.submitted_by_name ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date(value));
}
