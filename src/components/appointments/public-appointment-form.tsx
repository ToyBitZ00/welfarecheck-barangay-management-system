"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  Button,
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import type {
  AppointmentActionState,
  PublicAppointmentFormProps,
} from "./types";

const inputClass = "rounded-control border p-control w-full text-sm";

export default function PublicAppointmentForm({
  info,
  documentTypes,
  action,
}: PublicAppointmentFormProps) {
  const [state, formAction, pending] = useActionState<
    AppointmentActionState,
    FormData
  >(action, {});
  const defaultTypeId = documentTypes[0]?.id ?? "";
  const [useOther, setUseOther] = useState(documentTypes.length === 0);

  const name = info.barangay?.trim() || "Barangay";
  const place = [info.municipality, info.province]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");

  if (!info.appointments_enabled) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-10">
        <Link href="/" className="text-sm underline">
          Back to public page
        </Link>
        <h1 className="text-2xl font-semibold">Request an appointment</h1>
        <p className="text-sm text-stone-700">
          Online appointment requests are currently unavailable. Please visit
          the barangay hall during office hours.
        </p>
        {info.appointments_note?.trim() ? (
          <p className="rounded border bg-stone-50 p-3 text-sm whitespace-pre-wrap">
            {info.appointments_note.trim()}
          </p>
        ) : null}
      </div>
    );
  }

  if (state.success) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-10">
        <Link href="/" className="text-sm underline">
          Back to public page
        </Link>
        <h1 className="text-2xl font-semibold">Request received</h1>
        <p className="text-sm leading-relaxed text-stone-700">
          Your appointment request was submitted. Staff will review it and
          contact you using the mobile number you provided. Bring a valid ID
          when you visit; thumbmark or signature documents are done in person.
        </p>
        <Link
          href="/appointments"
          className="inline-block text-sm font-medium underline"
        >
          Submit another request
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-10">
      <div className="space-y-2">
        <Link href="/" className="text-sm underline">
          Back to public page
        </Link>
        <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
          {name}
          {place ? ` · ${place}` : ""}
        </p>
        <h1 className="text-2xl font-semibold text-emerald-950">
          Request an appointment
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          Book a visit to request a barangay document. The appointment only
          reserves your slot — signing or thumbmark happens at the hall.
        </p>
        {info.appointments_note?.trim() ? (
          <p className="rounded border border-emerald-900/10 bg-emerald-50/60 p-3 text-sm whitespace-pre-wrap text-stone-800">
            {info.appointments_note.trim()}
          </p>
        ) : null}
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="space-y-4">
        <FormField
          label="Full name"
          htmlFor="requester_name"
          error={state.fields?.requester_name}
        >
          <Input
            id="requester_name"
            name="requester_name"
            required
            autoComplete="name"
            className={inputClass}
          />
        </FormField>

        <FormField
          label="Mobile number"
          htmlFor="contact_no"
          error={state.fields?.contact_no}
        >
          <Input
            id="contact_no"
            name="contact_no"
            required
            inputMode="numeric"
            pattern="09[0-9]{9}"
            placeholder="09XXXXXXXXX"
            maxLength={11}
            className={inputClass}
          />
        </FormField>

        <FormField
          label="Document"
          htmlFor="document_type_id"
          error={state.fields?.document_type_id}
        >
          <Select
            id="document_type_id"
            name="document_type_id"
            className={inputClass}
            defaultValue={defaultTypeId}
            onChange={(event) => setUseOther(event.target.value === "")}
          >
            {documentTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
                {type.requires_appearance ? " (in-person)" : ""}
              </option>
            ))}
            <option value="">Other / not listed</option>
          </Select>
        </FormField>

        {(useOther || documentTypes.length === 0) && (
          <FormField
            label="Other document name"
            htmlFor="document_label"
            error={state.fields?.document_label}
          >
            <Input
              id="document_label"
              name="document_label"
              className={inputClass}
              placeholder="e.g. Certificate of Residency"
            />
          </FormField>
        )}

        <FormField
          label="Preferred date"
          htmlFor="preferred_date"
          error={state.fields?.preferred_date}
        >
          <Input
            id="preferred_date"
            name="preferred_date"
            type="date"
            required
            className={inputClass}
          />
        </FormField>

        <FormField
          label="Preferred time"
          htmlFor="preferred_time"
          error={state.fields?.preferred_time}
        >
          <Select
            id="preferred_time"
            name="preferred_time"
            className={inputClass}
            defaultValue="morning"
          >
            <option value="morning">Morning</option>
            <option value="afternoon">Afternoon</option>
          </Select>
        </FormField>

        <FormField label="Purpose (optional)" htmlFor="purpose">
          <Textarea
            id="purpose"
            name="purpose"
            rows={3}
            className={inputClass}
            placeholder="Why do you need this document?"
          />
        </FormField>

        <Button
          type="submit"
          disabled={pending}
          className="rounded-control bg-emerald-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "Submitting…" : "Submit request"}
        </Button>
      </form>
    </div>
  );
}
