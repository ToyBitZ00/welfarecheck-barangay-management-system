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

export default function UsersView({
  profiles,
  error,
  paramsError,
  availableRoles,
  createAccount,
  changeRole,
}: UsersViewProps) {
  return (
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader title="Users" titleClassName="wc-page-title" />
          <p className="wc-page-subtitle">
            Create staff accounts and change roles.
          </p>
        </div>
      </div>

      {paramsError && (
        <p className="text-sm text-danger" role="alert">
          {paramsError}
        </p>
      )}

      <form action={createAccount} className="wc-filter-bar wc-users-create">
        <label>
          Full name
          <Input
            name="full_name"
            placeholder="Juan Dela Cruz"
            className="wc-field"
            autoComplete="name"
          />
        </label>
        <label>
          Email
          <Input
            name="email"
            type="email"
            placeholder="name@example.com"
            required
            className="wc-field"
            autoComplete="email"
          />
        </label>
        <label>
          Temporary password
          <Input
            name="password"
            type="password"
            placeholder="Min. 6 characters"
            required
            minLength={6}
            className="wc-field"
            autoComplete="new-password"
          />
        </label>
        <label>
          Role
          <Select name="role" required defaultValue="" className="wc-select">
            <option value="" disabled>
              Select role
            </option>
            {availableRoles.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </label>
        <Button type="submit" className="wc-btn wc-btn-ink wc-btn-row">
          Create account
        </Button>
      </form>

      {error && (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      )}

      {!error && profiles?.length === 0 ? (
        <EmptyState className="wc-dash-empty-panel">No users found.</EmptyState>
      ) : (
        <div className="wc-dash-table-wrap">
          <Table className="wc-dash-table wc-users-table">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Role</TableHeaderCell>
                <TableHeaderCell>Change role</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {profiles?.map((profile) => (
                <TableRow key={profile.id}>
                  <TableCell>{profile.full_name || "-"}</TableCell>
                  <TableCell className="capitalize">{profile.role}</TableCell>
                  <TableCell>
                    <form action={changeRole} className="wc-users-role-form">
                      <Input type="hidden" name="id" value={profile.id} />
                      <Select
                        name="role"
                        defaultValue={profile.role}
                        className="wc-select"
                        aria-label={`Change role for ${profile.full_name || "user"}`}
                      >
                        {availableRoles.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </Select>
                      <Button
                        type="submit"
                        className="wc-btn wc-btn-secondary wc-btn-row"
                      >
                        Save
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
