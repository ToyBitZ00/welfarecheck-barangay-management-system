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
  return (
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader title="Appointments" titleClassName="wc-page-title" />
          <p className="wc-page-subtitle">
            Requested visits and document appointments.
          </p>
        </div>
      </div>

      <form method="get" className="wc-filter-bar">
        <label>
          Search
          <Input
            name="q"
            defaultValue={query}
            placeholder="Requester or document"
            className="wc-field"
          />
        </label>
        <label>
          Status
          <Select name="status" defaultValue={status} className="wc-select">
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no_show">No-show</option>
          </Select>
        </label>
        <label>
          From
          <Input
            name="from"
            type="date"
            defaultValue={dateFrom}
            className="wc-field"
          />
        </label>
        <label>
          To
          <Input
            name="to"
            type="date"
            defaultValue={dateTo}
            className="wc-field"
          />
        </label>
        <button type="submit" className="wc-btn wc-btn-secondary wc-btn-row">
          Filter
        </button>
      </form>

      {!appointments.length ? (
        <EmptyState className="wc-dash-empty-panel">
          No appointments match these filters.
        </EmptyState>
      ) : (
        <div className="wc-dash-table-wrap">
          <Table className="wc-dash-table">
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
                      className="wc-dash-row-link"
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
        </div>
      )}
    </div>
  );
}
