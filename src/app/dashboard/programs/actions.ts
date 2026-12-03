"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole, type UserRole } from "@/lib/auth/roles";
import type {
  ProgramActionState,
  ProgramSource,
  ProgramStatus,
  ResidentSearchResult,
} from "@/components/programs/types";

const PROGRAM_WRITE_ROLES: UserRole[] = ["admin", "secretary"];
const MEMBER_WRITE_ROLES: UserRole[] = ["admin", "secretary", "clerk"];
const PAYOUT_WRITE_ROLES: UserRole[] = ["admin", "secretary"];
const SOURCES: ProgramSource[] = [
  "barangay",
  "municipal",
  "provincial",
  "other",
];
const STATUSES: ProgramStatus[] = ["draft", "active", "closed"];

function requireRole(role: UserRole | null, allowed: UserRole[]) {
  if (!role || !allowed.includes(role)) {
    throw new Error("Not authorized");
  }
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function optionalDate(value: string) {
  return value || null;
}

async function actor(supabase: Awaited<ReturnType<typeof createClient>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authorized");
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();
  return { id: user.id, name: profile?.full_name?.trim() || "Unknown" };
}

function revalidateProgram(programId: string, distributionId?: string) {
  revalidatePath("/dashboard/programs");
  revalidatePath(`/dashboard/programs/${programId}`);
  revalidatePath(`/dashboard/programs/${programId}/edit`);
  revalidatePath(`/dashboard/programs/${programId}/members/print`);
  if (distributionId) {
    revalidatePath(
      `/dashboard/programs/${programId}/distributions/${distributionId}`
    );
    revalidatePath(
      `/dashboard/programs/${programId}/distributions/${distributionId}/print`
    );
  }
}

export async function searchProgramResidents(
  query: string
): Promise<ResidentSearchResult[]> {
  const role = await getCurrentRole();
  if (!role || !MEMBER_WRITE_ROLES.includes(role)) return [];
  const term = query.replace(/[,()%]/g, "").trim();
  if (term.length < 2) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("residents")
    .select(
      "id, first_name, middle_name, last_name, birthdate, is_pwd, purok"
    )
    .eq("status", "active")
    .is("archived_at", null)
    .or(
      `first_name.ilike.%${term}%,middle_name.ilike.%${term}%,last_name.ilike.%${term}%`
    )
    .order("last_name")
    .limit(10);

  return (data ?? []).map((resident) => ({
    id: resident.id,
    first_name: resident.first_name,
    middle_name: resident.middle_name,
    last_name: resident.last_name,
    full_name: [resident.first_name, resident.middle_name, resident.last_name]
      .filter(Boolean)
      .join(" "),
    birthdate: resident.birthdate,
    is_pwd: !!resident.is_pwd,
    purok: resident.purok,
  }));
}

export async function createProgram(
  _previousState: ProgramActionState,
  formData: FormData
): Promise<ProgramActionState> {
  const role = await getCurrentRole();
  try {
    requireRole(role, PROGRAM_WRITE_ROLES);
  } catch {
    return { error: "You are not authorized to create programs." };
  }

  const typeId = text(formData, "type_id");
  const title = text(formData, "title");
  const source = text(formData, "source") as ProgramSource;
  const status = (text(formData, "status") || "draft") as ProgramStatus;

  if (!typeId) return { fields: { type_id: "Select a program type." } };
  if (!title) return { fields: { title: "Title is required." } };
  if (!SOURCES.includes(source)) {
    return { error: "Select a valid funding source." };
  }
  if (!STATUSES.includes(status) || status === "closed") {
    return { error: "New programs must start as draft or active." };
  }

  const startsOn = optionalDate(text(formData, "starts_on"));
  const endsOn = optionalDate(text(formData, "ends_on"));
  if (startsOn && endsOn && endsOn < startsOn) {
    return { error: "End date cannot be before start date." };
  }

  const supabase = await createClient();
  const { data: programType } = await supabase
    .from("program_types")
    .select("id, is_active")
    .eq("id", typeId)
    .maybeSingle();
  if (!programType?.is_active) {
    return { error: "Select an active program type." };
  }

  const who = await actor(supabase);
  const { data, error } = await supabase
    .from("programs")
    .insert({
      type_id: typeId,
      title,
      description: text(formData, "description") || null,
      status,
      source,
      source_detail: text(formData, "source_detail") || null,
      starts_on: startsOn,
      ends_on: endsOn,
      notes: text(formData, "notes") || null,
      created_by: who.id,
      created_by_name: who.name,
      updated_by: who.id,
      updated_by_name: who.name,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message || "Unable to create program." };
  }

  revalidateProgram(data.id);
  redirect(`/dashboard/programs/${data.id}`);
}

export async function updateProgram(
  programId: string,
  _previousState: ProgramActionState,
  formData: FormData
): Promise<ProgramActionState> {
  const role = await getCurrentRole();
  try {
    requireRole(role, PROGRAM_WRITE_ROLES);
  } catch {
    return { error: "You are not authorized to edit programs." };
  }

  const typeId = text(formData, "type_id");
  const title = text(formData, "title");
  const source = text(formData, "source") as ProgramSource;
  const status = text(formData, "status") as ProgramStatus;

  if (!typeId) return { fields: { type_id: "Select a program type." } };
  if (!title) return { fields: { title: "Title is required." } };
  if (!SOURCES.includes(source)) {
    return { error: "Select a valid funding source." };
  }
  if (!STATUSES.includes(status)) {
    return { error: "Select a valid status." };
  }

  const startsOn = optionalDate(text(formData, "starts_on"));
  const endsOn = optionalDate(text(formData, "ends_on"));
  if (startsOn && endsOn && endsOn < startsOn) {
    return { error: "End date cannot be before start date." };
  }

  const supabase = await createClient();
  const who = await actor(supabase);
  const { error } = await supabase
    .from("programs")
    .update({
      type_id: typeId,
      title,
      description: text(formData, "description") || null,
      status,
      source,
      source_detail: text(formData, "source_detail") || null,
      starts_on: startsOn,
      ends_on: endsOn,
      notes: text(formData, "notes") || null,
      updated_by: who.id,
      updated_by_name: who.name,
    })
    .eq("id", programId);

  if (error) return { error: error.message };

  revalidateProgram(programId);
  redirect(`/dashboard/programs/${programId}`);
}

export async function setProgramStatus(
  programId: string,
  status: ProgramStatus
) {
  const role = await getCurrentRole();
  requireRole(role, PROGRAM_WRITE_ROLES);
  if (!STATUSES.includes(status)) throw new Error("Invalid status.");

  const supabase = await createClient();
  const who = await actor(supabase);
  const { error } = await supabase
    .from("programs")
    .update({
      status,
      updated_by: who.id,
      updated_by_name: who.name,
    })
    .eq("id", programId);

  if (error) throw new Error(error.message);
  revalidateProgram(programId);
}

export async function deleteProgram(programId: string) {
  const role = await getCurrentRole();
  requireRole(role, ["admin"]);

  const supabase = await createClient();
  const { error } = await supabase.from("programs").delete().eq("id", programId);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/programs");
  redirect("/dashboard/programs");
}

export async function enrollMember(
  programId: string,
  _previousState: ProgramActionState,
  formData: FormData
): Promise<ProgramActionState> {
  const role = await getCurrentRole();
  try {
    requireRole(role, MEMBER_WRITE_ROLES);
  } catch {
    return { error: "You are not authorized to enroll members." };
  }

  const residentId = text(formData, "resident_id");
  if (!residentId) {
    return { fields: { resident_id: "Select an active resident." } };
  }

  const supabase = await createClient();
  const { data: program } = await supabase
    .from("programs")
    .select("id, status, archived_at, program_types(code)")
    .eq("id", programId)
    .maybeSingle();

  if (!program || program.archived_at) {
    return { error: "Program not found." };
  }
  if (program.status === "closed") {
    return { error: "Closed programs cannot accept new members." };
  }

  const who = await actor(supabase);
  const { error } = await supabase.from("program_members").insert({
    program_id: programId,
    resident_id: residentId,
    referral_note: text(formData, "referral_note") || null,
    notes: text(formData, "notes") || null,
    created_by: who.id,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "This resident is already enrolled." };
    }
    return { error: error.message };
  }

  revalidateProgram(programId);
  return {};
}

