"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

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
  });

  if (error) redirect("/dashboard/residents/new?error=" + encodeURIComponent(error.message));
  revalidatePath("/dashboard/residents");
  redirect("/dashboard/residents");
}