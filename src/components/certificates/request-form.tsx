"use client";

import { useEffect, useState } from "react";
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

export default function CertificateRequestForm({
  residents,
  certificateTypes,
  selectedResidentId,
  returnTo,
  action,
  onCancel,
  onDirtyChange,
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
  const [dirty, setDirty] = useState(false);
  const selectedType = certificateTypes.find((type) => type.id === typeId);

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  function markDirty() {
    setDirty(true);
  }

  function changeType(id: string) {
    setTypeId(id);
    const type = certificateTypes.find((item) => item.id === id);
    setFeeAmount(String(type?.fee ?? 0));
    markDirty();
  }

  return (
    <form action={action} className="wc-form-stack w-full">
      <Input type="hidden" name="return_to" value={returnTo} />
      {selectedResidentId ? (
        <>
          <Input
            type="hidden"
            name="resident_id"
            value={selectedResidentId}
          />
          <p className="text-base" style={{ color: "var(--ink)" }}>
            Resident:{" "}
            {selectedResident
              ? `${selectedResident.last_name}, ${selectedResident.first_name}`
              : "Selected resident"}
          </p>
        </>
      ) : (
        <FormField
          label="Resident"
          className="grid gap-1 text-base font-medium"
        >
          <Select
            name="resident_id"
            required
            defaultValue=""
            className="wc-select"
            onChange={markDirty}
          >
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

      <FormField
        label="Certificate type"
        className="grid gap-1 text-base font-medium"
      >
        <Select
          name="type_id"
          required
          value={typeId}
          onChange={(event) => changeType(event.target.value)}
          className="wc-select"
        >
          {certificateTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </Select>
      </FormField>
      {selectedType?.requires_appearance && (
        <p
          className="rounded-control px-4 py-4 text-sm"
          style={{
            border: "1px solid color-mix(in srgb, var(--accent) 55%, transparent)",
            background: "var(--accent-muted)",
            color: "var(--ink)",
          }}
        >
          Needs in-person release: the resident must appear at the barangay for
          thumbmark and signature verification. This type cannot be issued
          online.
        </p>
      )}

      <FormField label="Purpose" className="grid gap-1 text-base font-medium">
        <Select
          name="purpose_choice"
          required
          value={purposeChoice}
          onChange={(event) => {
            setPurposeChoice(event.target.value);
            markDirty();
          }}
          className="wc-select"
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
        <FormField
          label="Specify purpose"
          className="grid gap-1 text-base font-medium"
        >
          <Input
            name="purpose_other"
            required
            maxLength={200}
            className="wc-field"
            onChange={markDirty}
          />
        </FormField>
      )}

      <FormField label="Fee" className="grid gap-1 text-base font-medium">
        <Input
          name="fee_amount"
          type="number"
          min="0"
          step="0.01"
          required
          value={feeAmount}
          onChange={(event) => {
            setFeeAmount(event.target.value);
            markDirty();
          }}
          className="wc-field"
        />
      </FormField>

      <div className="mt-2 flex w-full flex-col gap-2 sm:flex-row sm:items-center">
        <Button type="submit" className="wc-btn wc-btn-primary wc-btn-row">
          Create request
        </Button>
        {onCancel ? (
          <Button
            type="button"
            className="wc-btn wc-btn-secondary wc-btn-row"
            onClick={onCancel}
          >
            Cancel
          </Button>
        ) : (
          <Link href={returnTo} className="wc-link-action justify-center sm:justify-start">
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
