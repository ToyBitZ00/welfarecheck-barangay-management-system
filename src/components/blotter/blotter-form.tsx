"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import {
  Button,
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import PartyPicker from "./party-picker";
import type {
  BlotterActionState,
  BlotterParty,
  BlotterType,
  BlotterFormProps,
} from "./types";

export default function BlotterForm({
  action,
  entry,
  parties: initialParties,
  categories,
  defaultIncidentAt,
  searchResidents,
}: BlotterFormProps) {
  const [state, formAction, pending] = useActionState<
    BlotterActionState,
    FormData
  >(action, {});
  const [entryType, setEntryType] = useState<BlotterType>(
    entry?.entry_type ?? "formal_complaint"
  );
  const [parties, setParties] = useState<BlotterParty[]>(
    initialParties ??
      (entry
        ? []
        : [
            {
              role: "complainant",
              full_name: "",
              address: null,
              contact_number: null,
            },
          ])
  );
  const [incidentAt, setIncidentAt] = useState(
    entry ? toManilaDatetime(entry.incident_at) : defaultIncidentAt
  );
  const [location, setLocation] = useState(entry?.incident_location ?? "");
  const activeCategories = categories.filter((item) => item.is_active);
  const currentCategory = entry?.category
    ? categories.find((item) => item.code === entry.category)
    : undefined;
  const selectableCategories =
    currentCategory && !currentCategory.is_active
      ? [...activeCategories, currentCategory]
      : activeCategories;
  const [category, setCategory] = useState(
    entry?.category ?? selectableCategories[0]?.code ?? ""
  );
  const [narrative, setNarrative] = useState(entry?.narrative ?? "");

  const snapshot = useMemo(
    () =>
      JSON.stringify({
        entryType,
        incidentAt,
        location,
        category,
        narrative,
        parties,
      }),
    [entryType, incidentAt, location, category, narrative, parties]
  );
  const initialSnapshot = useMemo(
    () =>
      entry
        ? JSON.stringify({
            entryType: entry.entry_type,
            incidentAt: toManilaDatetime(entry.incident_at),
            location: entry.incident_location,
            category: entry.category ?? "",
            narrative: entry.narrative,
            parties: initialParties ?? [],
          })
        : JSON.stringify({
            entryType: "formal_complaint",
            incidentAt: defaultIncidentAt,
            location: "",
            category: "",
            narrative: "",
            parties: [
              {
                role: "complainant",
                full_name: "",
                address: null,
                contact_number: null,
              },
            ],
          }),
    [entry, initialParties, defaultIncidentAt]
  );

  useEffect(() => {
    function beforeUnload(event: BeforeUnloadEvent) {
      if (snapshot !== initialSnapshot) {
        event.preventDefault();
        event.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [snapshot, initialSnapshot]);

  const input = "w-full rounded-control border p-control text-sm";
  return (
    <form action={formAction} className="grid max-w-2xl gap-4">
      <Input type="hidden" name="entry_type" value={entryType} />
      <Input type="hidden" name="parties" value={JSON.stringify(parties)} />
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <FormField
        label="Entry type"
        htmlFor="entry_type"
        error={state.fields?.entry_type}
        className="grid gap-1 text-sm"
      >
        <Select
          id="entry_type"
          value={entryType}
          onChange={(event) => setEntryType(event.target.value as BlotterType)}
          disabled={!!entry}
          className={input}
        >
          <option value="formal_complaint">Formal complaint</option>
          <option value="record_only">Record only</option>
        </Select>
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Incident date and time"
          htmlFor="incident_at"
          error={state.fields?.incident_at}
          className="grid gap-1 text-sm"
        >
          <Input
            id="incident_at"
            name="incident_at"
            type="datetime-local"
            required
            value={incidentAt}
            onChange={(event) => setIncidentAt(event.target.value)}
            className={input}
          />
        </FormField>
        <FormField
          label="Location"
          htmlFor="incident_location"
          error={state.fields?.incident_location}
          className="grid gap-1 text-sm"
        >
          <Input
            id="incident_location"
            name="incident_location"
            required
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className={input}
          />
        </FormField>
      </div>
      <FormField
        label="Category"
        htmlFor="category"
        error={state.fields?.category}
        className="grid gap-1 text-sm"
      >
        <Select
          id="category"
          name="category"
          required
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={input}
        >
          <option value="" disabled>
            Select a category
          </option>
          {selectableCategories.map((option) => (
            <option key={option.code} value={option.code}>
              {option.name}
              {!option.is_active ? " (inactive)" : ""}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField
        label="Narrative"
        htmlFor="narrative"
        error={state.fields?.narrative}
        className="grid gap-1 text-sm"
      >
        <Textarea
          id="narrative"
          name="narrative"
          required
          rows={8}
          value={narrative}
          onChange={(event) => setNarrative(event.target.value)}
          className={input}
        />
      </FormField>
      <PartyPicker
        parties={parties}
        setParties={setParties}
        searchResidents={searchResidents}
      />
      {(state.fields?.parties || state.fields?.respondent) && (
        <p role="alert" className="text-sm text-red-600">
          {state.fields.parties ?? state.fields.respondent}
        </p>
      )}
      <div className="flex gap-3">
        <Button
          disabled={pending}
          className="rounded-control bg-action px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {entry ? "Save changes" : "Create blotter entry"}
        </Button>
        <Link
          href={entry ? `/dashboard/blotter/${entry.id}` : "/dashboard/blotter"}
          className="px-2 py-2 text-sm underline"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

function toManilaDatetime(value: string) {
  const date = new Date(value);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
