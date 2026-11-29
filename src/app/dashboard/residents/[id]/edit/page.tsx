import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateResident } from "../../actions";

export default async function EditResidentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: r } = await supabase.from("residents").select("*").eq("id", id).single();
  const { data: households } = await supabase.from("households").select("id, household_no, address").order("household_no");
  if (!r) notFound();

  const input = "w-full rounded border p-2";
  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-2xl font-semibold">Edit resident</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <form action={updateResident.bind(null, id)} className="space-y-3">
        <input name="first_name" defaultValue={r.first_name} required className={input} />
        <input name="middle_name" defaultValue={r.middle_name ?? ""} className={input} />
        <input name="last_name" defaultValue={r.last_name} required className={input} />
        <input name="birthdate" type="date" defaultValue={r.birthdate} required className={input} />
        <select name="sex" defaultValue={r.sex ?? ""} required className={input}>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <select name="civil_status" defaultValue={r.civil_status ?? ""} className={input}>
          <option value="">Civil status</option>
          <option>Single</option>
          <option>Married</option>
          <option>Widowed</option>
          <option>Separated</option>
        </select>
        <input
            name="contact_no"
            placeholder="Contact no. (09XXXXXXXXX)"
            inputMode="numeric"
            maxLength={11}
            pattern="09[0-9]{9}"
            title="11 digits, starting with 09"
            defaultValue={r.contact_no ?? ""}
            className={input}
            />
        <select name="household_id" className={input} defaultValue="">
            <option value="">No household</option>
            {households?.map((h) => (
                <option key={h.id} value={h.id}>{h.household_no} - {h.address}</option>
            ))}
            defaultValue={r.household_id ?? ""}
            </select>
        <div className="flex gap-3">
          <button className="rounded bg-black px-4 py-2 text-white">Save</button>
          <Link href="/dashboard/residents" className="px-4 py-2 underline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}