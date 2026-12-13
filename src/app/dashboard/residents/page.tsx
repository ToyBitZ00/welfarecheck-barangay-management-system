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
import {
  PAGE_SIZE,
  buildPageInfo,
  hrefWithPage,
  parsePage,
  seniorBirthdateCutoffManila,
} from "@/lib/pagination";

const statuses = ["active", "transferred_out", "deceased"] as const;
const SELECT_COLS =
  "id, first_name, middle_name, last_name, birthdate, sex, civil_status, purok, contact_no, pwd_details, household_id, is_voter, is_pwd, is_solo_parent, solo_parent_child_studying, is_4ps, status, archived_at";

export default async function ResidentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    sector?: string;
    status?: string;
    archived?: string;
    focus?: string;
    page?: string;
  }>;
}) {
  const { q, sector, status, archived, focus, page: pageRaw } =
    await searchParams;
  const term = (q ?? "").replace(/[,()%]/g, "").trim();
  const validStatus = statuses.includes(status as (typeof statuses)[number])
    ? status!
    : "";
  const validSector = [
    "pwd",
    "solo_parent",
    "senior",
    "4ps",
    "voter",
  ].includes(sector ?? "")
    ? sector!
    : "";
  const showArchived = archived === "true";
  const focusSearch = focus === "search";
  const requestedPage = parsePage(pageRaw);

  const listParams = new URLSearchParams();
  if (term) listParams.set("q", term);
  if (validSector) listParams.set("sector", validSector);
  if (validStatus) listParams.set("status", validStatus);
  if (showArchived) listParams.set("archived", "true");
  const returnToQuery = listParams.toString();
  const returnTo = `/dashboard/residents${returnToQuery ? `?${returnToQuery}` : ""}`;

  const supabase = await createClient();
  const role = await getCurrentRole();

  function filteredResidents(withCount: boolean) {
    let query = withCount
      ? supabase
          .from("residents")
          .select(SELECT_COLS, { count: "exact" })
          .order("last_name")
          .order("first_name")
      : supabase
          .from("residents")
          .select(SELECT_COLS)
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
    if (validSector === "senior")
      query = query.lte("birthdate", seniorBirthdateCutoffManila());
    return query;
  }

  const provisionalFrom = (requestedPage - 1) * PAGE_SIZE;
  const provisionalTo = provisionalFrom + PAGE_SIZE - 1;

  const [{ data: residents, error, count }, householdsResult] =
    await Promise.all([
      filteredResidents(true).range(provisionalFrom, provisionalTo),
      supabase
        .from("households")
        .select("id, household_no, address")
        .order("household_no"),
    ]);

  const info = buildPageInfo(requestedPage, count ?? 0, PAGE_SIZE);

  let pageResidents = residents;
  let pageError = error;
  if (info.page !== requestedPage && info.totalCount > 0) {
    const clamped = await filteredResidents(false).range(info.from, info.to);
    pageResidents = clamped.data;
    pageError = clamped.error;
  }

  const canCreate =
    !!role && ["admin", "secretary", "clerk"].includes(role);
  const pathname = "/dashboard/residents";
  const pagination = {
    page: info.page,
    totalPages: info.totalPages,
    totalCount: info.totalCount,
    pageSize: info.pageSize,
    prevHref:
      info.page > 1
        ? hrefWithPage(pathname, listParams, info.page - 1)
        : null,
    nextHref:
      info.page < info.totalPages
        ? hrefWithPage(pathname, listParams, info.page + 1)
        : null,
  };

  return (
    <ResidentsView
      residents={pageResidents ?? []}
      role={role}
      query={term}
      sector={validSector}
      status={validStatus}
      showArchived={showArchived}
      focusSearch={focusSearch}
      returnTo={returnTo}
      pagination={pagination}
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
      error={pageError?.message}
    />
  );
}
