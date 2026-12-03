import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import ProgramForm from "@/components/programs/program-form";
import { PageHeader } from "@/components/ui/primitives";
import type { ProgramTypeRow } from "@/components/programs/types";
import { createProgram } from "../actions";

export default async function NewProgramPage() {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary"].includes(role)) {
    redirect("/dashboard/programs");
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("program_types")
    .select("id, code, name, allows_payouts, is_active, sort_order")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title="New program"
        titleClassName="mb-4 text-2xl font-semibold"
      />
      <ProgramForm
        action={createProgram}
        types={(data ?? []) as ProgramTypeRow[]}
        cancelHref="/dashboard/programs"
        submitLabel="Create program"
      />
    </div>
  );
}
