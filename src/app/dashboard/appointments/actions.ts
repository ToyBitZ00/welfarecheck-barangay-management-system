"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import type {
  AppointmentActionState,
  AppointmentResidentSearchResult,
} from "@/components/appointments/types";

const MANAGE_ROLES = ["admin", "secretary", "clerk"] as const;

function requireManager(role: Awaited<ReturnType<typeof getCurrentRole>>) {
  if (!role || !MANAGE_ROLES.includes(role as (typeof MANAGE_ROLES)[number])) {
    throw new Error("Not authorized");
  }
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function safeStatusError(message: string | undefined) {
  const raw = (message ?? "").toLowerCase();
  if (raw.includes("not authorized")) {
    return "You are not authorized to manage appointments.";
  }
  if (raw.includes("scheduled")) {
    return "Set a scheduled date and time to confirm.";
  }
  if (raw.includes("pending")) {
    return "Only pending appointments can be confirmed.";
  }
  if (raw.includes("confirmed")) {
    return "Only confirmed appointments can use this action.";
  }
  if (raw.includes("closed") || raw.includes("cannot change")) {
    return "This appointment is already closed.";
  }
  if (raw.includes("resident")) {
    return "Selected resident was not found.";
  }
  if (raw.includes("not found")) {
    return "Appointment not found.";
  }
  return "Could not update appointment status.";
}

async function runStatusChange(
  formData: FormData,
  status: "confirmed" | "completed" | "cancelled" | "no_show"
): Promise<AppointmentActionState> {
  const role = await getCurrentRole();
  try {
    requireManager(role);
  } catch {
    return { error: "You are not authorized to manage appointments." };
  }

  const id = text(formData, "appointment_id");
  if (!id) return { error: "Appointment not found." };

  const scheduledAtRaw = text(formData, "scheduled_at");
  const residentId = text(formData, "resident_id");
  const staffNotes = text(formData, "staff_notes");

  if (status === "confirmed" && !scheduledAtRaw) {
    return { fields: { scheduled_at: "Scheduled date and time is required." } };
  }

  let scheduledAt: string | null = null;
  if (status === "confirmed") {
    const parsed = new Date(scheduledAtRaw);
    if (Number.isNaN(parsed.getTime())) {
      return { fields: { scheduled_at: "Enter a valid date and time." } };
    }
    scheduledAt = parsed.toISOString();
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_appointment_status", {
    p_id: id,
    p_status: status,
    p_scheduled_at: scheduledAt,
    p_resident_id: residentId || null,
    p_staff_notes: formData.has("staff_notes") ? staffNotes : null,
  });

  if (error) {
    return { error: safeStatusError(error.message) };
  }

  revalidatePath("/dashboard/appointments");
  revalidatePath(`/dashboard/appointments/${id}`);
  return { success: true };
}

export async function confirmAppointment(
  _previousState: AppointmentActionState,
  formData: FormData
): Promise<AppointmentActionState> {
  return runStatusChange(formData, "confirmed");
}

export async function completeAppointment(
  _previousState: AppointmentActionState,
  formData: FormData
): Promise<AppointmentActionState> {
  return runStatusChange(formData, "completed");
}

export async function cancelAppointment(
  _previousState: AppointmentActionState,
  formData: FormData
): Promise<AppointmentActionState> {
  return runStatusChange(formData, "cancelled");
}

export async function markAppointmentNoShow(
  _previousState: AppointmentActionState,
  formData: FormData
): Promise<AppointmentActionState> {
  return runStatusChange(formData, "no_show");
}

export async function linkAppointmentResident(
  _previousState: AppointmentActionState,
  formData: FormData
): Promise<AppointmentActionState> {
  const role = await getCurrentRole();
  try {
    requireManager(role);
  } catch {
    return { error: "You are not authorized to manage appointments." };
  }

  const id = text(formData, "appointment_id");
  const residentId = text(formData, "resident_id");
  if (!id) return { error: "Appointment not found." };
  if (!residentId) {
    return { fields: { resident_id: "Select a resident to link." } };
  }

  const supabase = await createClient();
  const { data: row, error: fetchError } = await supabase
    .from("appointments")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !row) {
    return { error: "Appointment not found." };
  }
  if (["completed", "cancelled", "no_show"].includes(row.status)) {
    return { error: "Closed appointments cannot be updated." };
  }

  const { error: updateError } = await supabase
    .from("appointments")
    .update({ resident_id: residentId })
    .eq("id", id);

  if (updateError) {
    return { error: "Could not link resident." };
  }

  revalidatePath("/dashboard/appointments");
  revalidatePath(`/dashboard/appointments/${id}`);
  return { success: true };
}

export async function searchAppointmentResidents(
  query: string
): Promise<AppointmentResidentSearchResult[]> {
  const role = await getCurrentRole();
  if (!role || !MANAGE_ROLES.includes(role as (typeof MANAGE_ROLES)[number])) {
    return [];
  }

  const term = query.replace(/[,()%]/g, "").trim();
  if (term.length < 2) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("residents")
    .select("id, first_name, middle_name, last_name, birthdate, purok")
    .eq("status", "active")
    .is("archived_at", null)
    .or(
      `first_name.ilike.%${term}%,middle_name.ilike.%${term}%,last_name.ilike.%${term}%`
    )
    .order("last_name")
    .limit(10);

  return (data ?? []).map((resident) => ({
    id: resident.id,
    full_name: [resident.first_name, resident.middle_name, resident.last_name]
      .filter(Boolean)
      .join(" "),
    birthdate: resident.birthdate,
    purok: resident.purok,
  }));
}
