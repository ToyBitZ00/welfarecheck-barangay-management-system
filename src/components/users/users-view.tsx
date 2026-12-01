import {
  Button,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/primitives";
import type { UsersViewProps } from "./types";

const input = "rounded-control border p-control text-sm";

export default function UsersView({
  profiles,
  error,
  paramsError,
  availableRoles,
  createAccount,
  changeRole,
}: UsersViewProps) {
  return (
    <div>
      <PageHeader
        title="Users"
        titleClassName="mb-4 text-2xl font-semibold"
      />
      {paramsError && (
        <p className="mb-3 text-sm text-red-600">{paramsError}</p>
      )}

      <form
        action={createAccount}
        className="mb-8 flex flex-wrap gap-2 rounded border p-4"
      >
        <Input name="full_name" placeholder="Full name" className={input} />
        <Input
          name="email"
          type="email"
          placeholder="Email"
          required
          className={input}
        />
        <Input
          name="password"
          type="password"
          placeholder="Temporary password"
          required
          minLength={6}
          className={input}
        />
        <Select name="role" required defaultValue="" className={input}>
          <option value="" disabled>
            Role
          </option>
          {availableRoles.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
        <Button className="rounded-control bg-action px-3 py-2 text-sm text-white">
          Create account
        </Button>
      </form>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <Table className="w-full text-left text-sm">
        <TableHead>
          <TableRow className="border-b">
            <TableHeaderCell className="p-2">Name</TableHeaderCell>
            <TableHeaderCell className="p-2">Role</TableHeaderCell>
            <TableHeaderCell className="p-2">Change role</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {profiles?.map((profile) => (
            <TableRow key={profile.id} className="border-b">
              <TableCell className="p-2">{profile.full_name || "-"}</TableCell>
              <TableCell className="p-2 capitalize">{profile.role}</TableCell>
              <TableCell className="p-2">
                <form action={changeRole} className="flex gap-2">
                  <Input type="hidden" name="id" value={profile.id} />
                  <Select
                    name="role"
                    defaultValue={profile.role}
                    className={input}
                  >
                    {availableRoles.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                  <Button className="underline">Save</Button>
                </form>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!error && profiles?.length === 0 && (
        <EmptyState className="mt-4 text-gray-500">No users found.</EmptyState>
      )}
    </div>
  );
}
