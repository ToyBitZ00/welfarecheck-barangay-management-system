import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateResident } from "../../actions";
import ResidentFormPage from "@/components/residents/resident-form-page";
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
  const [
    { data: r, error: residentError },
    { data: households, error: householdError },
  ] = await Promise.all([
    supabase.from("residents").select("*").eq("id", id).single(),
    supabase
      .from("households")
      .select("id, household_no, address")
      .order("household_no"),
  ]);
  if (
    residentError &&
    residentError.code !== "PGRST116"
  ) {
    return (
      <ResidentFormPage
        title="Edit resident"
        action={updateResident.bind(null, id)}
        households={households ?? []}
        error={residentError.message}
      />
    );
  }
  if (householdError) {
    return (
      <ResidentFormPage
        title="Edit resident"
        action={updateResident.bind(null, id)}
        households={households ?? []}
        error={householdError.message}
      />
    );
  }
  if (!r) notFound();

  return (
    <ResidentFormPage
      title="Edit resident"
      action={updateResident.bind(null, id)}
      households={households ?? []}
      resident={r}
    />
  );
}