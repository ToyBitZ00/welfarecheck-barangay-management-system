import Link from "next/link";
import { Button } from "@/components/ui/primitives";
import type { DashboardShellProps } from "./types";

export default function DashboardShell({
  children,
  role,
  logout,
}: DashboardShellProps) {
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-3 print:hidden">
        <span className="font-semibold">WelfareCheck</span>
        <nav className="flex gap-4 text-sm">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/dashboard/residents">Residents</Link>
          <Link href="/dashboard/households">Households</Link>
          <Link href="/dashboard/certificates">Certificates</Link>
          {(role === "admin" ||
            role === "secretary" ||
            role === "clerk" ||
            role === "captain") && (
            <>
              <Link href="/dashboard/appointments">Appointments</Link>
              <Link href="/dashboard/programs">Programs</Link>
            </>
          )}
          {(role === "admin" || role === "secretary" || role === "captain") && (
            <>
              <Link href="/dashboard/blotter">Blotter</Link>
              <Link href="/dashboard/transfers">Transfers</Link>
              <Link href="/dashboard/reports">Reports</Link>
            </>
          )}
          {(role === "admin" || role === "secretary" || role === "captain") && (
            <Link href="/dashboard/public">Public page</Link>
          )}
          {(role === "admin" || role === "secretary") && (
            <>
              <Link href="/dashboard/settings/templates">Templates</Link>
              <Link href="/dashboard/settings/officials">Officials</Link>
              <Link href="/dashboard/settings/blotter-categories">
                Blotter categories
              </Link>
              <Link href="/dashboard/users">Users</Link>
            </>
          )}
        </nav>
        <form action={logout}>
          <Button className="text-sm underline">Log out</Button>
        </form>
      </header>
      <div className="p-6 print:p-0">{children}</div>
    </div>
  );
}
