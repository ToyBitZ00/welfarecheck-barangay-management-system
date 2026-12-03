import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import ProgramForm from "@/components/programs/program-form";
import { PageHeader } from "@/components/ui/primitives";
import type {
  ProgramRow,
  ProgramStatus,
  ProgramTypeRow,
} from "@/components/programs/types";
import { updateProgram } from "../../actions";

export default async function EditProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary"].includes(role)) {
    redirect("/dashboard/programs");
  }

  const { id } = await params;
  const supabase = await createClient();
  const [{ data: program }, { data: types }] = await Promise.all([
    supabase
      .from("programs")
      .select(
        "id, type_id, title, description, status, source, source_detail, starts_on, ends_on, notes, archived_at, created_at, created_by_name, updated_at, updated_by_name"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("program_types")
      .select("id, code, name, allows_payouts, is_active, sort_order")
      .order("sort_order"),
  ]);

  if (!program) notFound();

  const programRow: ProgramRow = {
    ...program,
    status: program.status as ProgramStatus,
    source: program.source as ProgramRow["source"],
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title="Edit program"
        titleClassName="mb-4 text-2xl font-semibold"
      />
      <ProgramForm
        action={updateProgram.bind(null, id)}
        types={(types ?? []) as ProgramTypeRow[]}
        program={programRow}
        cancelHref={`/dashboard/programs/${id}`}
        submitLabel="Save changes"
      />
    </div>
  );
}
