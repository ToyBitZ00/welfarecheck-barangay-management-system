"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";

export async function addResident(formData: FormData) {
  const supabase = await createClient();
  const text = (k: string) => String(formData.get(k) ?? "").trim() || null;

  const { error } = await supabase.from("residents").insert({
    first_name: text("first_name"),
    middle_name: text("middle_name"),
    last_name: text("last_name"),
    birthdate: text("birthdate"),
    sex: text("sex"),
    civil_status: text("civil_status"),
    contact_no: text("contact_no"),
    household_id: text("household_id"),
  });

  if (error)
    redirect(
      "/dashboard/residents/new?error=" + encodeURIComponent(error.message)
    );
  revalidatePath("/dashboard/residents");
  redirect("/dashboard/residents");
}

export async function updateResident(id: string, formData: FormData) {
  const supabase = await createClient();
  const text = (k: string) => String(formData.get(k) ?? "").trim() || null;

  const { error } = await supabase
    .from("residents")
    .update({
      first_name: text("first_name"),
      middle_name: text("middle_name"),
      last_name: text("last_name"),
      birthdate: text("birthdate"),
      sex: text("sex"),
      civil_status: text("civil_status"),
      contact_no: text("contact_no"),
      household_id: text("household_id"),
    })
    .eq("id", id);

  if (error)
    redirect(
      `/dashboard/residents/${id}/edit?error=` +
        encodeURIComponent(error.message)
    );
  revalidatePath("/dashboard/residents");
  redirect("/dashboard/residents");
}

export async function deleteResident(formData: FormData) {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") return;
  const supabase = await createClient();
  await supabase
    .from("residents")
    .delete()
    .eq("id", String(formData.get("id")));
  revalidatePath("/dashboard/residents");
}
