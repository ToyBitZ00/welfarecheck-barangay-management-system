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
  const input = "rounded-control border p-control text-sm";

  return (
    <div>
      <PageHeader
        title="Programs"
        titleClassName="text-2xl font-semibold"
        actions={
          canWrite ? (
            <Link
              href="/dashboard/programs/new"
              className="rounded-control bg-action px-3 py-2 text-sm text-white"
            >
              New program
            </Link>
          ) : undefined
        }
      />

      <form method="get" className="my-4 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">
          Search
          <Input
            name="q"
            defaultValue={query}
            placeholder="Title"
            className={input}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Status
          <Select name="status" defaultValue={status} className={input}>
            <option value="">All</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </Select>
        </label>
        <label className="grid gap-1 text-sm">
          Type
          <Select name="type_id" defaultValue={typeId} className={input}>
            <option value="">All</option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </Select>
        </label>
        <button
          type="submit"
          className="rounded-control border px-3 py-2 text-sm"
        >
          Filter
        </button>
      </form>

      {!programs.length ? (
        <EmptyState className="text-sm text-gray-600">
          No programs match these filters.
        </EmptyState>
      ) : (
        <Table>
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
                    className="underline"
                  >
                    {program.title}
                  </Link>
                </TableCell>
                <TableCell>
                  {program.program_type?.name ?? "—"}
                </TableCell>
                <TableCell>
                  <ProgramStatusBadge status={program.status} />
                </TableCell>
                <TableCell className="capitalize">{program.source}</TableCell>
                <TableCell>{program.member_count ?? 0}</TableCell>
                <TableCell className="text-sm text-gray-600">
                  {program.starts_on || "—"}
                  {program.ends_on ? ` → ${program.ends_on}` : ""}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
