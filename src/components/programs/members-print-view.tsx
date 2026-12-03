import Link from "next/link";
import ProgramPrintButton from "./program-print-button";
import type { MembersPrintProps } from "./types";

function personName(row: {
  first_name: string;
  middle_name: string | null;
  last_name: string;
}) {
  return [row.first_name, row.middle_name, row.last_name]
    .filter(Boolean)
    .join(" ");
}

export default function MembersPrintView({
  program,
  programType,
  members,
}: MembersPrintProps) {
  return (
    <div className="mx-auto max-w-4xl">
      <style>{`@page { size: 8.5in 11in; margin: 0.5in; }
        @media print {
          button, nav, .no-print { display: none !important; }
          .print-sheet { box-shadow: none !important; margin: 0 !important; max-width: none !important; }
        }`}</style>
      <div className="no-print mb-4 flex flex-wrap gap-3">
        <ProgramPrintButton />
        <Link
          href={`/dashboard/programs/${program.id}`}
          className="px-2 py-2 text-sm underline"
        >
          Back to program
        </Link>
      </div>

      <article className="print-sheet bg-white p-6 text-black">
        <header className="mb-6 text-center">
          <p className="text-sm">Barangay Buga — Programs</p>
          <h1 className="mt-2 text-xl font-bold">{program.title}</h1>
          <p className="text-sm text-gray-700">
            {programType.name} · Members list
          </p>
        </header>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="border-b py-2 text-left">#</th>
              <th className="border-b py-2 text-left">Name</th>
              <th className="border-b py-2 text-left">Birthdate</th>
              <th className="border-b py-2 text-left">Purok</th>
              {programType.code === "scholarship_referral" && (
                <th className="border-b py-2 text-left">Referral note</th>
              )}
              <th className="border-b py-2 text-left">Enrolled</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member, index) => (
              <tr key={member.id}>
                <td className="border-b py-1.5">{index + 1}</td>
                <td className="border-b py-1.5">
                  {member.resident
                    ? personName(member.resident)
                    : member.resident_id}
                </td>
                <td className="border-b py-1.5">
                  {member.resident?.birthdate || "—"}
                </td>
                <td className="border-b py-1.5">
                  {member.resident?.purok || "—"}
                </td>
                {programType.code === "scholarship_referral" && (
                  <td className="border-b py-1.5">
                    {member.referral_note || "—"}
                  </td>
                )}
                <td className="border-b py-1.5">
                  {new Date(member.enrolled_at).toLocaleDateString("en-PH")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!members.length && (
          <p className="mt-4 text-sm text-gray-600">No members enrolled.</p>
        )}
      </article>
    </div>
  );
}
