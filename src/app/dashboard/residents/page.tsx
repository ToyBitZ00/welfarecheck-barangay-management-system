import { createClient } from "@/lib/supabase/server";
import {
  addResident,
  archiveResident,
  deleteResident,
  restoreResident,
  updateResident,
} from "./actions";
import { getCurrentRole } from "@/lib/auth/roles";
import ResidentsView from "@/components/residents/residents-view";

const statuses = ["active", "transferred_out", "deceased"] as const;

export default async function ResidentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    sector?: string;
    status?: string;
    archived?: string;
    focus?: string;
  }>;
}) {
  const { q, sector, status, archived, focus } = await searchParams;
  const term = (q ?? "").replace(/[,()%]/g, "").trim();
  const validStatus = statuses.includes(status as (typeof statuses)[number])
    ? status
    : "";
  const validSector = [
    "pwd",
    "solo_parent",
    "senior",
    "4ps",
    "voter",
  ].includes(sector ?? "")
    ? sector
    : "";
  const showArchived = archived === "true";
  const focusSearch = focus === "search";
  const returnToParams = new URLSearchParams();
  if (q) returnToParams.set("q", q);
  if (validSector) returnToParams.set("sector", validSector);
  if (validStatus) returnToParams.set("status", validStatus);
  if (showArchived) returnToParams.set("archived", "true");
  const returnToQuery = returnToParams.toString();
  const returnTo = `/dashboard/residents${returnToQuery ? `?${returnToQuery}` : ""}`;

  const supabase = await createClient();
  const role = await getCurrentRole();
  let query = supabase
    .from("residents")
    .select(
      "id, first_name, middle_name, last_name, birthdate, sex, civil_status, purok, contact_no, pwd_details, household_id, is_voter, is_pwd, is_solo_parent, solo_parent_child_studying, is_4ps, status, archived_at"
    )
    .order("last_name")
    .order("first_name");

  if (showArchived) query = query.not("archived_at", "is", null);
  else query = query.is("archived_at", null);
  if (term)
    query = query.or(
      `first_name.ilike.%${term}%,middle_name.ilike.%${term}%,last_name.ilike.%${term}%`
    );
  if (validStatus) query = query.eq("status", validStatus);
  if (validSector === "pwd") query = query.eq("is_pwd", true);
  if (validSector === "solo_parent")
    query = query.eq("is_solo_parent", true);
  if (validSector === "4ps") query = query.eq("is_4ps", true);
  if (validSector === "voter") query = query.eq("is_voter", true);

  const [{ data: residents, error }, householdsResult] = await Promise.all([
    query,
    supabase
      .from("households")
      .select("id, household_no, address")
      .order("household_no"),
  ]);
  const canCreate =
    !!role && ["admin", "secretary", "clerk"].includes(role);

  return (
    <ResidentsView
      residents={residents ?? []}
      role={role}
      query={term}
      sector={validSector ?? ""}
      status={validStatus ?? ""}
      showArchived={showArchived}
      focusSearch={focusSearch}
      returnTo={returnTo}
      actions={{ archiveResident, deleteResident, restoreResident }}
      createForm={
        canCreate
          ? {
              action: addResident,
              households: householdsResult.data ?? [],
              error: householdsResult.error?.message,
            }
          : undefined
      }
      editForm={
        canCreate
          ? {
              action: updateResident,
              households: householdsResult.data ?? [],
            }
          : undefined
      }
      error={error?.message}
    />
  );
}
