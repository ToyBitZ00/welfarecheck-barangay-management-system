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
  const input = "rounded-control border p-control text-sm";

  return (
    <div>
      <PageHeader
        title="Transfers"
        titleClassName="text-2xl font-semibold"
        actions={
          canWrite ? (
            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard/transfers/new/out"
                className="rounded-control bg-action px-3 py-2 text-sm text-white"
              >
                New transfer out
              </Link>
              <Link
                href="/dashboard/transfers/new/in"
                className="rounded-control border px-3 py-2 text-sm"
              >
                New transfer in
              </Link>
            </div>
          ) : undefined
        }
      />

      <form method="get" className="my-4 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">
          Search
          <Input
            name="q"
            defaultValue={query}
            placeholder="Name or barangay"
            className={input}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Direction
          <Select name="direction" defaultValue={direction} className={input}>
            <option value="">All</option>
            <option value="out">Out</option>
            <option value="in">In</option>
          </Select>
        </label>
        <label className="grid gap-1 text-sm">
          Status
          <Select name="status" defaultValue={status} className={input}>
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="endorsed">Endorsed</option>
            <option value="accepted">Accepted</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </label>
        <button
          type="submit"
          className="rounded-control border px-3 py-2 text-sm"
        >
          Filter
        </button>
      </form>

      {!transfers.length ? (
        <EmptyState className="text-sm text-gray-600">
          No transfers match these filters.
        </EmptyState>
      ) : (
        <Table>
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
                    className="underline"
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
                <TableCell className="text-sm">
                  {transfer.from_barangay} → {transfer.to_barangay}
                </TableCell>
                <TableCell className="text-sm">
                  {formatDate(transfer.created_at)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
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
