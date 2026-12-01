import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateResident } from "../../actions";
import ResidentForm from "../../resident-form";
import { getCurrentRole } from "@/lib/auth/roles";
import { redirect } from "next/navigation";

export default async function EditResidentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary", "clerk"].includes(role)) {
    redirect("/dashboard/residents");
  }
  const supabase = await createClient();
  const { data: r, error: residentError } = await supabase
    .from("residents")
    .select("*")
    .eq("id", id)
    .single();
  const { data: households, error: householdError } = await supabase
    .from("households")
    .select("id, household_no, address")
    .order("household_no");
  if (residentError && residentError.code !== "PGRST116") {
    throw new Error(residentError.message);
  }
  if (householdError) throw new Error(householdError.message);
  if (!r) notFound();

  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-2xl font-semibold">Edit resident</h1>
      <ResidentForm
        action={updateResident.bind(null, id)}
        households={households ?? []}
        resident={r}
      />
    </div>
  );
}