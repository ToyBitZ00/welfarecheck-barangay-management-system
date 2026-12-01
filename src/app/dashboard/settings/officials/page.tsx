import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import OfficialsEditor from "@/components/settings/officials-settings-view";
import { saveOfficial, saveSignatories } from "./actions";

export default async function OfficialsSettingsPage() {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") {
    redirect("/dashboard/certificates");
  }

  const supabase = await createClient();
  const [
    { data: officials, error: officialsError },
    { data: certificateTypes, error: typesError },
    { data: assignedSignatories, error: signatoriesError },
  ] = await Promise.all([
    supabase
      .from("barangay_officials")
      .select("id, position_code, position_title, full_name, is_active, sort_order")
      .order("sort_order"),
    supabase
      .from("certificate_types")
      .select("id, code, name")
      .order("name"),
    supabase
      .from("certificate_type_signatories")
      .select("type_id, position_code, sort_order")
      .order("sort_order"),
  ]);
  const error =
    officialsError?.message ??
    typesError?.message ??
    signatoriesError?.message;

  return (
    <OfficialsEditor
      officials={officials ?? []}
      certificateTypes={certificateTypes ?? []}
      assignedSignatories={assignedSignatories ?? []}
      saveOfficial={saveOfficial}
      saveSignatories={saveSignatories}
      error={error}
    />
  );
}
