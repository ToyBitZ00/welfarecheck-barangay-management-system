import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import BlotterForm from "@/components/blotter/blotter-form";
import { searchBlotterResidents, updateBlotterEntry } from "../../actions";

export default async function EditBlotterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary"].includes(role)) {
    redirect("/dashboard");
  }
  const { id } = await params;
  const supabase = await createClient();
  const [entryResult, partiesResult, categoriesResult] = await Promise.all([
    supabase
      .from("blotter_entries")
      .select(
        "id, entry_no, entry_type, status, category, incident_at, incident_location, narrative, recorded_by_name, created_at, updated_at, archived_at"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("blotter_parties")
      .select("id, resident_id, role, full_name, address, contact_number")
      .eq("entry_id", id)
      .order("created_at"),
    supabase
      .from("blotter_categories")
      .select("code, name, is_active")
      .order("sort_order"),
  ]);
  if (entryResult.error) {
    return (
      <p className="text-sm text-red-600">Unable to load this blotter entry.</p>
    );
  }
  if (!entryResult.data) notFound();

  const action = updateBlotterEntry.bind(null, id);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">
        Edit {entryResult.data.entry_no}
      </h1>
      <BlotterForm
        action={action}
        entry={entryResult.data}
        parties={partiesResult.data ?? []}
        categories={categoriesResult.data ?? []}
        defaultIncidentAt=""
        searchResidents={searchBlotterResidents}
      />
    </div>
  );
}
