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

export default function RecentBlotterList({
  rows,
}: {
  rows: RecentBlotterRow[];
}) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Recent blotter entries</h2>
        <Link href="/dashboard/blotter" className="text-sm underline">
          View all
        </Link>
      </div>
      {rows.length === 0 ? (
        <EmptyState className="text-sm text-gray-600">
          No blotter entries yet.
        </EmptyState>
      ) : (
        <Table className="w-full text-left text-sm">
          <TableHead>
            <TableRow className="border-b">
              <TableHeaderCell className="p-2">Entry no.</TableHeaderCell>
              <TableHeaderCell className="p-2">Type</TableHeaderCell>
              <TableHeaderCell className="p-2">Status</TableHeaderCell>
              <TableHeaderCell className="p-2">Incident date</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} className="border-b">
                <TableCell className="p-2">
                  <Link
                    href={`/dashboard/blotter/${row.id}`}
                    className="underline"
                  >
                    {row.entry_no}
                  </Link>
                </TableCell>
                <TableCell className="p-2 capitalize">
                  {labelType(row.entry_type)}
                </TableCell>
                <TableCell className="p-2 capitalize">
                  {labelStatus(row.status)}
                </TableCell>
                <TableCell className="p-2">
                  {displayDate(row.incident_at)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
