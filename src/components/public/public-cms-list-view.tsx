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
import "./public-cms.css";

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
    <div className="wc-page">
      <div className="wc-page-header">
        <div>
          <PageHeader title="Public page" titleClassName="wc-page-title" />
          <p className="wc-page-subtitle">
            Manage published projects and activities shown on the public
            landing page. No resident or blotter data belongs here.
          </p>
          <Link href="/" className="wc-cms-link">
            Open public page
          </Link>
        </div>
        {canWrite ? (
          <div className="wc-page-actions">
            <Link
              href="/dashboard/public/new"
              className="wc-btn wc-btn-ink wc-btn-row"
            >
              + New&nbsp;post
            </Link>
          </div>
        ) : null}
      </div>

      {canWrite && saveSettingsAction ? (
        <section className="wc-dash-section">
          <h2 className="wc-dash-section-title">Public settings</h2>
          <PublicSettingsForm settings={settings} action={saveSettingsAction} />
        </section>
      ) : null}

      <section className="wc-dash-section">
        <h2 className="wc-dash-section-title">Posts</h2>
        {!posts.length ? (
          <EmptyState className="wc-dash-empty-panel">
            No public posts yet.
          </EmptyState>
        ) : (
          <div className="wc-cms-table-card">
            <div className="wc-dash-table-wrap">
              <Table className="wc-dash-table">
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
                      <TableCell>
                        <span className="wc-cms-badge">{kindLabel(post.kind)}</span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={
                            post.is_published
                              ? "wc-cms-badge wc-cms-badge-published"
                              : "wc-cms-badge wc-cms-badge-draft"
                          }
                        >
                          {post.is_published ? "Published" : "Draft"}
                        </span>
                      </TableCell>
                      <TableCell>{post.event_on ?? "—"}</TableCell>
                      <TableCell>{post.sort_order}</TableCell>
                      {canWrite ? (
                        <TableCell>
                          <Link
                            href={`/dashboard/public/${post.id}/edit`}
                            className="wc-dash-view-btn"
                          >
                            Edit
                          </Link>
                        </TableCell>
                      ) : null}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
