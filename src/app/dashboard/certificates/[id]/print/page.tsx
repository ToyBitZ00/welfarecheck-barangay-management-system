import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PrintButton from "./print-button";

const TITLES: Record<string, string> = {
  clearance: "BARANGAY CLEARANCE",
  indigency: "CERTIFICATE OF INDIGENCY",
  residency: "CERTIFICATE OF RESIDENCY",
  business_clearance: "BUSINESS CLEARANCE",
};

type Resident = {
  first_name: string;
  middle_name: string | null;
  last_name: string;
  birthdate: string;
  civil_status: string | null;
  households: { address: string } | null;
};

export default async function PrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: c } = await supabase
    .from("certificates")
    .select("type, purpose, status, issued_at, residents(first_name, middle_name, last_name, birthdate, civil_status, households(address))")
    .eq("id", id)
    .single();

  if (!c || (c.status !== "approved" && c.status !== "released")) notFound();
  const r = c.residents as unknown as Resident;

  const { data: s } = await supabase.from("barangay_settings").select("*").eq("id", 1).single();
  const BARANGAY = s?.barangay ? `Barangay ${s.barangay}` : "Barangay ______";
  const MUNICIPALITY = s?.municipality
  ? `Municipality of ${s.municipality}, Province of ${s.province}`
  : "Municipality of ______";

  const name = [r.first_name, r.middle_name, r.last_name].filter(Boolean).join(" ").toUpperCase();
  const age = Math.floor((Date.now() - new Date(r.birthdate).getTime()) / 31557600000);
  const address = r.households?.address ?? "this barangay";
  const date = new Date(c.issued_at ?? Date.now()).toLocaleDateString("en-PH", {
    year: "numeric", month: "long", day: "numeric",
  });

  return (
    <div className="mx-auto max-w-2xl bg-white p-10 text-black">
      <div className="mb-8 text-center">
        <p>Republic of the Philippines</p>
        <p>{MUNICIPALITY}</p>
        <p className="font-semibold">{BARANGAY}</p>
        <h1 className="mt-6 text-xl font-bold underline">{TITLES[c.type]}</h1>
      </div>

      <p className="mb-4">TO WHOM IT MAY CONCERN:</p>
      <p className="mb-4 indent-10 leading-7">
        This is to certify that <strong>{name}</strong>, {age} years old
        {r.civil_status ? `, ${r.civil_status.toLowerCase()}` : ""}, is a bona fide resident of {address},{" "}
        {BARANGAY}.
      </p>
      {c.purpose && (
        <p className="mb-4 indent-10 leading-7">
          This certification is issued upon request for <strong>{c.purpose}</strong>.
        </p>
      )}
      <p className="mb-12 indent-10">Issued this {date}.</p>

      <div className="ml-auto w-64 text-center">
        <div className="border-t border-black pt-1">
            {s?.punong_barangay ? <strong>{s.punong_barangay.toUpperCase()}</strong> : null}
            <div>Punong Barangay</div>
        </div>
      </div>

      <div className="mt-10"><PrintButton /></div>
    </div>
  );
}