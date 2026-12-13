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
      params.delete("page");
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
    params.delete("page");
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
    <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
      <label className="relative block w-full min-w-0 sm:w-72 sm:flex-none">
        <span className="sr-only">Search Name</span>
        <span className="wc-search-icon" aria-hidden="true">
          <svg
            viewBox="0 0 20 20"
            className="size-4 fill-none stroke-current"
          >
            <circle cx="9" cy="9" r="5.5" strokeWidth="1.5" />
            <path
              d="M13.5 13.5 17 17"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <Input
          ref={searchRef}
          name="q"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Search Name"
          aria-label="Search residents by name"
          className="wc-field wc-field-search"
        />
      </label>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
        <label className="flex w-full min-w-0 flex-col gap-1 sm:w-auto">
          <span className="sr-only">All Sectors</span>
          <Select
            aria-label="Filter by sector"
            value={sector}
            onChange={(event) => updateFilter("sector", event.target.value)}
            className="wc-select"
          >
            <option value="">All Sectors</option>
            <option value="voter">Registered voter</option>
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
            className="wc-select"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="transferred_out">Transferred out</option>
            <option value="deceased">Deceased</option>
          </Select>
        </label>
        <label
          className="flex cursor-pointer items-center gap-2 text-base font-normal"
          style={{ minHeight: "var(--touch)", color: "var(--ink-muted)" }}
        >
          <Checkbox
            checked={showArchived}
            onChange={(event) =>
              updateFilter("archived", event.target.checked ? "true" : "")
            }
            className="size-4"
            style={{ accentColor: "var(--accent)" }}
          />
          Show Archived
        </label>
      </div>
    </div>
  );
}
