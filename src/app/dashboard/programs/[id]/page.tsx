import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import ProgramDetailView from "@/components/programs/program-detail-view";
import type {
  ProgramDistributionRow,
  ProgramMemberRow,
  ProgramRow,
  ProgramStatus,
  ProgramTypeRow,
} from "@/components/programs/types";
import {
  createDistribution,
  deleteProgram,
  enrollMember,
  removeMember,
  searchProgramResidents,
  setProgramStatus,
} from "../actions";

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || role === "resident") redirect("/dashboard");

  const { id } = await params;
  const supabase = await createClient();

  const { data: program, error } = await supabase
    .from("programs")
    .select(
      "id, type_id, title, description, status, source, source_detail, starts_on, ends_on, notes, archived_at, created_at, created_by_name, updated_at, updated_by_name, program_types(id, code, name, allows_payouts, is_active, sort_order)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <p className="text-sm text-red-600">Unable to load this program.</p>
    );
  }
  if (!program) notFound();

  const programType = (
    Array.isArray(program.program_types)
      ? program.program_types[0]
      : program.program_types
  ) as ProgramTypeRow | null;
  if (!programType) notFound();

  const [{ data: membersData }, { data: distributionsData }] = await Promise.all(
    [
      supabase
        .from("program_members")
        .select(
          "id, program_id, resident_id, enrolled_at, referral_note, notes, residents(id, first_name, middle_name, last_name, birthdate, is_pwd, purok, status)"
        )
        .eq("program_id", id)
        .order("enrolled_at", { ascending: false }),
      supabase
        .from("program_distributions")
        .select(
          "id, program_id, title, distribution_date, source, source_detail, amount_per_person, status, notes, created_at, created_by_name, finalized_at, finalized_by_name"
        )
        .eq("program_id", id)
        .order("distribution_date", { ascending: false }),
    ]
  );

  const members = (membersData ?? []).map((row): ProgramMemberRow => {
    const resident = Array.isArray(row.residents)
      ? row.residents[0]
      : row.residents;
    return {
      id: row.id,
      program_id: row.program_id,
      resident_id: row.resident_id,
      enrolled_at: row.enrolled_at,
      referral_note: row.referral_note,
      notes: row.notes,
      resident: resident
        ? {
            id: resident.id,
            first_name: resident.first_name,
            middle_name: resident.middle_name,
            last_name: resident.last_name,
            birthdate: resident.birthdate,
            is_pwd: !!resident.is_pwd,
            purok: resident.purok,
            status: resident.status,
          }
        : null,
    };
  });

  const distributions = (distributionsData ?? []).map(
    (row): ProgramDistributionRow => ({
      ...row,
      amount_per_person:
        row.amount_per_person == null ? null : Number(row.amount_per_person),
      status: row.status as ProgramDistributionRow["status"],
      source: row.source as ProgramDistributionRow["source"],
    })
  );

  const programRow: ProgramRow = {
    id: program.id,
    type_id: program.type_id,
    title: program.title,
    description: program.description,
    status: program.status as ProgramStatus,
    source: program.source as ProgramRow["source"],
    source_detail: program.source_detail,
    starts_on: program.starts_on,
    ends_on: program.ends_on,
    notes: program.notes,
    archived_at: program.archived_at,
    created_at: program.created_at,
    created_by_name: program.created_by_name,
    updated_at: program.updated_at,
    updated_by_name: program.updated_by_name,
    program_type: programType,
  };

  const canManageProgram = ["admin", "secretary"].includes(role);
  const canManageMembers = ["admin", "secretary", "clerk"].includes(role);
  const canManagePayouts = ["admin", "secretary"].includes(role);

  return (
    <ProgramDetailView
      program={programRow}
      programType={programType}
      members={members}
      distributions={distributions}
      role={role}
      canManageProgram={canManageProgram}
      canManageMembers={canManageMembers}
      canManagePayouts={canManagePayouts}
      enrollAction={enrollMember.bind(null, id)}
      removeMemberAction={removeMember.bind(null, id)}
      searchResidents={searchProgramResidents}
      createDistributionAction={createDistribution.bind(null, id)}
      closeProgramAction={
        canManageProgram ? setProgramStatus.bind(null, id, "closed") : null
      }
      activateProgramAction={
        canManageProgram ? setProgramStatus.bind(null, id, "active") : null
      }
      deleteProgramAction={
        role === "admin" ? deleteProgram.bind(null, id) : null
      }
    />
  );
}
