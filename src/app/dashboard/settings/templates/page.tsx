import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import TemplateEditor from "./template-editor";

export default async function CertificateTemplatesPage() {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") {
    redirect("/dashboard/certificates");
  }

  const supabase = await createClient();
  const { data: certificateTypes, error } = await supabase
    .from("certificate_types")
    .select("id, code, name, title, template_body, fee, is_active")
    .order("name");
  if (error) throw new Error(error.message);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-2 text-2xl font-semibold">Certificate templates</h1>
      <p className="mb-5 text-sm text-gray-600">
        Edit titles, wording, fees, and active types. Text is escaped when
        printed; blank lines separate paragraphs.
      </p>
      <TemplateEditor certificateTypes={certificateTypes ?? []} />
    </div>
  );
}
