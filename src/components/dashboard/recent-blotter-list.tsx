import Link from "next/link";
import {
  Badge,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import type { RecentBlotterRow } from "./types";

function displayDate(value: string) {
  return new Date(value).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
}

function labelType(value: string) {
  return value === "formal_complaint" ? "Formal complaint" : "Record only";
}

function labelStatus(value: string) {
  return value.replaceAll("_", " ");
}

function statusBadgeClass(status: string) {
  const normalized = status.toLowerCase();
  if (normalized.includes("open") || normalized.includes("ongoing")) {
    return "wc-status-badge wc-status-badge-open";
  }
  return "wc-status-badge wc-status-badge-closed";
}

export default function RecentBlotterList({
  rows,
}: {
  rows: RecentBlotterRow[];
}) {
  return (
    <section className="wc-dash-section">
      <div className="wc-dash-section-head">
        <h2 className="wc-dash-section-title">Recent blotter entries</h2>
        <Link href="/dashboard/blotter" className="wc-dash-view-all">
          View all
        </Link>
      </div>
      {rows.length === 0 ? (
        <EmptyState className="wc-dash-empty-panel">
          No blotter entries yet.
        </EmptyState>
      ) : (
        <div className="wc-dash-table-wrap">
          <Table className="wc-dash-table">
            <TableHead className="wc-dash-table-head">
              <TableRow>
                <TableHeaderCell>Entry No.</TableHeaderCell>
                <TableHeaderCell>Type</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Incident Date</TableHeaderCell>
                <TableHeaderCell>Actions</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-semibold">{row.entry_no}</TableCell>
                  <TableCell className="capitalize">
                    {labelType(row.entry_type)}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusBadgeClass(row.status)}>
                      {labelStatus(row.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{displayDate(row.incident_at)}</TableCell>
                  <TableCell>
                    <Link
                      href={`/dashboard/blotter/${row.id}`}
                      className="wc-dash-view-btn"
                    >
                      View
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
