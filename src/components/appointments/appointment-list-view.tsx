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
import { AppointmentStatusBadge } from "./appointment-badges";
import type { AppointmentListProps } from "./types";

function documentLabel(row: {
  document_type_name: string | null;
  document_label: string | null;
}) {
  return row.document_type_name || row.document_label || "—";
}

function timeLabel(value: string | null) {
  if (value === "morning") return "Morning";
  if (value === "afternoon") return "Afternoon";
  return "—";
}

export default function AppointmentListView({
  appointments,
  query,
  status,
  dateFrom,
  dateTo,
}: AppointmentListProps) {
  const input = "rounded-control border p-control text-sm";

  return (
    <div>
      <PageHeader
        title="Appointments"
        titleClassName="text-2xl font-semibold"
      />

      <form method="get" className="my-4 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">
          Search
          <Input
            name="q"
            defaultValue={query}
            placeholder="Requester or document"
            className={input}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Status
          <Select name="status" defaultValue={status} className={input}>
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no_show">No-show</option>
          </Select>
        </label>
        <label className="grid gap-1 text-sm">
          From
          <Input
            name="from"
            type="date"
            defaultValue={dateFrom}
            className={input}
          />
        </label>
        <label className="grid gap-1 text-sm">
          To
          <Input
            name="to"
            type="date"
            defaultValue={dateTo}
            className={input}
          />
        </label>
        <button
          type="submit"
          className="rounded-control border px-3 py-2 text-sm"
        >
          Filter
        </button>
      </form>

      {!appointments.length ? (
        <EmptyState className="text-sm text-gray-600">
          No appointments match these filters.
        </EmptyState>
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Requester</TableHeaderCell>
              <TableHeaderCell>Document</TableHeaderCell>
              <TableHeaderCell>Preferred</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Scheduled</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {appointments.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <Link
                    href={`/dashboard/appointments/${row.id}`}
                    className="underline"
                  >
                    {row.requester_name}
                  </Link>
                </TableCell>
                <TableCell>{documentLabel(row)}</TableCell>
                <TableCell>
                  {row.preferred_date} · {timeLabel(row.preferred_time)}
                </TableCell>
                <TableCell>
                  <AppointmentStatusBadge status={row.status} />
                </TableCell>
                <TableCell>
                  {row.scheduled_at
                    ? new Intl.DateTimeFormat("en-PH", {
                        timeZone: "Asia/Manila",
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(row.scheduled_at))
                    : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
