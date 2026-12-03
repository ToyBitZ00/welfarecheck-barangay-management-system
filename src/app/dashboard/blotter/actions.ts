"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import type {
  BlotterActionState,
  BlotterPartyRole,
  BlotterType,
  ResidentSearchResult,
} from "@/components/blotter/types";

type PartyInput = {
  resident_id?: string;
  role: BlotterPartyRole;
  full_name: string;
  address?: string;
  contact_number?: string;
};

function requireWriter(role: Awaited<ReturnType<typeof getCurrentRole>>) {
  if (!role || !["admin", "secretary"].includes(role)) {
    throw new Error("Not authorized");
  }
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function partyInput(formData: FormData): PartyInput[] {
  const raw = text(formData, "parties");
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as PartyInput[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function incidentIso(value: string) {
  if (!value) return "";
  const normalized = value.replace(" ", "T");
  if (!normalized.includes("T")) return "";
  return new Date(`${normalized}+08:00`).toISOString();
}

function validateParties(
  entryType: BlotterType,
  parties: PartyInput[]
): Record<string, string> | null {
  const fields: Record<string, string> = {};
  const complainants = parties.filter((party) => party.role === "complainant");
  if (complainants.length === 0) {
    fields.parties = "Add at least one complainant.";
  }
  if (
    entryType === "formal_complaint" &&
    !parties.some((party) => party.role === "respondent")
  ) {
    fields.respondent = "A respondent is required for formal complaints.";
  }
  for (const party of parties) {
    if (!party.full_name.trim()) {
      fields.parties = "Every party must have a name.";
      break;
    }
    if (party.contact_number && !/^09[0-9]{9}$/.test(party.contact_number)) {
      fields.parties = "Party contact numbers must use 09XXXXXXXXX.";
      break;
    }
  }
  return Object.keys(fields).length ? fields : null;
}

async function getRecordedBy(
  supabase: Awaited<ReturnType<typeof createClient>>
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { id: null, name: null };
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();
  return { id: user.id, name: profile?.full_name ?? null };
}

export async function searchBlotterResidents(
  query: string
): Promise<ResidentSearchResult[]> {
  const role = await getCurrentRole();
  if (!role || ["clerk", "resident"].includes(role)) return [];
  const term = query.replace(/[,()%]/g, "").trim();
  if (term.length < 2) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("residents")
    .select(
      "id, first_name, middle_name, last_name, contact_no, households(address)"
    )
    .is("archived_at", null)
    .or(
      `first_name.ilike.%${term}%,middle_name.ilike.%${term}%,last_name.ilike.%${term}%,contact_no.ilike.%${term}%`
    )
    .order("last_name")
    .limit(10);

  return (data ?? []).map((resident) => ({
    id: resident.id,
    full_name: [resident.first_name, resident.middle_name, resident.last_name]
      .filter(Boolean)
      .join(" "),
    address: resident.households?.[0]?.address ?? null,
    contact_number: resident.contact_no ?? null,
  }));
}

export async function createBlotterEntry(
  _previousState: BlotterActionState,
  formData: FormData
): Promise<BlotterActionState> {
  const role = await getCurrentRole();
  try {
    requireWriter(role);
  } catch {
    return { error: "You are not authorized to create blotter entries." };
  }

  const entryType = text(formData, "entry_type") as BlotterType;
  const incidentAt = incidentIso(text(formData, "incident_at"));
  const location = text(formData, "incident_location");
  const narrative = text(formData, "narrative");
  const category = text(formData, "category");
  const parties = partyInput(formData);

  if (!["formal_complaint", "record_only"].includes(entryType)) {
    return { fields: { entry_type: "Select a valid entry type." } };
  }
  const fields: Record<string, string> = {};
  if (!incidentAt) fields.incident_at = "Incident date and time are required.";
  if (!location) fields.incident_location = "Location is required.";
  if (!narrative) fields.narrative = "Narrative is required.";
  if (!category) fields.category = "Category is required.";
  const partyErrors = validateParties(entryType, parties);
  if (partyErrors) Object.assign(fields, partyErrors);
  if (Object.keys(fields).length) return { fields };

  const supabase = await createClient();
  const { data: categoryRow } = await supabase
    .from("blotter_categories")
    .select("code")
    .eq("code", category)
    .eq("is_active", true)
    .maybeSingle();
  if (!categoryRow) {
    return { fields: { category: "Select a valid active category." } };
  }

  const recordedBy = await getRecordedBy(supabase);
  const { data: entry, error } = await supabase
    .from("blotter_entries")
    .insert({
      entry_type: entryType,
      status: entryType === "record_only" ? "closed" : "open",
      category,
      incident_at: incidentAt,
      incident_location: location,
      narrative,
      recorded_by: recordedBy.id,
      recorded_by_name: recordedBy.name,
    })
    .select("id")
    .single();

  if (error || !entry) {
    return { error: "Unable to save this blotter entry." };
  }

  const partyRows = parties.map((party) => ({
    entry_id: entry.id,
    role: party.role,
    resident_id: party.resident_id || null,
    full_name: party.full_name.trim(),
    address: party.address?.trim() || null,
    contact_number: party.contact_number?.trim() || null,
  }));
  if (partyRows.length) {
    const { error: partyError } = await supabase
      .from("blotter_parties")
      .insert(partyRows);
    if (partyError) {
      await supabase.from("blotter_entries").delete().eq("id", entry.id);
      return { error: "Unable to save the parties for this blotter entry." };
    }
  }

  revalidatePath("/dashboard/blotter");
  redirect(`/dashboard/blotter/${entry.id}`);
}

export async function updateBlotterEntry(
  id: string,
  _previousState: BlotterActionState,
  formData: FormData
): Promise<BlotterActionState> {
  const role = await getCurrentRole();
  try {
    requireWriter(role);
  } catch {
    return { error: "You are not authorized to edit blotter entries." };
  }

  const entryType = text(formData, "entry_type") as BlotterType;
  const incidentAt = incidentIso(text(formData, "incident_at"));
  const location = text(formData, "incident_location");
  const narrative = text(formData, "narrative");
  const category = text(formData, "category");
  const parties = partyInput(formData);
  const fields: Record<string, string> = {};
  if (!incidentAt) fields.incident_at = "Incident date and time are required.";
  if (!location) fields.incident_location = "Location is required.";
  if (!narrative) fields.narrative = "Narrative is required.";
  if (!category) fields.category = "Category is required.";
  const partyErrors = validateParties(entryType, parties);
  if (partyErrors) Object.assign(fields, partyErrors);
  if (Object.keys(fields).length) return { fields };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("blotter_entries")
    .select("category")
    .eq("id", id)
    .maybeSingle();
  const { data: categoryRow } = await supabase
    .from("blotter_categories")
    .select("code, is_active")
    .eq("code", category)
    .maybeSingle();
  const categoryAllowed =
    !!categoryRow &&
    (categoryRow.is_active || categoryRow.code === existing?.category);
  if (!categoryAllowed) {
    return { fields: { category: "Select a valid category." } };
  }

  const { error } = await supabase
    .from("blotter_entries")
    .update({
      category,
      incident_at: incidentAt,
      incident_location: location,
      narrative,
    })
    .eq("id", id);
  if (error) return { error: "Unable to save the blotter entry." };

  const { error: deleteError } = await supabase
    .from("blotter_parties")
    .delete()
    .eq("entry_id", id);
  if (deleteError) return { error: "Unable to update the party list." };

  if (parties.length) {
    const { error: partyError } = await supabase.from("blotter_parties").insert(
      parties.map((party) => ({
        entry_id: id,
        role: party.role,
        resident_id: party.resident_id || null,
        full_name: party.full_name.trim(),
        address: party.address?.trim() || null,
        contact_number: party.contact_number?.trim() || null,
      }))
    );
    if (partyError) return { error: "Unable to update the party list." };
  }

  revalidatePath("/dashboard/blotter");
  revalidatePath(`/dashboard/blotter/${id}`);
  redirect(`/dashboard/blotter/${id}`);
}

export async function addBlotterUpdate(
  id: string,
  _previousState: BlotterActionState,
  formData: FormData
): Promise<BlotterActionState> {
  const role = await getCurrentRole();
  try {
    requireWriter(role);
  } catch {
    return { error: "You are not authorized to add updates." };
  }
  const note = text(formData, "note");
  const statusValue = text(formData, "new_status");
  if (!note) return { fields: { note: "Update note is required." } };

  const supabase = await createClient();
  const { error } = await supabase.rpc("add_blotter_update", {
    p_entry_id: id,
    p_note: note,
    p_new_status: statusValue || null,
  });
  if (error) return { error: "Unable to add this update." };

  revalidatePath(`/dashboard/blotter/${id}`);
  revalidatePath("/dashboard/blotter");
  return {};
}

export async function archiveBlotterEntry(formData: FormData) {
  const role = await getCurrentRole();
  requireWriter(role);
  const supabase = await createClient();
  const { error } = await supabase
    .from("blotter_entries")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", String(formData.get("id") ?? ""));
  if (error) throw new Error("Unable to archive this entry.");
  revalidatePath("/dashboard/blotter");
}

export async function restoreBlotterEntry(formData: FormData) {
  const role = await getCurrentRole();
  requireWriter(role);
  const supabase = await createClient();
  const { error } = await supabase
    .from("blotter_entries")
    .update({ archived_at: null })
    .eq("id", String(formData.get("id") ?? ""));
  if (error) throw new Error("Unable to restore this entry.");
  revalidatePath("/dashboard/blotter");
}

export async function deleteBlotterEntry(formData: FormData) {
  const role = await getCurrentRole();
  if (role !== "admin") throw new Error("Only an admin can hard delete.");
  const supabase = await createClient();
  const { error } = await supabase
    .from("blotter_entries")
    .delete()
    .eq("id", String(formData.get("id") ?? ""));
  if (error) throw new Error("Unable to delete this entry.");
  revalidatePath("/dashboard/blotter");
  redirect("/dashboard/blotter");
}
