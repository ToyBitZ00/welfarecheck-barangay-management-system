import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import BlotterListView from "@/components/blotter/blotter-list-view";
import {
  PAGE_SIZE,
  buildPageInfo,
  hrefWithPage,
  parsePage,
} from "@/lib/pagination";

const types = ["formal_complaint", "record_only"] as const;
const statuses = [
  "open",
  "under_mediation",
  "settled",
  "endorsed",
  "dismissed",
  "closed",
] as const;

const SELECT_COLS =
  "id, entry_no, entry_type, status, incident_at, incident_location, recorded_by_name, archived_at";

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
    page?: string;
  }>;
}) {
  const role = await getCurrentRole();
  if (!role || ["clerk", "resident"].includes(role)) redirect("/dashboard");

  const { q, type, status, from, to, archived, page: pageRaw } =
    await searchParams;
  const query = (q ?? "").trim();
  const entryType = types.includes(type as (typeof types)[number])
    ? (type as (typeof types)[number])
    : "";
  const validStatus = statuses.includes(status as (typeof statuses)[number])
    ? (status as (typeof statuses)[number])
    : "";
  const showArchived = archived === "true";
  const requestedPage = parsePage(pageRaw);

  const listParams = new URLSearchParams();
  if (query) listParams.set("q", query);
  if (entryType) listParams.set("type", entryType);
  if (validStatus) listParams.set("status", validStatus);
  if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) listParams.set("from", from);
  if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) listParams.set("to", to);
  if (showArchived) listParams.set("archived", "true");

  const supabase = await createClient();

  async function resolveSearchIds(term: string): Promise<string[] | null> {
    const cleaned = term.replace(/[,()%]/g, "").trim();
    if (!cleaned) return null;
    const [{ data: noMatches }, { data: partyMatches }] = await Promise.all([
      supabase
        .from("blotter_entries")
        .select("id")
        .ilike("entry_no", `%${cleaned}%`)
        .limit(500),
      supabase
        .from("blotter_parties")
        .select("entry_id")
        .ilike("full_name", `%${cleaned}%`)
        .limit(500),
    ]);
    const ids = new Set<string>();
    noMatches?.forEach((row) => ids.add(row.id));
    partyMatches?.forEach((row) => ids.add(row.entry_id));
    return Array.from(ids);
  }

  const searchIds = query ? await resolveSearchIds(query) : null;

  function filteredEntries(withCount: boolean) {
    let entriesQuery = withCount
      ? supabase
          .from("blotter_entries")
          .select(SELECT_COLS, { count: "exact" })
          .order("created_at", { ascending: false })
      : supabase
          .from("blotter_entries")
          .select(SELECT_COLS)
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
    if (searchIds) {
      if (searchIds.length) {
        entriesQuery = entriesQuery.in("id", searchIds);
      } else {
        entriesQuery = entriesQuery.eq(
          "id",
          "00000000-0000-0000-0000-000000000000"
        );
      }
    }
    return entriesQuery;
  }

  const provisionalFrom = (requestedPage - 1) * PAGE_SIZE;
  const provisionalTo = provisionalFrom + PAGE_SIZE - 1;
  const { data: entries, count } = await filteredEntries(true).range(
    provisionalFrom,
    provisionalTo
  );

  const info = buildPageInfo(requestedPage, count ?? 0, PAGE_SIZE);
  let pageEntries = entries;
  if (info.page !== requestedPage && info.totalCount > 0) {
    const clamped = await filteredEntries(false).range(info.from, info.to);
    pageEntries = clamped.data;
  }

  const pathname = "/dashboard/blotter";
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
    <BlotterListView
      entries={pageEntries ?? []}
      role={role}
      query={query}
      entryType={entryType}
      status={validStatus}
      fromDate={from ?? ""}
      toDate={to ?? ""}
      showArchived={showArchived}
      pagination={pagination}
    />
  );
}
