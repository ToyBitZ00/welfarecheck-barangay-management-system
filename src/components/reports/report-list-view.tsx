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
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <PageHeader title="Reports" titleClassName="text-2xl font-semibold" />
        {canCreate && (
          <Link
            href="/dashboard/reports/new"
            className="rounded-control bg-action px-4 py-2 text-sm text-white"
          >
            New report
          </Link>
        )}
      </div>

      <form className="mb-4 flex flex-wrap gap-3 text-sm">
        <label className="grid gap-1">
          Type
          <Select
            name="type"
            defaultValue={filters.type}
            className="rounded-control border p-control"
          >
            <option value="">All types</option>
            {reportTypes.map((type) => (
              <option key={type.id} value={type.code}>
                {type.name}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1">
          Status
          <Select
            name="status"
            defaultValue={filters.status}
            className="rounded-control border p-control"
          >
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="submitted">Submitted</option>
          </Select>
        </label>
        <label className="grid gap-1">
          Year
          <Select
            name="year"
            defaultValue={filters.year}
            className="rounded-control border p-control"
          >
            <option value="">All years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Select>
        </label>
        <div className="flex items-end">
          <Button className="rounded-control border px-3 py-2">Filter</Button>
        </div>
      </form>

      {rows.length === 0 ? (
        <EmptyState className="text-gray-500">No reports found.</EmptyState>
      ) : (
        <Table className="w-full border-collapse text-sm">
          <TableHead>
            <TableRow className="border-b text-left">
              <TableHeaderCell className="py-2 pr-3 font-medium">
                Type
              </TableHeaderCell>
              <TableHeaderCell className="py-2 pr-3 font-medium">
                Period
              </TableHeaderCell>
              <TableHeaderCell className="py-2 pr-3 font-medium">
                Status
              </TableHeaderCell>
              <TableHeaderCell className="py-2 pr-3 font-medium">
                Generated
              </TableHeaderCell>
              <TableHeaderCell className="py-2 pr-3 font-medium">
                Submitted
              </TableHeaderCell>
              <TableHeaderCell className="py-2 font-medium">
                Submitted by
              </TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} className="border-b">
                <TableCell className="py-2 pr-3">
                  <Link
                    href={`/dashboard/reports/${row.id}`}
                    className="underline"
                  >
                    {row.type_name}
                  </Link>
                </TableCell>
                <TableCell className="py-2 pr-3">
                  {row.period_start} – {row.period_end}
                  <span className="ml-1 text-xs text-gray-500">
                    ({row.period_kind})
                  </span>
                </TableCell>
                <TableCell className="py-2 pr-3 capitalize">
                  {row.status}
                </TableCell>
                <TableCell className="py-2 pr-3">
                  {formatDate(row.generated_at)}
                </TableCell>
                <TableCell className="py-2 pr-3">
                  {formatDate(row.submitted_at)}
                </TableCell>
                <TableCell className="py-2">
                  {row.submitted_by_name ?? "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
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