export async function removeMember(programId: string, memberId: string) {
  const role = await getCurrentRole();
  requireRole(role, MEMBER_WRITE_ROLES);

  const supabase = await createClient();
  const { error } = await supabase
    .from("program_members")
    .delete()
    .eq("id", memberId)
    .eq("program_id", programId);

  if (error) throw new Error(error.message);
  revalidateProgram(programId);
}

export async function createDistribution(
  programId: string,
  _previousState: ProgramActionState,
  formData: FormData
): Promise<ProgramActionState> {
  const role = await getCurrentRole();
  try {
    requireRole(role, PAYOUT_WRITE_ROLES);
  } catch {
    return { error: "You are not authorized to create distributions." };
  }

  const title = text(formData, "title");
  const distributionDate = text(formData, "distribution_date");
  const source = text(formData, "source") as ProgramSource;
  if (!title) return { fields: { title: "Title is required." } };
  if (!distributionDate) {
    return { fields: { distribution_date: "Distribution date is required." } };
  }
  if (!SOURCES.includes(source)) {
    return { error: "Select a valid funding source." };
  }

  const amountRaw = text(formData, "amount_per_person");
  let amountPerPerson: number | null = null;
  if (amountRaw) {
    amountPerPerson = Number(amountRaw);
    if (!Number.isFinite(amountPerPerson) || amountPerPerson < 0) {
      return { error: "Amount per person must be zero or greater." };
    }
  }

  const supabase = await createClient();
  const { data: program } = await supabase
    .from("programs")
    .select("id, status, archived_at, program_types(allows_payouts)")
    .eq("id", programId)
    .maybeSingle();

  if (!program || program.archived_at) {
    return { error: "Program not found." };
  }
  if (program.status === "closed") {
    return { error: "Closed programs cannot get new distributions." };
  }

  const type = Array.isArray(program.program_types)
    ? program.program_types[0]
    : program.program_types;
  if (!type?.allows_payouts) {
    return { error: "This program type does not allow payouts." };
  }

  const who = await actor(supabase);
  const { data, error } = await supabase
    .from("program_distributions")
    .insert({
      program_id: programId,
      title,
      distribution_date: distributionDate,
      source,
      source_detail: text(formData, "source_detail") || null,
      amount_per_person: amountPerPerson,
      notes: text(formData, "notes") || null,
      status: "draft",
      created_by: who.id,
      created_by_name: who.name,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message || "Unable to create distribution." };
  }

  revalidateProgram(programId, data.id);
  redirect(`/dashboard/programs/${programId}/distributions/${data.id}`);
}

