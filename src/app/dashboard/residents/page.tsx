import { createClient } from "@/lib/supabase/server";
import Link from "next/link"

export default async function ResidentsPage() {
  const supabase = await createClient();
  const { data: residents, error } = await supabase
    .from("residents")
    .select("id, first_name, last_name, birthdate, sex, contact_no")
    .order("last_name");

  if (error) return <p className="text-red-600">{error.message}</p>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Residents</h1>
        <Link href="/dashboard/residents/new" className="rounded bg-black px-3 py-2 text-sm text-white">
            Add resident
        </Link>
        </div>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="p-2">Name</th><th className="p-2">Birthdate</th>
            <th className="p-2">Sex</th><th className="p-2">Contact</th>
          </tr>
        </thead>
        <tbody>
          {residents?.map((r) => (
            <tr key={r.id} className="border-b">
              <td className="p-2">{r.last_name}, {r.first_name}</td>
              <td className="p-2">{r.birthdate}</td>
              <td className="p-2">{r.sex}</td>
              <td className="p-2">{r.contact_no}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!residents?.length && <p className="mt-4 text-gray-500">No residents yet.</p>}
    </div>
  );
}