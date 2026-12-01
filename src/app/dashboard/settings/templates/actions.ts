"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import { findUnknownPlaceholders } from "@/lib/certificates/templates";

function requireSettingsRole(role: Awaited<ReturnType<typeof getCurrentRole>>) {
  if (role !== "admin" && role !== "secretary") {
    throw new Error("Only admins and secretaries can edit certificate templates.");
  }
}

export async function saveCertificateType(formData: FormData) {
  requireSettingsRole(await getCurrentRole());

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const templateBody = String(formData.get("template_body") ?? "").trim();
  const feeRaw = String(formData.get("fee") ?? "").trim();
  const fee = Number(feeRaw);
  const isActive = formData.get("is_active") === "on";

  if (!id) throw new Error("A certificate type is required.");
  if (!title) throw new Error("Enter a certificate title.");
  if (!templateBody || templateBody.length > 10000) {
    throw new Error("Template wording must be between 1 and 10,000 characters.");
  }
  const unknown = findUnknownPlaceholders(templateBody);
  if (unknown.length) {
    throw new Error(`Remove unknown placeholders: ${unknown.join(", ")}`);
  }
  if (!Number.isFinite(fee) || fee < 0) {
    throw new Error("Enter a valid non-negative certificate fee.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("certificate_types")
    .update({ title, template_body: templateBody, fee, is_active: isActive })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/settings/templates");
  revalidatePath("/dashboard/certificates/new");
  revalidatePath("/dashboard/certificates");
}
