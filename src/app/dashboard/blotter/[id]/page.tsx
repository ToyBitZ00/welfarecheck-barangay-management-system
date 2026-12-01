import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import BlotterDetailView from "@/components/blotter/blotter-detail-view";
import {
  addBlotterUpdate,
  archiveBlotterEntry,
  deleteBlotterEntry,
  restoreBlotterEntry,
} from "../actions";

export default async function BlotterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || ["clerk", "resident"].includes(role)) redirect("/dashboard");
  const { id } = await params;
  const supabase = await createClient();
  const [entryResult, partiesResult, updatesResult] = await Promise.all([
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
      .from("blotter_updates")
      .select("id, note, new_status, created_by_name, created_at")
      .eq("entry_id", id)
      .order("created_at"),
  ]);

  if (entryResult.error) {
    return (
      <p className="text-sm text-red-600">Unable to load this blotter entry.</p>
    );
  }
  if (!entryResult.data) notFound();

  const addUpdate = addBlotterUpdate.bind(null, id);

  return (
    <BlotterDetailView
      entry={entryResult.data}
      parties={partiesResult.data ?? []}
      updates={updatesResult.data ?? []}
      role={role}
      actions={{
        addUpdate,
        archiveEntry: archiveBlotterEntry,
        restoreEntry: restoreBlotterEntry,
        deleteEntry: deleteBlotterEntry,
      }}
    />
  );
}
