import { createClient } from "@/lib/supabase/server";
import { addHousehold, deleteHousehold } from "./actions";
import DeleteButton from "../residents/delete-button";
import { getCurrentRole } from "@/lib/auth/roles";

export default async function HouseholdsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const role = await getCurrentRole();
  const { data: households } = await supabase
    .from("households")
    .select("id, household_no, address, purok, residents(count)")
    .order("household_no");

  const input = "rounded border p-2 text-sm";
  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Households</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {role !== "captain" && (
        <form action={addHousehold} className="mb-6 flex flex-wrap gap-2">
          <input
            name="household_no"
            placeholder="Household no."
            required
            className={input}
          />
          <input
            name="address"
            placeholder="Address"
            required
            className={`${input} w-72`}
          />
          <input name="purok" placeholder="Purok" className={input} />
          <button className="rounded bg-black px-3 py-2 text-sm text-white">
            Add household
          </button>
        </form>
      )}
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="p-2">No.</th>
            <th className="p-2">Address</th>
            <th className="p-2">Purok</th>
            <th className="p-2">Members</th>
            <th className="p-2" />
          </tr>
        </thead>
        <tbody>
          {households?.map((h) => (
            <tr key={h.id} className="border-b">
              <td className="p-2">{h.household_no}</td>
              <td className="p-2">{h.address}</td>
              <td className="p-2">{h.purok}</td>
              <td className="p-2">{h.residents?.[0]?.count ?? 0}</td>
              <td className="p-2">
                {(role === "admin" || role === "secretary") && (
                  <form action={deleteHousehold}>
                    <input type="hidden" name="id" value={h.id} />
                    <DeleteButton name={`household ${h.household_no}`} />
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!households?.length && (
        <p className="mt-4 text-gray-500">No households yet.</p>
      )}
    </div>
  );
}
