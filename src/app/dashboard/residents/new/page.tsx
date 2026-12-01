import { addResident } from "../actions";
import ResidentFormPage from "@/components/residents/resident-form-page";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import { redirect } from "next/navigation";

export default async function NewResidentPage() {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary", "clerk"].includes(role)) {
    redirect("/dashboard/residents");
  }
  const supabase = await createClient();
  const { data: households, error } = await supabase
    .from("households")
    .select("id, household_no, address")
    .order("household_no");
  return (
    <ResidentFormPage
      title="Add resident"
      action={addResident}
      households={households ?? []}
      error={error?.message}
    />
  );
}
