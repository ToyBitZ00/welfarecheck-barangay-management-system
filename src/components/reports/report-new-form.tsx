"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Button,
  FormField,
  PageHeader,
  Select,
} from "@/components/ui/primitives";
import type { ReportNewFormProps, ReportPeriodKind } from "./types";

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 8 }, (_, index) => currentYear - index);

export default function ReportNewForm({
  reportTypes,
  createReport,
  error,
}: ReportNewFormProps) {
  const [periodKind, setPeriodKind] = useState<ReportPeriodKind>("monthly");

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title="New report"
        titleClassName="mb-4 text-2xl font-semibold"
      />
      {error && (
        <p role="alert" className="mb-2 text-sm text-red-600">
          {error}
        </p>
      )}
      <form action={createReport} className="grid gap-4">
        <FormField
          label="Report type"
          htmlFor="report_type_id"
          className="grid gap-1 text-sm"
        >
          <Select
            id="report_type_id"
            name="report_type_id"
            required
            className="w-full rounded-control border p-control text-sm"
            defaultValue={reportTypes[0]?.id ?? ""}
          >
            {reportTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField
          label="Period kind"
          htmlFor="period_kind"
          className="grid gap-1 text-sm"
        >
          <Select
            id="period_kind"
            name="period_kind"
            required
            value={periodKind}
            onChange={(event) =>
              setPeriodKind(event.target.value as ReportPeriodKind)
            }
            className="w-full rounded-control border p-control text-sm"
          >
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="semiannual">Semiannual</option>
            <option value="yearly">Yearly</option>
          </Select>
        </FormField>

        <FormField label="Year" htmlFor="year" className="grid gap-1 text-sm">
          <Select
            id="year"
            name="year"
            required
            className="w-full rounded-control border p-control text-sm"
            defaultValue={String(currentYear)}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Select>
        </FormField>

        {periodKind === "monthly" && (
          <FormField
            label="Month"
            htmlFor="month"
            className="grid gap-1 text-sm"
          >
            <Select
              id="month"
              name="month"
              required
              className="w-full rounded-control border p-control text-sm"
              defaultValue={String(new Date().getMonth() + 1)}
            >
              {Array.from({ length: 12 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {new Date(2000, index, 1).toLocaleString("en-PH", {
                    month: "long",
                  })}
                </option>
              ))}
            </Select>
          </FormField>
        )}

        {periodKind === "quarterly" && (
          <FormField
            label="Quarter"
            htmlFor="quarter"
            className="grid gap-1 text-sm"
          >
            <Select
              id="quarter"
              name="quarter"
              required
              className="w-full rounded-control border p-control text-sm"
              defaultValue="1"
            >
              <option value="1">Q1 (Jan–Mar)</option>
              <option value="2">Q2 (Apr–Jun)</option>
              <option value="3">Q3 (Jul–Sep)</option>
              <option value="4">Q4 (Oct–Dec)</option>
            </Select>
          </FormField>
        )}

        {periodKind === "semiannual" && (
          <FormField label="Half" htmlFor="half" className="grid gap-1 text-sm">
            <Select
              id="half"
              name="half"
              required
              className="w-full rounded-control border p-control text-sm"
              defaultValue="1"
            >
              <option value="1">1st Half (Jan–Jun)</option>
              <option value="2">2nd Half (Jul–Dec)</option>
            </Select>
          </FormField>
        )}

        <div className="flex gap-2">
          <Button className="rounded-control bg-action px-4 py-2 text-sm text-white">
            Create draft
          </Button>
          <Link
            href="/dashboard/reports"
            className="px-2 py-2 text-sm underline"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
