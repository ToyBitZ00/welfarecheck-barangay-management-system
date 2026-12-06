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
import { ProgramStatusBadge } from "./program-badges";
import type { ProgramListProps } from "./types";

export default function ProgramListView({
  programs,
  query,
  status,
  typeId,
  types,
  canWrite,
}: ProgramListProps) {
  return (
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader title="Programs" titleClassName="wc-page-title" />
          <p className="wc-page-subtitle">
            Ayuda and barangay program enrollments.
          </p>
        </div>
        {canWrite ? (
          <div className="wc-page-actions">
            <Link
              href="/dashboard/programs/new"
              className="wc-btn wc-btn-ink wc-btn-row"
            >
              + New program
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
            placeholder="Title"
            className="wc-field"
          />
        </label>
        <label>
          Status
          <Select name="status" defaultValue={status} className="wc-select">
            <option value="">All</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </Select>
        </label>
        <label>
          Type
          <Select name="type_id" defaultValue={typeId} className="wc-select">
            <option value="">All</option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </Select>
        </label>
        <button type="submit" className="wc-btn wc-btn-secondary wc-btn-row">
          Filter
        </button>
      </form>

      {!programs.length ? (
        <EmptyState className="wc-dash-empty-panel">
          No programs match these filters.
        </EmptyState>
      ) : (
        <div className="wc-dash-table-wrap">
          <Table className="wc-dash-table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Title</TableHeaderCell>
                <TableHeaderCell>Type</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Source</TableHeaderCell>
                <TableHeaderCell>Members</TableHeaderCell>
                <TableHeaderCell>Dates</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {programs.map((program) => (
                <TableRow key={program.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/programs/${program.id}`}
                      className="wc-dash-row-link"
                    >
                      {program.title}
                    </Link>
                  </TableCell>
                  <TableCell>{program.program_type?.name ?? "—"}</TableCell>
                  <TableCell>
                    <ProgramStatusBadge status={program.status} />
                  </TableCell>
                  <TableCell className="capitalize">{program.source}</TableCell>
                  <TableCell>{program.member_count ?? 0}</TableCell>
                  <TableCell className="text-ink-muted">
                    {program.starts_on || "—"}
                    {program.ends_on ? ` → ${program.ends_on}` : ""}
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
