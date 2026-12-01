import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  archiveResident,
  deleteResident,
  restoreResident,
} from "./actions";
import DeleteButton from "./delete-button";
import ResidentBadge from "./resident-badge";
import ResidentFilters from "./resident-filters";
import { isSenior } from "./resident-utils";
import { getCurrentRole } from "@/lib/auth/roles";

const statuses = ["active", "transferred_out", "deceased"] as const;

export default async function ResidentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    sector?: string;
    status?: string;
    archived?: string;
  }>;
}) {
  const { q, sector, status, archived } = await searchParams;
  const term = (q ?? "").replace(/[,()%]/g, "").trim();
  const validStatus = statuses.includes(status as (typeof statuses)[number])
    ? status
    : "";
  const validSector = ["pwd", "solo_parent", "senior", "4ps"].includes(
    sector ?? ""
  )
    ? sector
    : "";
  const showArchived = archived === "true";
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
      "id, first_name, middle_name, last_name, birthdate, sex, contact_no, is_voter, is_pwd, is_solo_parent, solo_parent_child_studying, is_4ps, status, archived_at"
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

  const { data: residents, error } = await query;
  if (error) return <p className="text-red-600">{error.message}</p>;
  const residentRows =
    validSector === "senior"
      ? (residents ?? []).filter((resident) => isSenior(resident.birthdate))
      : residents ?? [];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Residents</h1>
        <ResidentFilters
          key={term}
          query={term}
          sector={validSector ?? ""}
          status={validStatus ?? ""}
          showArchived={showArchived}
        />
        {role && ["admin", "secretary", "clerk"].includes(role) && (
          <Link
            href="/dashboard/residents/new"
            className="rounded bg-black px-3 py-2 text-sm text-white"
          >
            Add resident
          </Link>
        )}
      </div>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="p-2">Name</th>
            <th className="p-2">Birthdate</th>
            <th className="p-2">Sex</th>
            <th className="p-2">Contact</th>
            <th className="p-2">Status</th>
            <th className="p-2">Sectors</th>
            <th className="p-2" />
          </tr>
        </thead>
        <tbody>
          {residentRows.map((resident) => {
            const recheckSoloParent =
              resident.is_solo_parent &&
              !resident.solo_parent_child_studying;

            return (
              <tr key={resident.id} className="border-b">
                <td className="p-2">
                  <Link href={`/dashboard/residents/${resident.id}`} className="underline">
                    {resident.last_name}, {resident.first_name}
                    {resident.middle_name && ` ${resident.middle_name}`}
                  </Link>
                </td>
                <td className="p-2">{resident.birthdate}</td>
                <td className="p-2">{resident.sex}</td>
                <td className="p-2">{resident.contact_no}</td>
                <td className="p-2">
                  {resident.status.replace("_", " ")}
                  {resident.archived_at && (
                    <span className="ml-1 text-gray-500">(archived)</span>
                  )}
                </td>
                <td className="space-x-1 p-2">
                  {resident.is_pwd && <ResidentBadge label="PWD" />}
                  {resident.is_solo_parent && (
                    <ResidentBadge label="Solo parent" />
                  )}
                  {isSenior(resident.birthdate) && (
                    <ResidentBadge label="Senior" />
                  )}
                  {resident.is_4ps && <ResidentBadge label="4Ps" />}
                  {recheckSoloParent && (
                    <span className="inline-block rounded bg-amber-100 px-2 py-1 text-xs text-amber-900">
                      Re-check eligibility
                    </span>
                  )}
                </td>
                <td className="p-2">
                  <div className="flex flex-wrap gap-3">
                    {role &&
                      ["admin", "secretary", "clerk"].includes(role) &&
                      !resident.archived_at && (
                        <Link
                          href={`/dashboard/certificates/new?${new URLSearchParams({ residentId: resident.id, returnTo })}`}
                          className="underline"
                        >
                          New Certificate
                        </Link>
                      )}
                    {role && ["admin", "secretary", "clerk"].includes(role) && (
                      <Link
                        href={`/dashboard/residents/${resident.id}/edit`}
                        className="underline"
                      >
                        Edit
                      </Link>
                    )}
                    {role &&
                      ["admin", "secretary", "clerk"].includes(role) &&
                      (resident.archived_at ? (
                        <form action={restoreResident}>
                          <input
                            type="hidden"
                            name="id"
                            value={resident.id}
                          />
                          <button className="underline">Restore</button>
                        </form>
                      ) : (
                        <form action={archiveResident}>
                          <input
                            type="hidden"
                            name="id"
                            value={resident.id}
                          />
                          <button className="underline">Archive</button>
                        </form>
                      ))}
                    {role === "admin" && (
                      <form action={deleteResident}>
                        <input
                          type="hidden"
                          name="id"
                          value={resident.id}
                        />
                        <DeleteButton
                          name={`${resident.first_name} ${resident.last_name}`}
                        />
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!residentRows.length && (
        <p className="mt-4 text-gray-500">No residents found.</p>
      )}
    </div>
  );
}
