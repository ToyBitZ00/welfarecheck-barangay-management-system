import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../auth/login/actions";
import { getCurrentRole } from "@/lib/auth/roles";
import DashboardShell from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  const role = await getCurrentRole();
  if (!role || role === "resident") redirect("/auth/login");

  return <DashboardShell role={role} logout={logout}>{children}</DashboardShell>;
}
