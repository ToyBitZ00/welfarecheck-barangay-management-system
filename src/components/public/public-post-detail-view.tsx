import Link from "next/link";
import type { PublicPostDetailViewProps } from "./types";
import "./public-landing.css";

function kindLabel(kind: string) {
  return kind === "project" ? "Project" : "Activity";
}

export default function PublicPostDetailView({
  info,
  post,
}: PublicPostDetailViewProps) {
  const name = info?.barangay?.trim() || "Barangay Buga";
  const images = post.images ?? [];

  return (
    <div className="wc-public-shell">
      <header className="wc-public-nav">
        <div className="wc-public-nav-inner">
          <Link href="/" className="wc-public-brand">
            <span className="wc-public-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="28" height="28">
                <circle
                  cx="16"
                  cy="16"
                  r="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                />
                <path
                  d="M16 23s-7-4.2-7-9a3.8 3.8 0 0 1 7-1.2A3.8 3.8 0 0 1 23 14c0 4.8-7 9-7 9z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span>WelfareCheck</span>
          </Link>
          <nav className="wc-public-nav-actions" aria-label="Public actions">
            <Link href="/" className="wc-public-nav-btn">
              Back to {name}
            </Link>
            <Link href="/auth/login" className="wc-public-nav-btn">
              Staff log-in
            </Link>
          </nav>
        </div>
      </header>

      <main className="wc-public-shell-main">
        <article className="wc-public-shell-card">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[color:var(--ink-muted)]">
            <span className="rounded-full bg-[color:var(--accent-muted)] px-2.5 py-0.5 font-bold text-[color:var(--ink)]">
              {kindLabel(post.kind)}
            </span>
            {post.event_on ? (
              <time dateTime={post.event_on}>{post.event_on}</time>
            ) : null}
          </div>
          <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[color:var(--ink)]">
            {post.title}
          </h1>
          <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-[color:var(--ink-muted)]">
            {post.body || "No additional details."}
          </p>

          {post.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.cover_url}
              alt=""
              className="mt-6 w-full rounded-2xl border border-[color:var(--border)] object-cover"
            />
          ) : null}

          {images.length > 0 ? (
            <section className="mt-8">
              <h2 className="mb-3 text-lg font-bold text-[color:var(--ink)]">
                Photos
              </h2>
              <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
                {images.map((image) => (
                  <li key={image.id}>
                    {image.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image.url}
                        alt={image.alt_text || "Barangay activity photo"}
                        className="h-48 w-full rounded-xl border border-[color:var(--border)] object-cover"
                      />
                    ) : (
                      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[color:var(--border)] text-sm text-[color:var(--ink-muted)]">
                        Image unavailable
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
      </main>
    </div>
  );
}
