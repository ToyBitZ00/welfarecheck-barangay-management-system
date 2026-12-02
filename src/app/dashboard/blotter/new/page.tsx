import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import BlotterForm from "@/components/blotter/blotter-form";
import { createBlotterEntry, searchBlotterResidents } from "../actions";

export default async function NewBlotterPage() {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary"].includes(role)) {
    redirect("/dashboard");
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const defaultIncidentAt = `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;

  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("blotter_categories")
    .select("code, name, is_active")
    .order("sort_order");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">New Blotter</h1>
      <BlotterForm
        action={createBlotterEntry}
        categories={categories ?? []}
        defaultIncidentAt={defaultIncidentAt}
        searchResidents={searchBlotterResidents}
      />
    </div>
  );
}
