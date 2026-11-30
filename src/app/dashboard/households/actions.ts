"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";

export async function addHousehold(formData: FormData) {
  const supabase = await createClient();
  const text = (k: string) => String(formData.get(k) ?? "").trim() || null;

  const { error } = await supabase.from("households").insert({
    household_no: text("household_no"),
    address: text("address"),
    purok: text("purok"),
  });

  if (error)
    redirect(
      "/dashboard/households?error=" + encodeURIComponent(error.message)
    );
  revalidatePath("/dashboard/households");
  redirect("/dashboard/households");
}

export async function deleteHousehold(formData: FormData) {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") return;
  const supabase = await createClient();
  await supabase
    .from("households")
    .delete()
    .eq("id", String(formData.get("id")));
  revalidatePath("/dashboard/households");
}
