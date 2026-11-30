"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";

const STATUSES = ["pending", "approved", "released", "rejected"];

export async function requestCertificate(formData: FormData) {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary", "clerk"].includes(role)) {
    redirect(
      "/dashboard/certificates?error=" + encodeURIComponent("Not allowed")
    );
  }
  const supabase = await createClient();
  const { error } = await supabase.from("certificates").insert({
    resident_id: String(formData.get("resident_id")),
    type: String(formData.get("type")),
    purpose: String(formData.get("purpose") ?? "").trim() || null,
  });
  if (error)
    redirect(
      "/dashboard/certificates?error=" + encodeURIComponent(error.message)
    );
  revalidatePath("/dashboard/certificates");
  redirect("/dashboard/certificates");
}

export async function setStatus(formData: FormData) {
  const status = String(formData.get("status"));
  if (!STATUSES.includes(status)) return;
  const role = await getCurrentRole();
  if (!role) return;
  if (role === "captain" && status !== "approved") return;
  if (!["admin", "secretary", "captain"].includes(role)) return;
  const supabase = await createClient();
  await supabase
    .from("certificates")
    .update({
      status,
      issued_at: status === "released" ? new Date().toISOString() : null,
    })
    .eq("id", String(formData.get("id")));
  revalidatePath("/dashboard/certificates");
}

export async function deleteCertificate(formData: FormData) {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") return;
  const supabase = await createClient();
  await supabase
    .from("certificates")
    .delete()
    .eq("id", String(formData.get("id")));
  revalidatePath("/dashboard/certificates");
}
