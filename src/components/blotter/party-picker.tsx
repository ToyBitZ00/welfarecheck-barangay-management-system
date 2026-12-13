"use client";

import { useEffect, useState } from "react";
import { Button, Input, Select } from "@/components/ui/primitives";
import type {
  BlotterParty,
  BlotterPartyRole,
  ResidentSearchResult,
} from "./types";

type PartyPickerProps = {
  parties: BlotterParty[];
  setParties: (parties: BlotterParty[]) => void;
  searchResidents: (query: string) => Promise<ResidentSearchResult[]>;
};

export default function PartyPicker({
  parties,
  setParties,
  searchResidents,
}: PartyPickerProps) {
  function updateParty(index: number, patch: Partial<BlotterParty>) {
    setParties(
      parties.map((party, partyIndex) =>
        partyIndex === index ? { ...party, ...patch } : party
      )
    );
  }

  return (
    <fieldset className="space-y-2 rounded border p-4">
      <legend className="px-1 text-sm font-medium">Parties</legend>
      {parties.map((party, index) => (
        <PartyRow
          key={index}
          party={party}
          index={index}
          updateParty={updateParty}
          removeParty={() =>
            setParties(parties.filter((_, partyIndex) => partyIndex !== index))
          }
          searchResidents={searchResidents}
        />
      ))}
      <Button
        type="button"
        onClick={() =>
          setParties([
            ...parties,
            {
              role: "witness",
              full_name: "",
              address: null,
              contact_number: null,
            },
          ])
        }
        className="h-8 rounded-control border px-4 py-1 text-sm"
      >
        Add party
      </Button>
    </fieldset>
  );
}

function PartyRow({
  party,
  index,
  updateParty,
  removeParty,
  searchResidents,
}: {
  party: BlotterParty;
  index: number;
  updateParty: (index: number, patch: Partial<BlotterParty>) => void;
  removeParty: () => void;
  searchResidents: (query: string) => Promise<ResidentSearchResult[]>;
}) {
  const [matches, setMatches] = useState<ResidentSearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (party.full_name.trim().length < 2) {
      return;
    }
    const timeout = window.setTimeout(async () => {
      const results = await searchResidents(party.full_name);
      setMatches(results);
      setSearching(false);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [party.full_name, searchResidents]);

  const input = "w-full rounded-control border p-control text-sm";
  return (
    <div className="grid gap-2 rounded border p-4">
      <div className="grid gap-2 sm:grid-cols-[var(--blotter-role-width)_1fr]">
        <Select
          value={party.role}
          onChange={(event) =>
            updateParty(index, {
              role: event.target.value as BlotterPartyRole,
            })
          }
          className={input}
        >
          <option value="complainant">Complainant</option>
          <option value="respondent">Respondent</option>
          <option value="witness">Witness</option>
        </Select>
        <Input
          value={party.full_name}
          onChange={(event) => {
            setMatches([]);
            setSearching(event.target.value.trim().length >= 2);
            updateParty(index, {
              full_name: event.target.value,
              resident_id: null,
            });
          }}
          placeholder="Full name"
          required
          className={input}
        />
      </div>
      {searching && (
        <p className="text-xs text-gray-500">Searching residents...</p>
      )}
      {!!matches.length && (
        <div className="space-y-1">
          {matches.map((match) => (
            <Button
              type="button"
              key={match.id}
              onClick={() =>
                updateParty(index, {
                  resident_id: match.id,
                  full_name: match.full_name,
                  address: match.address,
                  contact_number: match.contact_number,
                })
              }
              className="block min-h-8 rounded border px-2 py-1 text-left text-sm"
            >
              {match.full_name}
              {match.address ? ` - ${match.address}` : ""}
            </Button>
          ))}
        </div>
      )}
      <Input
        value={party.address ?? ""}
        onChange={(event) =>
          updateParty(index, { address: event.target.value })
        }
        placeholder="Address"
        className={input}
      />
      <Input
        value={party.contact_number ?? ""}
        onChange={(event) =>
          updateParty(index, { contact_number: event.target.value })
        }
        placeholder="09XXXXXXXXX"
        pattern="09[0-9]{9}"
        className={input}
      />
      <Button
        type="button"
        onClick={removeParty}
        className="justify-self-start text-sm text-red-600 underline"
      >
        Remove party
      </Button>
    </div>
  );
}
