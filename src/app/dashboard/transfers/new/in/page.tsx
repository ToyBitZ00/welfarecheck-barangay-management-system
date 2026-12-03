import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import TransferInForm from "@/components/transfers/transfer-in-form";
import { createTransferIn } from "../../actions";

export default async function NewTransferInPage() {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary"].includes(role)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("barangay_settings")
    .select("barangay, municipality, province")
    .eq("id", 1)
    .maybeSingle();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">New transfer in</h1>
      <TransferInForm
        action={createTransferIn}
        defaults={{
          barangay: settings?.barangay?.trim() || "Buga",
          municipality: settings?.municipality?.trim() || "",
          province: settings?.province?.trim() || "",
        }}
      />
    </div>
  );
}
