"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";

async function requireSettingsRole() {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") {
    throw new Error("Only admins and secretaries can edit officials and signatories.");
  }
}

export async function saveOfficial(formData: FormData) {
  await requireSettingsRole();
  const id = String(formData.get("id") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim();
  const isActive = formData.get("is_active") === "on";
  if (!id) throw new Error("An official is required.");
  if (fullName.length > 200) throw new Error("Official name is too long.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("barangay_officials")
    .update({ full_name: fullName || null, is_active: isActive })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/settings/officials");
  revalidatePath("/dashboard/certificates");
}

export async function saveSignatories(formData: FormData) {
  await requireSettingsRole();
  const typeId = String(formData.get("type_id") ?? "");
  const positionCodes = formData
    .getAll("position_code")
    .map(String)
    .filter(Boolean);
  if (!typeId) throw new Error("A certificate type is required.");
  if (new Set(positionCodes).size !== positionCodes.length) {
    throw new Error("A signatory position can only be selected once.");
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("replace_certificate_signatories", {
    p_type_id: typeId,
    p_position_codes: positionCodes,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/settings/officials");
  revalidatePath("/dashboard/certificates");
}
