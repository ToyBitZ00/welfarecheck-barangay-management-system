import Link from "next/link";
import type { PublicLandingViewProps } from "./types";

function kindLabel(kind: string) {
  return kind === "project" ? "Project" : "Activity";
}

export default function PublicLandingView({
  info,
  posts,
}: PublicLandingViewProps) {
  const name = info?.barangay?.trim() || "Barangay Buga";
  const place = [info?.municipality, info?.province]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");
  const intro =
    info?.public_intro?.trim() ||
    "Projects and community activities from the barangay hall.";

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-stone-50 text-stone-900">
      <header className="border-b border-emerald-900/10 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
              WelfareCheck
            </p>
            <p className="text-lg font-semibold leading-tight">{name}</p>
            {place ? <p className="text-sm text-stone-600">{place}</p> : null}
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {info?.appointments_enabled !== false ? (
              <Link
                href="/appointments"
                className="rounded-md border border-emerald-900/20 px-3 py-2 text-sm font-medium text-emerald-950 hover:bg-emerald-50"
              >
                Request appointment
              </Link>
            ) : null}
            <Link
              href="/auth/login"
              className="rounded-md border border-emerald-900/20 px-3 py-2 text-sm font-medium text-emerald-950 hover:bg-emerald-50"
            >
              Staff login
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <section className="mb-10">
          <h1 className="text-3xl font-semibold tracking-tight text-emerald-950 sm:text-4xl">
            {name}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-700">
            {intro}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {info?.appointments_enabled !== false ? (
              <Link
                href="/appointments"
                className="inline-flex rounded-md bg-emerald-900 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-950"
              >
                Request a document appointment
              </Link>
            ) : null}
            {info?.facebook_url ? (
              <a
                href={info.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-sm font-medium text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
              >
                Visit barangay Facebook page
              </a>
            ) : null}
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-xl font-semibold text-emerald-950">
            Projects &amp; activities
          </h2>
          {!posts.length ? (
            <p className="text-sm text-stone-600">
              No published updates yet. Check back soon.
            </p>
          ) : (
            <ul className="space-y-4">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link
                    href={`/posts/${post.id}`}
                    className="block overflow-hidden rounded-lg border border-stone-200 bg-white transition hover:border-emerald-700/40 hover:shadow-sm"
                  >
                    {post.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.cover_url}
                        alt=""
                        className="h-40 w-full object-cover"
                      />
                    ) : null}
                    <div className="space-y-2 p-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                        <span className="rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900">
                          {kindLabel(post.kind)}
                        </span>
                        {post.event_on ? (
                          <time dateTime={post.event_on}>{post.event_on}</time>
                        ) : null}
                      </div>
                      <h3 className="text-lg font-semibold text-stone-900">
                        {post.title}
                      </h3>
                      <p className="line-clamp-3 text-sm leading-relaxed text-stone-600">
                        {post.body || "View details"}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="mx-auto max-w-3xl px-4 py-8 text-xs text-stone-500">
        Public updates only. No resident records are shown on this page.
      </footer>
    </div>
  );
}
