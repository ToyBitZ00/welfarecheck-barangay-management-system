"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function saveSettings(formData: FormData) {
  const supabase = await createClient();
  const t = (k: string) => String(formData.get(k) ?? "").trim();

  const { error } = await supabase.from("barangay_settings").upsert({
    id: 1,
    barangay: t("barangay"),
    municipality: t("municipality"),
    province: t("province"),
    punong_barangay: t("punong_barangay"),
  });

  if (error) redirect("/dashboard/settings?error=" + encodeURIComponent(error.message));
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/settings?saved=1");
}