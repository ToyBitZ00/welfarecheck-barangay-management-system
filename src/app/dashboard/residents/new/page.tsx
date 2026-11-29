import Link from "next/link";
import { addResident } from "../actions";
import { createClient } from "@/lib/supabase/server"

export default async function NewResidentPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const input = "w-full rounded border p-2";
  const supabase = await createClient();
  const { data: households } = await supabase.from("households").select("id, household_no, address").order("household_no");

  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-2xl font-semibold">Add resident</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <form action={addResident} className="space-y-3">
        <input name="first_name" placeholder="First name" required className={input} />
        <input name="middle_name" placeholder="Middle name" className={input} />
        <input name="last_name" placeholder="Last name" required className={input} />
        <input name="birthdate" type="date" required className={input} />
        <select name="sex" required className={input} defaultValue="">
          <option value="" disabled>Sex</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <select name="civil_status" className={input} defaultValue="">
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
            className={input}
            
            />
        <select name="household_id" className={input} defaultValue="">
            <option value="">No household</option>
            {households?.map((h) => (
                <option key={h.id} value={h.id}>{h.household_no} - {h.address}</option>
            ))}
            </select>
        <div className="flex gap-3">
            
          <button className="rounded bg-black px-4 py-2 text-white">Save</button>
          <Link href="/dashboard/residents" className="px-4 py-2 underline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}