import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import BlotterListView from "@/components/blotter/blotter-list-view";

const types = ["formal_complaint", "record_only"] as const;
const statuses = [
  "open",
  "under_mediation",
  "settled",
  "endorsed",
  "dismissed",
  "closed",
] as const;

export default async function BlotterPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    type?: string;
    status?: string;
    from?: string;
    to?: string;
    archived?: string;
  }>;
}) {
  const role = await getCurrentRole();
  if (!role || ["clerk", "resident"].includes(role)) redirect("/dashboard");

  const { q, type, status, from, to, archived } = await searchParams;
  const query = (q ?? "").trim();
  const entryType = types.includes(type as (typeof types)[number])
    ? (type as (typeof types)[number])
    : "";
  const validStatus = statuses.includes(status as (typeof statuses)[number])
    ? (status as (typeof statuses)[number])
    : "";
  const showArchived = archived === "true";

  const supabase = await createClient();
  let entriesQuery = supabase
    .from("blotter_entries")
    .select(
      "id, entry_no, entry_type, status, category, incident_at, incident_location, narrative, recorded_by_name, created_at, updated_at, archived_at"
    )
    .order("created_at", { ascending: false });

  if (showArchived) {
    entriesQuery = entriesQuery.not("archived_at", "is", null);
  } else {
    entriesQuery = entriesQuery.is("archived_at", null);
  }
  if (entryType) entriesQuery = entriesQuery.eq("entry_type", entryType);
  if (validStatus) entriesQuery = entriesQuery.eq("status", validStatus);
  if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
    entriesQuery = entriesQuery.gte("incident_at", `${from}T00:00:00+08:00`);
  }
  if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    entriesQuery = entriesQuery.lte("incident_at", `${to}T23:59:59+08:00`);
  }

  if (query) {
    const term = query.replace(/[,()%]/g, "").trim();
    if (term) {
      const [{ data: noMatches }, { data: partyMatches }] = await Promise.all([
        supabase
          .from("blotter_entries")
          .select("id")
          .ilike("entry_no", `%${term}%`)
          .limit(500),
        supabase
          .from("blotter_parties")
          .select("entry_id")
          .ilike("full_name", `%${term}%`)
          .limit(500),
      ]);
      const ids = new Set<string>();
      noMatches?.forEach((row) => ids.add(row.id));
      partyMatches?.forEach((row) => ids.add(row.entry_id));
      if (ids.size) {
        entriesQuery = entriesQuery.in("id", Array.from(ids));
      } else {
        entriesQuery = entriesQuery.eq(
          "id",
          "00000000-0000-0000-0000-000000000000"
        );
      }
    }
  }

  const { data: entries } = await entriesQuery;
  return (
    <BlotterListView
      entries={entries ?? []}
      role={role}
      query={query}
      entryType={entryType}
      status={validStatus}
      fromDate={from ?? ""}
      toDate={to ?? ""}
      showArchived={showArchived}
    />
  );
}
