"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import type {
  ResidentSearchResult,
  TransferActionState,
} from "@/components/transfers/types";

function requireWriter(role: Awaited<ReturnType<typeof getCurrentRole>>) {
  if (!role || !["admin", "secretary"].includes(role)) {
    throw new Error("Not authorized");
  }
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

async function getActor(supabase: Awaited<ReturnType<typeof createClient>>) {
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

async function getBarangayDefaults(
  supabase: Awaited<ReturnType<typeof createClient>>
) {
  const { data } = await supabase
    .from("barangay_settings")
    .select("barangay, municipality, province")
    .eq("id", 1)
    .maybeSingle();
  return {
    barangay: data?.barangay?.trim() || "Buga",
    municipality: data?.municipality?.trim() || "",
    province: data?.province?.trim() || "",
  };
}

export async function searchTransferResidents(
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
      "id, first_name, middle_name, last_name, birthdate, sex, civil_status, purok"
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
    sex: resident.sex,
    civil_status: resident.civil_status,
    purok: resident.purok,
  }));
}

export async function createTransferOut(
  _previousState: TransferActionState,
  formData: FormData
): Promise<TransferActionState> {
  const role = await getCurrentRole();
  try {
    requireWriter(role);
  } catch {
    return { error: "You are not authorized to create transfers." };
  }

  const residentId = text(formData, "resident_id");
  const toBarangay = text(formData, "to_barangay");
  if (!residentId) {
    return { fields: { resident_id: "Select an active resident." } };
  }
  if (!toBarangay) {
    return { error: "Destination barangay is required." };
  }

  const supabase = await createClient();
  const [{ data: resident }, defaults, actor] = await Promise.all([
    supabase
      .from("residents")
      .select(
        "id, first_name, middle_name, last_name, birthdate, sex, civil_status, purok, status, archived_at"
      )
      .eq("id", residentId)
      .maybeSingle(),
    getBarangayDefaults(supabase),
    getActor(supabase),
  ]);

  if (!resident || resident.archived_at || resident.status !== "active") {
    return { error: "Choose an active, non-archived resident." };
  }

  const fromBarangay =
    text(formData, "from_barangay") || defaults.barangay;
  const fromMunicipality =
    text(formData, "from_municipality") || defaults.municipality;
  const fromProvince = text(formData, "from_province") || defaults.province;

  const { data, error } = await supabase
    .from("resident_transfers")
    .insert({
      direction: "out",
      status: "pending",
      resident_id: resident.id,
      first_name: resident.first_name,
      middle_name: resident.middle_name,
      last_name: resident.last_name,
      birthdate: resident.birthdate,
      sex: resident.sex,
      civil_status: resident.civil_status,
      purok: resident.purok,
      from_barangay: fromBarangay,
      from_municipality: fromMunicipality,
      from_province: fromProvince,
      to_barangay: toBarangay,
      to_municipality: text(formData, "to_municipality"),
      to_province: text(formData, "to_province"),
      notes: text(formData, "notes") || null,
      created_by: actor.id,
      created_by_name: actor.name,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message || "Unable to create transfer out." };
  }

  revalidatePath("/dashboard/transfers");
  revalidatePath(`/dashboard/residents/${resident.id}`);
  redirect(`/dashboard/transfers/${data.id}`);
}

export async function createTransferIn(
  _previousState: TransferActionState,
  formData: FormData
): Promise<TransferActionState> {
  const role = await getCurrentRole();
  try {
    requireWriter(role);
  } catch {
    return { error: "You are not authorized to create transfers." };
  }

  const firstName = text(formData, "first_name");
  const lastName = text(formData, "last_name");
  const birthdate = text(formData, "birthdate");
  const fromBarangay = text(formData, "from_barangay");
  if (!firstName || !lastName || !birthdate) {
    return { error: "First name, last name, and birthdate are required." };
  }
  if (!fromBarangay) {
    return { error: "Origin barangay is required." };
  }

  const supabase = await createClient();
  const [defaults, actor] = await Promise.all([
    getBarangayDefaults(supabase),
    getActor(supabase),
  ]);

  const toBarangay = text(formData, "to_barangay") || defaults.barangay;
  const toMunicipality =
    text(formData, "to_municipality") || defaults.municipality;
  const toProvince = text(formData, "to_province") || defaults.province;

  const { data, error } = await supabase
    .from("resident_transfers")
    .insert({
      direction: "in",
      status: "pending",
      resident_id: null,
      first_name: firstName,
      middle_name: text(formData, "middle_name") || null,
      last_name: lastName,
      birthdate,
      sex: text(formData, "sex") || null,
      civil_status: text(formData, "civil_status") || null,
      purok: text(formData, "purok") || null,
      from_barangay: fromBarangay,
      from_municipality: text(formData, "from_municipality"),
      from_province: text(formData, "from_province"),
      to_barangay: toBarangay,
      to_municipality: toMunicipality,
      to_province: toProvince,
      notes: text(formData, "notes") || null,
      created_by: actor.id,
      created_by_name: actor.name,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message || "Unable to create transfer in." };
  }

  revalidatePath("/dashboard/transfers");
  redirect(`/dashboard/transfers/${data.id}`);
}

export async function endorseTransfer(
  id: string,
  previousState: TransferActionState,
  formData: FormData
): Promise<TransferActionState> {
  void previousState;
  void formData;
  const role = await getCurrentRole();
  try {
    requireWriter(role);
  } catch {
    return { error: "You are not authorized to endorse transfers." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("endorse_transfer", { p_id: id });
  if (error) return { error: error.message || "Unable to endorse this transfer." };

  revalidatePath("/dashboard/transfers");
  revalidatePath(`/dashboard/transfers/${id}`);
  revalidatePath("/dashboard/residents");
  return {};
}

export async function acceptTransfer(
  id: string,
  _previousState: TransferActionState,
  formData: FormData
): Promise<TransferActionState> {
  const role = await getCurrentRole();
  try {
    requireWriter(role);
  } catch {
    return { error: "You are not authorized to accept transfers." };
  }

  const saveAnyway = formData.get("save_anyway") === "true";
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_transfer", {
    p_id: id,
    p_save_anyway: saveAnyway,
  });

  if (error) return { error: error.message || "Unable to accept this transfer." };

  const result = data as
    | { ok?: boolean; resident_id?: string; duplicate?: { id: string; name: string } }
    | null;

  if (result?.duplicate) {
    return { duplicate: result.duplicate };
  }

  revalidatePath("/dashboard/transfers");
  revalidatePath(`/dashboard/transfers/${id}`);
  revalidatePath("/dashboard/residents");
  if (result?.resident_id) {
    revalidatePath(`/dashboard/residents/${result.resident_id}`);
  }
  return {};
}

export async function cancelTransfer(
  id: string,
  previousState: TransferActionState,
  formData: FormData
): Promise<TransferActionState> {
  void previousState;
  void formData;
  const role = await getCurrentRole();
  try {
    requireWriter(role);
  } catch {
    return { error: "You are not authorized to cancel transfers." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_transfer", { p_id: id });
  if (error) return { error: error.message || "Unable to cancel this transfer." };

  revalidatePath("/dashboard/transfers");
  revalidatePath(`/dashboard/transfers/${id}`);
  revalidatePath("/dashboard/residents");
  return {};
}
