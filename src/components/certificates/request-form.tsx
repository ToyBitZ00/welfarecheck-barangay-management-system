"use client";

import { useState } from "react";
import Link from "next/link";
import type { CertificateRequestFormProps } from "./types";
import { Button, FormField, Input, Select } from "@/components/ui/primitives";

const PURPOSES = [
  "Medical Assistance",
  "Educational Assistance",
  "Financial Assistance",
  "Burial Assistance",
  "Employment",
  "Other",
];
const input = "w-full rounded-control border p-control text-sm";

export default function CertificateRequestForm({
  residents,
  certificateTypes,
  selectedResidentId,
  returnTo,
  action,
}: CertificateRequestFormProps) {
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
    <form action={action} className="grid max-w-lg gap-4">
      <Input type="hidden" name="return_to" value={returnTo} />
      {selectedResidentId ? (
        <>
          <Input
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
        <FormField label="Resident" className="grid gap-1 text-sm">
          <Select name="resident_id" required defaultValue="" className={input}>
            <option value="" disabled>
              Select a resident
            </option>
            {residents.map((resident) => (
              <option key={resident.id} value={resident.id}>
                {resident.last_name}, {resident.first_name}
              </option>
            ))}
          </Select>
        </FormField>
      )}

      <FormField label="Certificate type" className="grid gap-1 text-sm">
        <Select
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
        </Select>
      </FormField>
      {selectedType?.requires_appearance && (
        <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Needs in-person release: the resident must appear at the barangay for
          thumbmark and signature verification. This type cannot be issued
          online.
        </p>
      )}

      <FormField label="Purpose" className="grid gap-1 text-sm">
        <Select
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
        </Select>
      </FormField>
      {purposeChoice === "Other" && (
        <FormField label="Specify purpose" className="grid gap-1 text-sm">
          <Input
            name="purpose_other"
            required
            maxLength={200}
            className={input}
          />
        </FormField>
      )}

      <FormField label="Fee" className="grid gap-1 text-sm">
        <Input
          name="fee_amount"
          type="number"
          min="0"
          step="0.01"
          required
          value={feeAmount}
          onChange={(event) => setFeeAmount(event.target.value)}
          className={input}
        />
      </FormField>

      <div className="flex items-center gap-4">
        <Button className="rounded-control bg-action px-4 py-2 text-sm text-white">
          Create request
        </Button>
        <Link href={returnTo} className="text-sm underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
