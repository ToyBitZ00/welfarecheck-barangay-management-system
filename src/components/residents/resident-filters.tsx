"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Checkbox, Input, Select } from "@/components/ui/primitives";
import type { ResidentFiltersProps } from "./types";

const fieldClassName =
  "min-h-touch rounded-control border border-border bg-surface px-3 text-sm font-normal text-ink shadow-soft outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-border-strong focus-visible:ring-2 focus-visible:ring-focus-ring/40";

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
      </label>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
        <label className="flex w-full min-w-0 flex-col gap-1 sm:w-auto">
          <span className="sr-only">All Sectors</span>
          <Select
            aria-label="Filter by sector"
            value={sector}
            onChange={(event) => updateFilter("sector", event.target.value)}
            className={`${fieldClassName} w-full cursor-pointer sm:min-w-[9rem]`}
          >
            <option value="">All Sectors</option>
            <option value="pwd">PWD</option>
            <option value="solo_parent">Solo parent</option>
            <option value="senior">Senior citizen</option>
            <option value="4ps">4Ps</option>
          </Select>
        </label>
        <label className="flex w-full min-w-0 flex-col gap-1 sm:w-auto">
          <span className="sr-only">All Statuses</span>
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => updateFilter("status", event.target.value)}
            className={`${fieldClassName} w-full cursor-pointer sm:min-w-[9rem]`}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="transferred_out">Transferred out</option>
            <option value="deceased">Deceased</option>
          </Select>
        </label>
        <label className="flex min-h-touch cursor-pointer items-center gap-2 text-sm font-normal text-ink-muted">
          <Checkbox
            checked={showArchived}
            onChange={(event) =>
              updateFilter("archived", event.target.checked ? "true" : "")
            }
            className="size-4 accent-accent"
          />
          Show Archived
        </label>
      </div>
    </div>
  );
}
