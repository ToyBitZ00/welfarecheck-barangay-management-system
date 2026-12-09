import Link from "next/link";
import {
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
import { TransferDirectionBadge, TransferStatusBadge } from "./transfer-badges";
import type { TransferListProps } from "./types";

function personName(row: {
  first_name: string;
  middle_name: string | null;
  last_name: string;
}) {
  return [row.first_name, row.middle_name, row.last_name]
    .filter(Boolean)
    .join(" ");
}

export default function TransferListView({
  transfers,
  role,
  query,
  direction,
  status,
}: TransferListProps) {
  const canWrite = !!role && ["admin", "secretary"].includes(role);

  return (
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader title="Transfers" titleClassName="wc-page-title" />
          <p className="wc-page-subtitle">
            Resident transfers in and out of the barangay.
          </p>
        </div>
        {canWrite ? (
          <div className="wc-page-actions">
            <Link
              href="/dashboard/transfers/new/out"
              className="wc-btn wc-btn-ink wc-btn-row"
            >
              + New transfer out
            </Link>
            <Link
              href="/dashboard/transfers/new/in"
              className="wc-btn wc-btn-secondary wc-btn-row"
            >
              New transfer in
            </Link>
          </div>
        ) : null}
      </div>

      <form method="get" className="wc-filter-bar">
        <label>
          Search
          <Input
            name="q"
            defaultValue={query}
            placeholder="Name or barangay"
            className="wc-field"
          />
        </label>
        <label>
          Direction
          <Select name="direction" defaultValue={direction} className="wc-select">
            <option value="">All</option>
            <option value="out">Out</option>
            <option value="in">In</option>
          </Select>
        </label>
        <label>
          Status
          <Select name="status" defaultValue={status} className="wc-select">
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="endorsed">Endorsed</option>
            <option value="accepted">Accepted</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </label>
        <button type="submit" className="wc-btn wc-btn-secondary wc-btn-row">
          Filter
        </button>
      </form>

      {!transfers.length ? (
        <EmptyState className="wc-dash-empty-panel">
          No transfers match these filters.
        </EmptyState>
      ) : (
        <div className="wc-dash-table-wrap">
          <Table className="wc-dash-table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Person</TableHeaderCell>
                <TableHeaderCell>Direction</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>From / To</TableHeaderCell>
                <TableHeaderCell>Created</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transfers.map((transfer) => (
                <TableRow key={transfer.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/transfers/${transfer.id}`}
                      className="wc-dash-row-link"
                    >
                      {personName(transfer)}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <TransferDirectionBadge direction={transfer.direction} />
                  </TableCell>
                  <TableCell>
                    <TransferStatusBadge status={transfer.status} />
                  </TableCell>
                  <TableCell>
                    {transfer.from_barangay} → {transfer.to_barangay}
                  </TableCell>
                  <TableCell>{formatDate(transfer.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date(value));
}
