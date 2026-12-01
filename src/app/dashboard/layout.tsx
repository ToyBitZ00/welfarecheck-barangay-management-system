import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../auth/login/actions";
import Link from "next/link";
import { getCurrentRole } from "@/lib/auth/roles";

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

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-3 print:hidden">
        <span className="font-semibold">WelfareCheck</span>
        <nav className="flex gap-4 text-sm">
          <Link href="/dashboard/residents">Residents</Link>
          <Link href="/dashboard/households">Households</Link>
          <Link href="/dashboard/certificates">Certificates</Link>
          {(role === "admin" || role === "secretary") && (
            <>
              <Link href="/dashboard/settings/templates">Templates</Link>
              <Link href="/dashboard/settings/officials">Officials</Link>
              <Link href="/dashboard/users">Users</Link>
            </>
          )}
        </nav>
        <form action={logout}>
          <button className="text-sm underline">Log out</button>
        </form>
      </header>
      <div className="p-6 print:p-0">{children}</div>
    </div>
  );
}
