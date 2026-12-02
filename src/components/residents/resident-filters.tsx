"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Checkbox, Input, Select } from "@/components/ui/primitives";
import type { ResidentFiltersProps } from "./types";

export default function ResidentFilters({
  query,
  sector,
  status,
  showArchived,
  focusSearch = false,
}: ResidentFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [term, setTerm] = useState(query);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!focusSearch) return;
    searchRef.current?.focus();
  }, [focusSearch]);

  useEffect(() => {
    if (term.trim() === query) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("focus");
      if (term.trim()) params.set("q", term.trim());
      else params.delete("q");
      const suffix = params.toString();
      router.replace(suffix ? `${pathname}?${suffix}` : pathname, {
        scroll: false,
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [pathname, query, router, searchParams, term]);

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("focus");
    if (term.trim()) params.set("q", term.trim());
    else params.delete("q");
    if (value) params.set(key, value);
    else params.delete(key);
    const suffix = params.toString();
    router.replace(suffix ? `${pathname}?${suffix}` : pathname, {
      scroll: false,
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Input
        ref={searchRef}
        name="q"
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        placeholder="Search name"
        aria-label="Search residents by name"
        className="w-64 rounded-control border p-control text-sm"
      />
      <Select
        aria-label="Filter by sector"
        value={sector}
        onChange={(event) => updateFilter("sector", event.target.value)}
        className="rounded-control border p-control text-sm"
      >
        <option value="">All sectors</option>
        <option value="voter">Registered voter</option>
        <option value="pwd">PWD</option>
        <option value="solo_parent">Solo parent</option>
        <option value="senior">Senior citizen</option>
        <option value="4ps">4Ps</option>
      </Select>
      <Select
        aria-label="Filter by status"
        value={status}
        onChange={(event) => updateFilter("status", event.target.value)}
        className="rounded-control border p-control text-sm"
      >
        <option value="">All statuses</option>
        <option value="active">Active</option>
        <option value="transferred_out">Transferred out</option>
        <option value="deceased">Deceased</option>
      </Select>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={showArchived}
          onChange={(event) =>
            updateFilter("archived", event.target.checked ? "true" : "")
          }
        />
        Show archived
      </label>
    </div>
  );
}
