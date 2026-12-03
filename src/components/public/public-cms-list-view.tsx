import Link from "next/link";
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
import PublicSettingsForm from "./public-settings-form";
import type { PublicCmsListViewProps } from "./types";

function kindLabel(kind: string) {
  return kind === "project" ? "Project" : "Activity";
}

export default function PublicCmsListView({
  posts,
  canWrite,
  settings,
  saveSettingsAction,
}: PublicCmsListViewProps) {
  return (
    <div className="space-y-10">
      <div>
        <PageHeader
          title="Public page"
          titleClassName="text-2xl font-semibold"
          actions={
            canWrite ? (
              <Link
                href="/dashboard/public/new"
                className="rounded-control bg-action px-3 py-2 text-sm text-white"
              >
                New post
              </Link>
            ) : undefined
          }
        />
        <p className="mt-2 text-sm text-stone-600">
          Manage published projects and activities shown on the public landing
          page. No resident or blotter data belongs here.
        </p>
        <p className="mt-1 text-sm">
          <Link
            href="/"
            className="text-emerald-800 underline underline-offset-2"
          >
            Open public page
          </Link>
        </p>
      </div>

      {canWrite && saveSettingsAction ? (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Public settings</h2>
          <PublicSettingsForm settings={settings} action={saveSettingsAction} />
        </section>
      ) : null}

      <section>
        <h2 className="mb-3 text-lg font-semibold">Posts</h2>
        {!posts.length ? (
          <EmptyState className="text-sm text-gray-600">
            No public posts yet.
          </EmptyState>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Title</TableHeaderCell>
                <TableHeaderCell>Kind</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Event</TableHeaderCell>
                <TableHeaderCell>Sort</TableHeaderCell>
                {canWrite ? <TableHeaderCell>Edit</TableHeaderCell> : null}
              </TableRow>
            </TableHead>
            <TableBody>
              {posts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell>{post.title}</TableCell>
                  <TableCell>{kindLabel(post.kind)}</TableCell>
                  <TableCell>
                    {post.is_published ? "Published" : "Draft"}
                  </TableCell>
                  <TableCell>{post.event_on ?? "—"}</TableCell>
                  <TableCell>{post.sort_order}</TableCell>
                  {canWrite ? (
                    <TableCell>
                      <Link
                        href={`/dashboard/public/${post.id}/edit`}
                        className="text-sm text-emerald-800 underline"
                      >
                        Edit
                      </Link>
                    </TableCell>
                  ) : null}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  );
}
