"use client";

import { useState } from "react";
import Link from "next/link";
import { requestCertificate } from "./actions";

type ResidentOption = { id: string; first_name: string; last_name: string };
type CertificateTypeOption = {
  id: string;
  name: string;
  fee: number;
  code: string;
  requires_appearance: boolean;
};

const PURPOSES = [
  "Medical Assistance",
  "Educational Assistance",
  "Financial Assistance",
  "Burial Assistance",
  "Employment",
  "Other",
];
const input = "w-full rounded border p-2 text-sm";

export default function CertificateRequestForm({
  residents,
  certificateTypes,
  selectedResidentId,
  returnTo,
}: {
  residents: ResidentOption[];
  certificateTypes: CertificateTypeOption[];
  selectedResidentId: string;
  returnTo: string;
}) {
  const defaultType =
    certificateTypes.find((type) => type.code === "indigency") ??
    certificateTypes[0];
  const selectedResident = residents.find(
    (resident) => resident.id === selectedResidentId
  );
  const [typeId, setTypeId] = useState(defaultType?.id ?? "");
  const [feeAmount, setFeeAmount] = useState(String(defaultType?.fee ?? 0));
  const [purposeChoice, setPurposeChoice] = useState("");
  const selectedType = certificateTypes.find((type) => type.id === typeId);

  function changeType(id: string) {
    setTypeId(id);
    const type = certificateTypes.find((item) => item.id === id);
    setFeeAmount(String(type?.fee ?? 0));
  }

  return (
    <form action={requestCertificate} className="grid max-w-lg gap-4">
      <input type="hidden" name="return_to" value={returnTo} />
      {selectedResidentId ? (
        <>
          <input
            type="hidden"
            name="resident_id"
            value={selectedResidentId}
          />
          <p className="text-sm">
            Resident:{" "}
            {selectedResident
              ? `${selectedResident.last_name}, ${selectedResident.first_name}`
              : "Selected resident"}
          </p>
        </>
      ) : (
        <label className="grid gap-1 text-sm">
          Resident
          <select name="resident_id" required defaultValue="" className={input}>
            <option value="" disabled>
              Select a resident
            </option>
            {residents.map((resident) => (
              <option key={resident.id} value={resident.id}>
                {resident.last_name}, {resident.first_name}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="grid gap-1 text-sm">
        Certificate type
        <select
          name="type_id"
          required
          value={typeId}
          onChange={(event) => changeType(event.target.value)}
          className={input}
        >
          {certificateTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
      </label>
      {selectedType?.requires_appearance && (
        <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Needs in-person release: the resident must appear at the barangay for
          thumbmark and signature verification. This type cannot be issued
          online.
        </p>
      )}

      <label className="grid gap-1 text-sm">
        Purpose
        <select
          name="purpose_choice"
          required
          value={purposeChoice}
          onChange={(event) => setPurposeChoice(event.target.value)}
          className={input}
        >
          <option value="" disabled>
            Select a purpose
          </option>
          {PURPOSES.map((purpose) => (
            <option key={purpose} value={purpose}>
              {purpose}
            </option>
          ))}
        </select>
      </label>
      {purposeChoice === "Other" && (
        <label className="grid gap-1 text-sm">
          Specify purpose
          <input
            name="purpose_other"
            required
            maxLength={200}
            className={input}
          />
        </label>
      )}

      <label className="grid gap-1 text-sm">
        Fee
        <input
          name="fee_amount"
          type="number"
          min="0"
          step="0.01"
          required
          value={feeAmount}
          onChange={(event) => setFeeAmount(event.target.value)}
          className={input}
        />
      </label>

      <div className="flex items-center gap-4">
        <button className="rounded bg-black px-4 py-2 text-sm text-white">
          Create request
        </button>
        <Link href={returnTo} className="text-sm underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
