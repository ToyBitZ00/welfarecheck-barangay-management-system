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
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Pending certificate requests</h2>
        <Link
          href="/dashboard/certificates?status=pending"
          className="text-sm underline"
        >
          View all
        </Link>
      </div>
      {rows.length === 0 ? (
        <EmptyState className="text-sm text-gray-600">
          No pending certificate requests.
        </EmptyState>
      ) : (
        <Table className="w-full text-left text-sm">
          <TableHead>
            <TableRow className="border-b">
              <TableHeaderCell className="p-2">Resident</TableHeaderCell>
              <TableHeaderCell className="p-2">Type</TableHeaderCell>
              <TableHeaderCell className="p-2">Date</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} className="border-b">
                <TableCell className="p-2">
                  <Link
                    href={`/dashboard/certificates?status=pending`}
                    className="underline"
                  >
                    {row.resident_name}
                  </Link>
                </TableCell>
                <TableCell className="p-2">{row.type_name}</TableCell>
                <TableCell className="p-2">
                  {displayDate(row.created_at)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
