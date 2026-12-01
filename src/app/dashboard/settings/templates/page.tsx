import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import TemplateEditor from "@/components/settings/template-settings-view";
import { saveCertificateType } from "./actions";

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
  return (
    <TemplateEditor
      certificateTypes={certificateTypes ?? []}
      saveCertificateType={saveCertificateType}
      error={error?.message}
    />
  );
}
