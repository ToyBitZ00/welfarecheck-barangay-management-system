import Link from "next/link";
import {
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import type { PendingCertificateRow } from "./types";

function displayDate(value: string) {
  return new Date(value).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
}

export default function PendingCertificatesList({
  rows,
}: {
  rows: PendingCertificateRow[];
}) {
  return (
    <section className="wc-dash-section">
      <div className="wc-dash-section-head">
        <h2 className="wc-dash-section-title">Pending certificate requests</h2>
        <Link
          href="/dashboard/certificates?status=pending"
          className="wc-dash-view-all"
        >
          View all
        </Link>
      </div>
      {rows.length === 0 ? (
        <EmptyState className="wc-dash-empty-panel">
          No pending certificate requests.
        </EmptyState>
      ) : (
        <div className="wc-dash-table-wrap">
          <Table className="wc-dash-table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Resident</TableHeaderCell>
                <TableHeaderCell>Type</TableHeaderCell>
                <TableHeaderCell>Date</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Link
                      href="/dashboard/certificates?status=pending"
                      className="wc-dash-row-link"
                    >
                      {row.resident_name}
                    </Link>
                  </TableCell>
                  <TableCell>{row.type_name}</TableCell>
                  <TableCell>{displayDate(row.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
