import {
  EmptyState,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import HouseholdAddButton from "./household-add-button";
import HouseholdDeleteButton from "./household-delete-button";
import type { HouseholdsViewProps } from "./types";

export default function HouseholdsView({
  households,
  role,
  error,
  addHousehold,
  deleteHousehold,
}: HouseholdsViewProps) {
  return (
    <div className="w-full max-w-full" style={{ color: "var(--ink)" }}>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 lg:gap-8">
        <PageHeader
          title="Households"
          titleClassName="font-sans text-3xl font-extrabold leading-none tracking-tight text-[color:var(--ink)] sm:text-4xl"
        />
        {role !== "captain" && (
          <div className="flex w-full shrink-0 sm:w-48">
            <HouseholdAddButton action={addHousehold} />
          </div>
        )}
      </div>
      {error ? (
        <div
          role="alert"
          className="mb-6 rounded-panel px-4 py-3 text-base shadow-soft"
          style={{
            border:
              "1px solid color-mix(in srgb, var(--danger) 30%, transparent)",
            background: "var(--danger-soft)",
            color: "var(--danger)",
          }}
        >
          {error}
        </div>
      ) : null}

      <div className="wc-panel">
        {households.length ? (
          <div className="overflow-x-auto">
            <Table className="w-full min-w-[40rem] border-separate border-spacing-0 text-left text-base leading-normal">
              <TableHead>
                <TableRow className="wc-table-head">
                  <TableHeaderCell className="rounded-l-panel px-4 py-3 text-base first:pl-5">
                    No.
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Address
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Purok
                  </TableHeaderCell>
                  <TableHeaderCell className="px-4 py-3 text-base">
                    Members
                  </TableHeaderCell>
                  <TableHeaderCell className="rounded-r-panel px-4 py-3 text-base last:pr-5">
                    Actions
                  </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {households.map((household) => (
                  <TableRow key={household.id} className="wc-row">
                    <TableCell
                      className="px-4 py-3 first:pl-5 font-normal"
                      style={{
                        borderBottom:
                          "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                      }}
                    >
                      {household.household_no}
                    </TableCell>
                    <TableCell
                      className="px-4 py-3 font-normal"
                      style={{
                        borderBottom:
                          "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                      }}
                    >
                      {household.address}
                    </TableCell>
                    <TableCell
                      className="px-4 py-3 font-normal"
                      style={{
                        borderBottom:
                          "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                        color: household.purok
                          ? undefined
                          : "var(--ink-muted)",
                      }}
                    >
                      {household.purok || "—"}
                    </TableCell>
                    <TableCell
                      className="px-4 py-3 font-normal"
                      style={{
                        borderBottom:
                          "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                      }}
                    >
                      {household.residents?.[0]?.count ?? 0}
                    </TableCell>
                    <TableCell
                      className="px-4 py-3 last:pr-5"
                      style={{
                        borderBottom:
                          "1px solid color-mix(in srgb, var(--border) 40%, transparent)",
                      }}
                    >
                      {(role === "admin" || role === "secretary") && (
                        <HouseholdDeleteButton
                          action={deleteHousehold}
                          householdId={household.id}
                          householdNo={household.household_no}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState className="px-4 py-10 text-center text-base text-[color:var(--ink-muted)]">
            No households yet.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
