import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import OfficialsEditor from "./officials-editor";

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
  if (officialsError) throw new Error(officialsError.message);
  if (typesError) throw new Error(typesError.message);
  if (signatoriesError) throw new Error(signatoriesError.message);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-2 text-2xl font-semibold">Officials and signatories</h1>
      <p className="mb-5 text-sm text-gray-600">
        Update official names and status, then configure each certificate&apos;s
        ordered signatory positions.
      </p>
      <OfficialsEditor
        officials={officials ?? []}
        certificateTypes={certificateTypes ?? []}
        assignedSignatories={assignedSignatories ?? []}
      />
    </div>
  );
}
