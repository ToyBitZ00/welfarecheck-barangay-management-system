import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import DistributionDetailView from "@/components/programs/distribution-detail-view";
import type {
  ProgramDistributionRow,
  ProgramMemberRow,
  ProgramPayoutRow,
  ProgramRow,
  ProgramStatus,
  ProgramTypeRow,
} from "@/components/programs/types";
import {
  addPayout,
  deleteDistribution,
  finalizeDistribution,
  removePayout,
  updatePayout,
} from "../../../actions";

export default async function DistributionDetailPage({
  params,
}: {
  params: Promise<{ id: string; distributionId: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || role === "resident") redirect("/dashboard");

  const { id, distributionId } = await params;
  const supabase = await createClient();

  const [
    { data: program },
    { data: distribution },
    { data: membersData },
    { data: payoutsData },
  ] = await Promise.all([
    supabase
      .from("programs")
      .select(
        "id, type_id, title, description, status, source, source_detail, starts_on, ends_on, notes, archived_at, created_at, created_by_name, updated_at, updated_by_name, program_types(id, code, name, allows_payouts, is_active, sort_order)"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("program_distributions")
      .select(
        "id, program_id, title, distribution_date, source, source_detail, amount_per_person, status, notes, created_at, created_by_name, finalized_at, finalized_by_name"
      )
      .eq("id", distributionId)
      .eq("program_id", id)
      .maybeSingle(),
    supabase
      .from("program_members")
      .select(
        "id, program_id, resident_id, enrolled_at, referral_note, notes, residents(id, first_name, middle_name, last_name, birthdate, is_pwd, purok, status)"
      )
      .eq("program_id", id)
      .order("enrolled_at", { ascending: true }),
    supabase
      .from("program_payouts")
      .select(
        "id, distribution_id, resident_id, amount, paid_at, received, notes, residents(id, first_name, middle_name, last_name, birthdate, purok)"
      )
      .eq("distribution_id", distributionId)
      .order("paid_at", { ascending: true }),
  ]);
  if (!program) notFound();

  const programType = (
    Array.isArray(program.program_types)
      ? program.program_types[0]
      : program.program_types
  ) as ProgramTypeRow | null;
  if (!programType?.allows_payouts) notFound();
  if (!distribution) notFound();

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

  const payouts = (payoutsData ?? []).map((row): ProgramPayoutRow => {
    const resident = Array.isArray(row.residents)
      ? row.residents[0]
      : row.residents;
    return {
      id: row.id,
      distribution_id: row.distribution_id,
      resident_id: row.resident_id,
      amount: Number(row.amount),
      paid_at: row.paid_at,
      received: !!row.received,
      notes: row.notes,
      resident: resident
        ? {
            id: resident.id,
            first_name: resident.first_name,
            middle_name: resident.middle_name,
            last_name: resident.last_name,
            birthdate: resident.birthdate,
            purok: resident.purok,
          }
        : null,
    };
  });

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
  };

  const distributionRow: ProgramDistributionRow = {
    ...distribution,
    amount_per_person:
      distribution.amount_per_person == null
        ? null
        : Number(distribution.amount_per_person),
    status: distribution.status as ProgramDistributionRow["status"],
    source: distribution.source as ProgramDistributionRow["source"],
  };

  const canManagePayouts = ["admin", "secretary"].includes(role);

  return (
    <DistributionDetailView
      program={programRow}
      programType={programType}
      distribution={distributionRow}
      payouts={payouts}
      members={members}
      role={role}
      canManagePayouts={canManagePayouts}
      addPayoutAction={addPayout.bind(null, id, distributionId)}
      updatePayoutAction={updatePayout.bind(null, id, distributionId)}
      removePayoutAction={removePayout.bind(null, id, distributionId)}
      finalizeAction={
        canManagePayouts
          ? finalizeDistribution.bind(null, id, distributionId)
          : null
      }
      deleteDistributionAction={
        role === "admin"
          ? deleteDistribution.bind(null, id, distributionId)
          : null
      }
    />
  );
}