export async function addPayout(
  programId: string,
  distributionId: string,
  _previousState: ProgramActionState,
  formData: FormData
): Promise<ProgramActionState> {
  const role = await getCurrentRole();
  try {
    requireRole(role, PAYOUT_WRITE_ROLES);
  } catch {
    return { error: "You are not authorized to manage payouts." };
  }

  const residentId = text(formData, "resident_id");
  const amountRaw = text(formData, "amount");
  if (!residentId) {
    return { fields: { resident_id: "Select an enrolled member." } };
  }
  const amount = Number(amountRaw);
  if (!Number.isFinite(amount) || amount < 0) {
    return { fields: { amount: "Amount must be zero or greater." } };
  }

  const received = formData.get("received") === "on";
  const supabase = await createClient();
  const { error } = await supabase.from("program_payouts").insert({
    distribution_id: distributionId,
    resident_id: residentId,
    amount,
    received,
    paid_at: received ? new Date().toISOString() : null,
    notes: text(formData, "notes") || null,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "This member already has a payout on this distribution." };
    }
    return { error: error.message };
  }

  revalidateProgram(programId, distributionId);
  return {};
}

export async function updatePayout(
  programId: string,
  distributionId: string,
  _previousState: ProgramActionState,
  formData: FormData
): Promise<ProgramActionState> {
  const role = await getCurrentRole();
  try {
    requireRole(role, PAYOUT_WRITE_ROLES);
  } catch {
    return { error: "You are not authorized to manage payouts." };
  }

  const payoutId = text(formData, "payout_id");
  const amountRaw = text(formData, "amount");
  if (!payoutId) return { error: "Missing payout." };
  const amount = Number(amountRaw);
  if (!Number.isFinite(amount) || amount < 0) {
    return { fields: { amount: "Amount must be zero or greater." } };
  }

  const received = formData.get("received") === "on";
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("program_payouts")
    .select("id, paid_at, received")
    .eq("id", payoutId)
    .eq("distribution_id", distributionId)
    .maybeSingle();
  if (!existing) return { error: "Payout not found." };

  const { error } = await supabase
    .from("program_payouts")
    .update({
      amount,
      received,
      paid_at: received
        ? existing.paid_at || new Date().toISOString()
        : null,
      notes: text(formData, "notes") || null,
    })
    .eq("id", payoutId)
    .eq("distribution_id", distributionId);

  if (error) return { error: error.message };

  revalidateProgram(programId, distributionId);
  return {};
}

export async function removePayout(
  programId: string,
  distributionId: string,
  payoutId: string
) {
  const role = await getCurrentRole();
  requireRole(role, PAYOUT_WRITE_ROLES);

  const supabase = await createClient();
  const { error } = await supabase
    .from("program_payouts")
    .delete()
    .eq("id", payoutId)
    .eq("distribution_id", distributionId);

  if (error) throw new Error(error.message);
  revalidateProgram(programId, distributionId);
}

export async function finalizeDistribution(
  programId: string,
  distributionId: string
) {
  const role = await getCurrentRole();
  requireRole(role, PAYOUT_WRITE_ROLES);

  const supabase = await createClient();
  const { error } = await supabase.rpc("finalize_distribution", {
    p_id: distributionId,
  });
  if (error) throw new Error(error.message);

  revalidateProgram(programId, distributionId);
}

export async function deleteDistribution(
  programId: string,
  distributionId: string
) {
  const role = await getCurrentRole();
  requireRole(role, ["admin"]);

  const supabase = await createClient();
  const { error } = await supabase
    .from("program_distributions")
    .delete()
    .eq("id", distributionId)
    .eq("program_id", programId);

  if (error) throw new Error(error.message);

  revalidateProgram(programId);
  redirect(`/dashboard/programs/${programId}`);
}
