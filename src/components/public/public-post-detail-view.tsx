import Link from "next/link";
import type { PublicPostDetailViewProps } from "./types";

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
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-stone-50 text-stone-900">
      <header className="border-b border-emerald-900/10 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" className="text-sm font-medium text-emerald-900">
            ← {name}
          </Link>
          <Link
            href="/auth/login"
            className="shrink-0 rounded-md border border-emerald-900/20 px-3 py-2 text-sm font-medium text-emerald-950 hover:bg-emerald-50"
          >
            Staff login
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <span className="rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900">
            {kindLabel(post.kind)}
          </span>
          {post.event_on ? (
            <time dateTime={post.event_on}>{post.event_on}</time>
          ) : null}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-emerald-950">
          {post.title}
        </h1>
        <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-stone-700">
          {post.body || "No additional details."}
        </p>

        {post.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.cover_url}
            alt=""
            className="mt-6 w-full rounded-lg border border-stone-200 object-cover"
          />
        ) : null}

        {images.length > 0 ? (
          <section className="mt-8">
            <h2 className="mb-3 text-lg font-semibold text-emerald-950">
              Photos
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {images.map((image) => (
                <li key={image.id}>
                  {image.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image.url}
                      alt={image.alt_text || "Barangay activity photo"}
                      className="h-48 w-full rounded-lg border border-stone-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-stone-300 text-sm text-stone-500">
                      Image unavailable
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </div>
  );
}
