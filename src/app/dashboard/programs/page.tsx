import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import ProgramListView from "@/components/programs/program-list-view";
import type {
  ProgramRow,
  ProgramStatus,
  ProgramTypeRow,
} from "@/components/programs/types";

const statuses = ["draft", "active", "closed"] as const;

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; type_id?: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || role === "resident") redirect("/dashboard");

  const { q, status, type_id } = await searchParams;
  const query = (q ?? "").trim();
  const validStatus = statuses.includes(status as (typeof statuses)[number])
    ? (status as ProgramStatus)
    : "";
  const typeId = (type_id ?? "").trim();

  const supabase = await createClient();
  const [{ data: typesData }, { data: programsData }] = await Promise.all([
    supabase
      .from("program_types")
      .select("id, code, name, allows_payouts, is_active, sort_order")
      .order("sort_order"),
    (async () => {
      let programsQuery = supabase
        .from("programs")
        .select(
          "id, type_id, title, description, status, source, source_detail, starts_on, ends_on, notes, archived_at, created_at, created_by_name, updated_at, updated_by_name, program_types(id, code, name, allows_payouts, is_active, sort_order), program_members(count), program_distributions(count)"
        )
        .is("archived_at", null)
        .order("created_at", { ascending: false });

      if (validStatus) programsQuery = programsQuery.eq("status", validStatus);
      if (typeId) programsQuery = programsQuery.eq("type_id", typeId);
      if (query) {
        const term = query.replace(/[,()%]/g, "").trim();
        if (term) programsQuery = programsQuery.ilike("title", `%${term}%`);
      }
      return programsQuery;
    })(),
  ]);

  const types = (typesData ?? []) as ProgramTypeRow[];
  const programs = (programsData ?? []).map((row): ProgramRow => {
    const type = Array.isArray(row.program_types)
      ? row.program_types[0]
      : row.program_types;
    const memberCount = Array.isArray(row.program_members)
      ? Number(row.program_members[0]?.count ?? 0)
      : 0;
    const distributionCount = Array.isArray(row.program_distributions)
      ? Number(row.program_distributions[0]?.count ?? 0)
      : 0;
    return {
      id: row.id,
      type_id: row.type_id,
      title: row.title,
      description: row.description,
      status: row.status as ProgramStatus,
      source: row.source,
      source_detail: row.source_detail,
      starts_on: row.starts_on,
      ends_on: row.ends_on,
      notes: row.notes,
      archived_at: row.archived_at,
      created_at: row.created_at,
      created_by_name: row.created_by_name,
      updated_at: row.updated_at,
      updated_by_name: row.updated_by_name,
      program_type: (type as ProgramTypeRow | null) ?? null,
      member_count: memberCount,
      distribution_count: distributionCount,
    };
  });

  return (
    <ProgramListView
      programs={programs}
      role={role}
      query={query}
      status={validStatus}
      typeId={typeId}
      types={types}
      canWrite={["admin", "secretary"].includes(role)}
    />
  );
}
