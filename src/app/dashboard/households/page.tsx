import { createClient } from "@/lib/supabase/server";
import { addHousehold, deleteHousehold } from "./actions";
import { getCurrentRole } from "@/lib/auth/roles";
import HouseholdsView from "@/components/households/households-view";

export default async function HouseholdsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const role = await getCurrentRole();
  const { data: households, error: householdsError } = await supabase
    .from("households")
    .select("id, household_no, address, purok, residents(count)")
    .order("household_no");

  return (
    <HouseholdsView
      households={households ?? []}
      role={role}
      error={error ?? householdsError?.message}
      addHousehold={addHousehold}
      deleteHousehold={deleteHousehold}
    />
  );
}
