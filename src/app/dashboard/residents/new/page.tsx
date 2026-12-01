import { addResident } from "../actions";
import ResidentForm from "../resident-form";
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
  if (error) throw new Error(error.message);

  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-2xl font-semibold">Add resident</h1>
      <ResidentForm action={addResident} households={households ?? []} />
    </div>
  );
}
