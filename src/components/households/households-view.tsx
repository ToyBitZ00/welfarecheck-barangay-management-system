import {
  Button,
  EmptyState,
  Input,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { HouseholdsViewProps } from "./types";

const input = "rounded-control border p-control text-sm";

export default function HouseholdsView({
  households,
  role,
  error,
  addHousehold,
  deleteHousehold,
}: HouseholdsViewProps) {
  return (
    <div>
      <PageHeader
        title="Households"
        titleClassName="mb-4 text-2xl font-semibold"
      />
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {role !== "captain" && (
        <form action={addHousehold} className="mb-6 flex flex-wrap gap-2">
          <Input
            name="household_no"
            placeholder="Household no."
            required
            className={input}
          />
          <Input
            name="address"
            placeholder="Address"
            required
            className={`${input} w-72`}
          />
          <Input name="purok" placeholder="Purok" className={input} />
          <Button className="rounded-control bg-action px-3 py-2 text-sm text-white">
            Add household
          </Button>
        </form>
      )}
      <Table className="w-full text-left text-sm">
        <TableHead>
          <TableRow className="border-b">
            <TableHeaderCell className="p-2">No.</TableHeaderCell>
            <TableHeaderCell className="p-2">Address</TableHeaderCell>
            <TableHeaderCell className="p-2">Purok</TableHeaderCell>
            <TableHeaderCell className="p-2">Members</TableHeaderCell>
            <TableHeaderCell className="p-2" />
          </TableRow>
        </TableHead>
        <TableBody>
          {households.map((household) => (
            <TableRow key={household.id} className="border-b">
              <TableCell className="p-2">{household.household_no}</TableCell>
              <TableCell className="p-2">{household.address}</TableCell>
              <TableCell className="p-2">{household.purok}</TableCell>
              <TableCell className="p-2">
                {household.residents?.[0]?.count ?? 0}
              </TableCell>
              <TableCell className="p-2">
                {(role === "admin" || role === "secretary") && (
                  <form action={deleteHousehold}>
                    <Input type="hidden" name="id" value={household.id} />
                    <ConfirmDialog
                      confirmation={`Delete household ${household.household_no}? This cannot be undone.`}
                      className="text-red-600 underline"
                    >
                      Delete
                    </ConfirmDialog>
                  </form>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!households.length && (
        <EmptyState className="mt-4 text-gray-500">
          No households yet.
        </EmptyState>
      )}
    </div>
  );
}
