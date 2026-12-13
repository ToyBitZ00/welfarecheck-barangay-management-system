"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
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
import "./public-appointment.css";

function ApptCornerWave({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M0 0H260C220 28 198 58 188 96C176 142 148 178 96 200C58 216 28 220 0 220V0Z"
        fill="var(--login-green-deep)"
      />
      <path
        d="M0 0H210C178 36 162 68 154 104C144 148 118 176 72 194C40 208 18 214 0 216V0Z"
        fill="var(--login-green)"
      />
      <path
        d="M0 0H155C132 40 120 72 114 108C106 150 84 172 46 188C24 198 10 204 0 206V0Z"
        fill="var(--login-green-mid)"
      />
      <path
        d="M0 18C72 22 128 48 152 96C176 144 210 168 268 176"
        stroke="var(--login-gold)"
        strokeWidth="10"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ApptShell({ children }: { children: ReactNode }) {
  return (
    <main className="wc-appt-page">
      <div className="wc-appt-seals" aria-hidden="true">
        <Image
          src="/assets/barangay-seal.png"
          alt=""
          className="wc-appt-seal wc-appt-seal-left"
          width={480}
          height={480}
          sizes="(max-width: 768px) 40vw, 480px"
          priority
        />
        <Image
          src="/assets/spusm-seal.png"
          alt=""
          className="wc-appt-seal wc-appt-seal-right"
          width={480}
          height={480}
          sizes="(max-width: 768px) 40vw, 480px"
          priority
        />
      </div>

      <ApptCornerWave className="wc-appt-corner wc-appt-corner-tl" />
      <ApptCornerWave className="wc-appt-corner wc-appt-corner-br" />

      <Link href="/" className="wc-appt-back" aria-label="Back to public page">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M15 18 9 12l6-6"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back
      </Link>

      <div className="wc-appt-card">{children}</div>
    </main>
  );
}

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
  const placeLine = place ? `${name} · ${place}` : name;

  if (!info.appointments_enabled) {
    return (
      <ApptShell>
        <h1 className="wc-appt-title">Request an appointment</h1>
        <p className="wc-appt-lead">
          Online appointment requests are currently unavailable. Please visit
          the barangay hall during office hours.
        </p>
        {info.appointments_note?.trim() ? (
          <p className="wc-appt-note">{info.appointments_note.trim()}</p>
        ) : null}
      </ApptShell>
    );
  }

  if (state.success) {
    return (
      <ApptShell>
        <h1 className="wc-appt-title">Request received</h1>
        <p className="wc-appt-lead">
          Your appointment request was submitted. Staff will review it and
          contact you using the mobile number you provided. Bring a valid ID
          when you visit; thumbmark or signature documents are done in person.
        </p>
        <Link href="/appointments" className="wc-appt-link">
          Submit another request
        </Link>
      </ApptShell>
    );
  }

  return (
    <ApptShell>
      <p className="wc-appt-eyebrow">{placeLine}</p>
      <h1 className="wc-appt-title">Request an appointment</h1>
      <p className="wc-appt-lead">
        Book a visit to request a barangay document. The appointment only
        reserves your slot — signing or thumbmark happens at the hall.
      </p>
      {info.appointments_note?.trim() ? (
        <p className="wc-appt-note">{info.appointments_note.trim()}</p>
      ) : null}

      {state.error ? (
        <p role="alert" className="wc-appt-alert">
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="wc-appt-form">
        <FormField
          label="Full name"
          htmlFor="requester_name"
          error={state.fields?.requester_name}
          className="wc-appt-field wc-appt-field-d1"
        >
          <Input
            id="requester_name"
            name="requester_name"
            required
            autoComplete="name"
            className="wc-field"
          />
        </FormField>

        <FormField
          label="Mobile number"
          htmlFor="contact_no"
          error={state.fields?.contact_no}
          className="wc-appt-field wc-appt-field-d2"
        >
          <Input
            id="contact_no"
            name="contact_no"
            required
            inputMode="numeric"
            pattern="09[0-9]{9}"
            placeholder="09XXXXXXXXX"
            maxLength={11}
            className="wc-field"
          />
        </FormField>

        <FormField
          label="Document"
          htmlFor="document_type_id"
          error={state.fields?.document_type_id}
          className="wc-appt-field wc-appt-field-d3"
        >
          <Select
            id="document_type_id"
            name="document_type_id"
            className="wc-field"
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
            className="wc-appt-field wc-appt-field-d4"
          >
            <Input
              id="document_label"
              name="document_label"
              className="wc-field"
              placeholder="e.g. Certificate of Residency"
            />
          </FormField>
        )}

        <FormField
          label="Preferred date"
          htmlFor="preferred_date"
          error={state.fields?.preferred_date}
          className="wc-appt-field wc-appt-field-d5"
        >
          <Input
            id="preferred_date"
            name="preferred_date"
            type="date"
            required
            className="wc-field"
          />
        </FormField>

        <FormField
          label="Preferred time"
          htmlFor="preferred_time"
          error={state.fields?.preferred_time}
          className="wc-appt-field wc-appt-field-d6"
        >
          <Select
            id="preferred_time"
            name="preferred_time"
            className="wc-field"
            defaultValue="morning"
          >
            <option value="morning">Morning</option>
            <option value="afternoon">Afternoon</option>
          </Select>
        </FormField>

        <FormField
          label="Purpose (optional)"
          htmlFor="purpose"
          className="wc-appt-field wc-appt-field-d7"
        >
          <Textarea
            id="purpose"
            name="purpose"
            rows={3}
            className="wc-field"
            placeholder="Why do you need this document?"
          />
        </FormField>

        <div className="wc-appt-actions">
          <Button
            type="submit"
            disabled={pending}
            className="wc-btn wc-btn-primary"
          >
            {pending ? "Submitting…" : "Submit request"}
          </Button>
        </div>
      </form>
    </ApptShell>
  );
}
