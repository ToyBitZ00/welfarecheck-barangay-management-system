import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { deleteResident } from "./actions";
import DeleteButton from "./delete-button";
import { getCurrentRole } from "@/lib/auth/roles";

export default async function ResidentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const term = (q ?? "").replace(/[,()%]/g, "").trim();

  const supabase = await createClient();
  const role = await getCurrentRole();
  let query = supabase
    .from("residents")
    .select("id, first_name, last_name, birthdate, sex, contact_no")
    .order("last_name");
  if (term)
    query = query.or(`first_name.ilike.%${term}%,last_name.ilike.%${term}%`);

  const { data: residents, error } = await query;
  if (error) return <p className="text-red-600">{error.message}</p>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Residents</h1>
        <form className="flex flex-1 justify-center gap-2">
          <input
            name="q"
            defaultValue={term}
            placeholder="Search name"
            className="w-64 rounded border p-2 text-sm"
          />
          <button className="rounded border px-3 text-sm">Search</button>
        </form>
        {role !== "captain" && (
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
            <th className="p-2" />
          </tr>
        </thead>
        <tbody>
          {residents?.map((r) => (
            <tr key={r.id} className="border-b">
              <td className="p-2">
                {r.last_name}, {r.first_name}
              </td>
              <td className="p-2">{r.birthdate}</td>
              <td className="p-2">{r.sex}</td>
              <td className="p-2">{r.contact_no}</td>
              <td className="flex gap-3 p-2">
                {role !== "captain" && (
                  <Link
                    href={`/dashboard/residents/${r.id}/edit`}
                    className="underline"
                  >
                    Edit
                  </Link>
                )}
                {(role === "admin" || role === "secretary") && (
                  <form action={deleteResident}>
                    <input type="hidden" name="id" value={r.id} />
                    <DeleteButton name={`${r.first_name} ${r.last_name}`} />
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!residents?.length && (
        <p className="mt-4 text-gray-500">No residents found.</p>
      )}
    </div>
  );
}
