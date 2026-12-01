"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";

export async function saveHeader(id: string, formData: FormData) {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") {
    redirect(`/dashboard/certificates/${id}/print?error=Not+allowed`);
  }
  const supabase = await createClient();
  const t = (k: string) => String(formData.get(k) ?? "").trim();
  const path = `/dashboard/certificates/${id}/print`;

  const { error } = await supabase.from("barangay_settings").upsert({
    id: 1,
    barangay: t("barangay"),
    municipality: t("municipality"),
    province: t("province"),
    punong_barangay: t("punong_barangay"),
  });

  if (error) redirect(`${path}?error=` + encodeURIComponent(error.message));
  revalidatePath(path);
  redirect(path);
}

export async function recordPrint(id: string) {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary", "clerk", "captain"].includes(role)) {
    throw new Error("You are not authorized to print certificates.");
  }

  const supabase = await createClient();
  const { data: certificate, error: certificateError } = await supabase
    .from("certificates")
    .select("status, snapshot")
    .eq("id", id)
    .maybeSingle();
  if (certificateError) throw new Error(certificateError.message);
  if (
    !certificate ||
    !["issued", "released"].includes(certificate.status) ||
    !certificate.snapshot
  ) {
    throw new Error("Only issued certificates can be printed.");
  }

  const { error } = await supabase.rpc("increment_certificate_print_count", {
    p_certificate_id: id,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/certificates");
  revalidatePath(`/dashboard/certificates/${id}/print`);
}
