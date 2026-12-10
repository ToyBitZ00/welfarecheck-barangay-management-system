"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import type {
  ResidentSearchResult,
  TransferActionState,
  TransferOutFormProps,
} from "./types";

export default function TransferOutForm({
  action,
  searchResidents,
  defaults,
  initialResident,
}: TransferOutFormProps) {
  const [state, formAction, pending] = useActionState<
    TransferActionState,
    FormData
  >(action, {});
  const [selected, setSelected] = useState<ResidentSearchResult | null>(
    initialResident ?? null
  );
  const [query, setQuery] = useState(initialResident?.full_name ?? "");
  const [matches, setMatches] = useState<ResidentSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const input = "w-full rounded-control border p-control";

  useEffect(() => {
    if (selected || query.trim().length < 2) {
      return;
    }
    const timeout = window.setTimeout(async () => {
      const results = await searchResidents(query);
      setMatches(results);
      setSearching(false);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [query, searchResidents, selected]);

  return (
    <form action={formAction} className="max-w-xl space-y-2">
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state.fields?.resident_id && (
        <p role="alert" className="text-sm text-red-600">
          {state.fields.resident_id}
        </p>
      )}

      <input type="hidden" name="resident_id" value={selected?.id ?? ""} />
      {selected && (
        <>
          <input type="hidden" name="first_name" value={selected.first_name} />
          <input
            type="hidden"
            name="middle_name"
            value={selected.middle_name ?? ""}
          />
          <input type="hidden" name="last_name" value={selected.last_name} />
          <input type="hidden" name="birthdate" value={selected.birthdate} />
          <input type="hidden" name="sex" value={selected.sex ?? ""} />
          <input
            type="hidden"
            name="civil_status"
            value={selected.civil_status ?? ""}
          />
          <input type="hidden" name="purok" value={selected.purok ?? ""} />
        </>
      )}

      <label className="block space-y-1 text-sm">
        <span>Resident (active)</span>
        {selected ? (
          <div className="flex items-center justify-between rounded border p-4">
            <div>
              <p className="font-medium">{selected.full_name}</p>
              <p className="text-xs text-gray-600">{selected.birthdate}</p>
            </div>
            <Button
              type="button"
              className="text-sm underline"
              onClick={() => {
                setSelected(null);
                setQuery("");
                setMatches([]);
                setSearching(false);
              }}
            >
              Change
            </Button>
          </div>
        ) : (
          <>
            <Input
              value={query}
              onChange={(event) => {
                const value = event.target.value;
                setMatches([]);
                setSearching(value.trim().length >= 2);
                setQuery(value);
              }}
              placeholder="Search by name"
              className={input}
            />
            {searching && <p className="text-xs text-gray-500">Searching…</p>}
            {matches.length > 0 && (
              <ul className="rounded border text-sm">
                {matches.map((match) => (
                  <li key={match.id}>
                    <button
                      type="button"
                      className="block w-full px-4 py-2 text-left hover:bg-gray-50"
                      onClick={() => {
                        setSelected(match);
                        setQuery(match.full_name);
                        setMatches([]);
                        setSearching(false);
                      }}
                    >
                      {match.full_name}
                      <span className="ml-2 text-xs text-gray-500">
                        {match.birthdate}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </label>

      <fieldset className="space-y-2 rounded border p-4">
        <legend className="px-1 text-sm font-medium">From (this barangay)</legend>
        <Input
          name="from_barangay"
          required
          defaultValue={defaults.barangay}
          placeholder="Barangay"
          className={input}
        />
        <Input
          name="from_municipality"
          defaultValue={defaults.municipality}
          placeholder="Municipality"
          className={input}
        />
        <Input
          name="from_province"
          defaultValue={defaults.province}
          placeholder="Province"
          className={input}
        />
      </fieldset>

      <fieldset className="space-y-2 rounded border p-4">
        <legend className="px-1 text-sm font-medium">To</legend>
        <Input
          name="to_barangay"
          required
          placeholder="Destination barangay"
          className={input}
        />
        <Input
          name="to_municipality"
          placeholder="Municipality"
          className={input}
        />
        <Input name="to_province" placeholder="Province" className={input} />
      </fieldset>

      <label className="block space-y-1 text-sm">
        <span>Notes</span>
        <Textarea name="notes" rows={3} className={input} />
      </label>

      <div className="flex gap-2">
        <Button
          disabled={pending || !selected}
          className="rounded-control bg-action px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : "Create transfer out"}
        </Button>
        <Link href="/dashboard/transfers" className="px-4 py-2 underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
