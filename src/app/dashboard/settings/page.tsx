import { createClient } from "@/lib/supabase/server";
import { saveSettings } from "./actions";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { error, saved } = await searchParams;
  const supabase = await createClient();
  const { data: s } = await supabase.from("barangay_settings").select("*").eq("id", 1).single();
  const input = "w-full rounded border p-2";

  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-2xl font-semibold">Barangay settings</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {saved && <p className="mb-3 text-sm text-green-600">Saved.</p>}
      <form action={saveSettings} className="space-y-3">
        <input name="barangay" defaultValue={s?.barangay ?? ""} placeholder="Barangay name" required className={input} />
        <input name="municipality" defaultValue={s?.municipality ?? ""} placeholder="Municipality / City" required className={input} />
        <input name="province" defaultValue={s?.province ?? ""} placeholder="Province" required className={input} />
        <input name="punong_barangay" defaultValue={s?.punong_barangay ?? ""} placeholder="Punong Barangay (full name)" className={input} />
        <button className="rounded bg-black px-4 py-2 text-white">Save</button>
      </form>
    </div>
  );
}