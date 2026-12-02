import {
  Button,
  EmptyState,
  FormField,
  Input,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import type { BlotterCategoriesSettingsProps } from "@/components/reports/types";

export default function BlotterCategoriesView({
  categories,
  addCategory,
  renameCategory,
  setCategoryActive,
  error,
}: BlotterCategoriesSettingsProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Blotter categories"
        titleClassName="mb-2 text-2xl font-semibold"
      />
      <p className="mb-5 text-sm text-gray-600">
        Categories can be renamed or deactivated. Codes are set once from the
        name and never change. Existing blotter entries keep their category even
        if it is later deactivated.
      </p>
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <form action={addCategory} className="mb-8 grid max-w-md gap-3">
        <FormField
          label="Add category"
          htmlFor="name"
          className="grid gap-1 text-sm"
        >
          <Input
            id="name"
            name="name"
            required
            maxLength={120}
            placeholder="Category name"
            className="w-full rounded-control border p-control text-sm"
          />
        </FormField>
        <Button className="w-fit rounded-control bg-action px-4 py-2 text-sm text-white">
          Add
        </Button>
      </form>

      {categories.length === 0 ? (
        <EmptyState className="text-gray-500">No categories yet.</EmptyState>
      ) : (
        <Table className="w-full border-collapse text-sm">
          <TableHead>
            <TableRow className="border-b text-left">
              <TableHeaderCell className="py-2 pr-3 font-medium">
                Name
              </TableHeaderCell>
              <TableHeaderCell className="py-2 pr-3 font-medium">
                Code
              </TableHeaderCell>
              <TableHeaderCell className="py-2 pr-3 font-medium">
                Active
              </TableHeaderCell>
              <TableHeaderCell className="py-2 font-medium">
                Actions
              </TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id} className="border-b align-top">
                <TableCell className="py-3 pr-3">
                  <form
                    action={renameCategory}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <Input type="hidden" name="id" value={category.id} />
                    <Input
                      name="name"
                      defaultValue={category.name}
                      required
                      maxLength={120}
                      className="min-w-[12rem] flex-1 rounded-control border p-control text-sm"
                    />
                    <Button className="rounded-control border px-2 py-1 text-xs">
                      Rename
                    </Button>
                  </form>
                </TableCell>
                <TableCell className="py-3 pr-3 font-mono text-xs">
                  {category.code}
                </TableCell>
                <TableCell className="py-3 pr-3">
                  {category.is_active ? "Yes" : "No"}
                </TableCell>
                <TableCell className="py-3">
                  <form action={setCategoryActive}>
                    <Input type="hidden" name="id" value={category.id} />
                    <Input
                      type="hidden"
                      name="is_active"
                      value={category.is_active ? "false" : "true"}
                    />
                    <Button className="rounded-control border px-2 py-1 text-xs">
                      {category.is_active ? "Deactivate" : "Activate"}
                    </Button>
                  </form>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
