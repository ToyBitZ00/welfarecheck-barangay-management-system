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
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader
            title="Blotter categories"
            titleClassName="wc-page-title"
          />
          <p className="wc-page-subtitle">
            Categories can be renamed or deactivated. Codes are set once from
            the name and never change. Existing blotter entries keep their
            category even if it is later deactivated.
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <form action={addCategory} className="wc-page-form-panel max-w-md flex-col">
        <FormField
          label="Add category"
          htmlFor="name"
          className="grid w-full gap-1 text-sm font-semibold text-ink"
        >
          <Input
            id="name"
            name="name"
            required
            maxLength={120}
            placeholder="Category name"
            className="wc-field"
          />
        </FormField>
        <Button type="submit" className="wc-btn wc-btn-ink wc-btn-row">
          Add
        </Button>
      </form>

      {categories.length === 0 ? (
        <EmptyState className="wc-dash-empty-panel">
          No categories yet.
        </EmptyState>
      ) : (
        <div className="wc-dash-table-wrap">
          <Table className="wc-dash-table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Code</TableHeaderCell>
                <TableHeaderCell>Active</TableHeaderCell>
                <TableHeaderCell>Actions</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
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
                        className="wc-field min-w-[12rem] flex-1"
                      />
                      <Button
                        type="submit"
                        className="wc-btn wc-btn-secondary wc-btn-row"
                      >
                        Rename
                      </Button>
                    </form>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {category.code}
                  </TableCell>
                  <TableCell>{category.is_active ? "Yes" : "No"}</TableCell>
                  <TableCell>
                    <form action={setCategoryActive}>
                      <Input type="hidden" name="id" value={category.id} />
                      <Input
                        type="hidden"
                        name="is_active"
                        value={category.is_active ? "false" : "true"}
                      />
                      <Button
                        type="submit"
                        className="wc-btn wc-btn-secondary wc-btn-row"
                      >
                        {category.is_active ? "Deactivate" : "Activate"}
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
