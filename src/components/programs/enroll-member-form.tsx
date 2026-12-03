"use client";

import { useActionState, useEffect, useState } from "react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import { isSenior } from "@/components/residents/resident-utils";
import type {
  ProgramAction,
  ProgramActionState,
  ResidentSearchResult,
} from "./types";

type EnrollMemberFormProps = {
  action: ProgramAction;
  searchResidents: (query: string) => Promise<ResidentSearchResult[]>;
  programTypeCode: string;
  showReferralNote: boolean;
  disabled?: boolean;
};

export default function EnrollMemberForm({
  action,
  searchResidents,
  programTypeCode,
  showReferralNote,
  disabled,
}: EnrollMemberFormProps) {
  const [state, formAction, pending] = useActionState<
    ProgramActionState,
    FormData
  >(action, {});
  const [selected, setSelected] = useState<ResidentSearchResult | null>(null);
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<ResidentSearchResult[]>([]);
  const input = "w-full rounded-control border p-control text-sm";

  useEffect(() => {
    if (selected || query.trim().length < 2) {
      return;
    }
    const timeout = window.setTimeout(async () => {
      const results = await searchResidents(query);
      setMatches(results);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [query, searchResidents, selected]);

  const softWarning =
    selected &&
    ((programTypeCode === "senior_group" && !isSenior(selected.birthdate)) ||
      (programTypeCode === "pwd_group" && !selected.is_pwd));

  if (disabled) {
    return (
      <p className="text-sm text-gray-600">
        Enrollment is closed for this program.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded border p-3">
      <h3 className="text-sm font-medium">Enroll resident</h3>
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <input type="hidden" name="resident_id" value={selected?.id ?? ""} />

      <label className="block space-y-1 text-sm">
        <span>Search active residents</span>
        {selected ? (
          <div className="flex items-center justify-between rounded border p-2">
            <div>
              <p className="font-medium">{selected.full_name}</p>
              <p className="text-xs text-gray-600">
                Born {selected.birthdate}
                {selected.purok ? ` · Purok ${selected.purok}` : ""}
                {selected.is_pwd ? " · PWD" : ""}
              </p>
            </div>
            <Button
              type="button"
              className="text-sm underline"
              onClick={() => {
                setSelected(null);
                setQuery("");
                setMatches([]);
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
                setQuery(event.target.value);
                setMatches([]);
              }}
              placeholder="Type at least 2 letters"
              className={input}
            />
            {matches.length > 0 && (
              <ul className="rounded border text-sm">
                {matches.map((match) => (
                  <li key={match.id}>
                    <button
                      type="button"
                      className="w-full px-3 py-2 text-left hover:bg-gray-50"
                      onClick={() => {
                        setSelected(match);
                        setQuery(match.full_name);
                        setMatches([]);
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
        {state.fields?.resident_id && (
          <span className="text-red-600">{state.fields.resident_id}</span>
        )}
      </label>

      {softWarning && (
        <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {programTypeCode === "senior_group"
            ? "This resident is not marked as a senior citizen (age 60+). You can still enroll."
            : "This resident is not marked as PWD. You can still enroll."}
        </p>
      )}

      {showReferralNote && (
        <label className="block space-y-1 text-sm">
          <span>Referral note</span>
          <Textarea name="referral_note" rows={2} className={input} />
        </label>
      )}

      <label className="block space-y-1 text-sm">
        <span>Notes</span>
        <Textarea name="notes" rows={2} className={input} />
      </label>

      <Button
        type="submit"
        disabled={pending || !selected}
        className="rounded-control bg-action px-3 py-2 text-sm text-white disabled:opacity-60"
      >
        {pending ? "Enrolling…" : "Enroll"}
      </Button>
    </form>
  );
}
