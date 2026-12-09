import Link from "next/link";
import PublicMural from "./public-mural";
import PublicReveal from "./public-reveal";
import SmoothAnchor from "./smooth-anchor";
import type {
  PublicLandingViewProps,
  PublicOfficialCard,
  PublicPost,
} from "./types";
import "./public-landing.css";

const SAMPLE_OFFICIALS: PublicOfficialCard[] = [
  { name: "Juan Dela Cruz", title: "Barangay Captain" },
  {
    name: "Gemma Nai",
    title: "Barangay Kagawad",
    committee: "Committee on Health",
  },
  { name: "Jepoy Dizon", title: "Barangay Kagawad" },
  { name: "Sophia Dapers", title: "Barangay Kagawad" },
  { name: "Joji Dinalab", title: "Barangay Kagawad" },
  { name: "Narciso Matcho", title: "Barangay Kagawad" },
  {
    name: "Rene Butterbonya",
    title: "Barangay Kagawad",
    committee: "Committee on Education",
  },
  { name: "Uncle Dags", title: "Barangay Kagawad" },
];

const SAMPLE_SK_OFFICIALS: PublicOfficialCard[] = [
  { name: "Wally Bayola", title: "SK Chairperson" },
  { name: "Azi Acosta", title: "SK Kagawad" },
  { name: "Aliya Raymundo", title: "SK Kagawad" },
  { name: "AJ Raval", title: "SK Kagawad" },
  { name: "Angela Khang", title: "SK Kagawad" },
  { name: "Ayanna Misola", title: "SK Kagawad" },
  { name: "Salome Salvi", title: "SK Kagawad" },
];

function excerpt(body: string, max = 110) {
  const text = body.trim().replace(/\s+/g, " ");
  if (!text) return "View details for this update.";
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

function PostRow({ post }: { post: PublicPost }) {
  return (
    <article className="wc-public-feed-item">
      <div className="wc-public-feed-top">
        <h3 className="wc-public-feed-title">{post.title}</h3>
        {post.event_on ? (
          <time className="wc-public-feed-date" dateTime={post.event_on}>
            {post.event_on}
          </time>
        ) : null}
      </div>
      <p className="wc-public-feed-body">{excerpt(post.body)}</p>
      <Link href={`/posts/${post.id}`} className="wc-public-feed-more">
        View More
        <span aria-hidden="true"> →</span>
      </Link>
    </article>
  );
}

function EmptySlots({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={`empty-${index}`}
          className="wc-public-feed-item wc-public-feed-empty"
          aria-hidden="true"
        />
      ))}
    </>
  );
}

function OfficialCard({
  official,
  delay = 0,
}: {
  official: PublicOfficialCard;
  delay?: number;
}) {
  return (
    <PublicReveal delay={delay}>
      <article className="wc-public-official-card">
        <span className="wc-public-official-avatar" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="40" height="40">
            <circle cx="24" cy="24" r="24" fill="#1a1a1a" />
            <circle cx="24" cy="18" r="8" fill="#f5f0e1" />
            <path d="M8 42c2-10 10-14 16-14s14 4 16 14" fill="#f5f0e1" />
          </svg>
        </span>
        <p className="wc-public-official-name">{official.name}</p>
        <p className="wc-public-official-role">{official.title}</p>
        {official.committee ? (
          <p className="wc-public-official-committee">{official.committee}</p>
        ) : null}
      </article>
    </PublicReveal>
  );
}

function BrandMark() {
  return (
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
  );
}

function OfficialsSection({
  id,
  title,
  rows,
  className = "",
}: {
  id: string;
  title: string;
  rows: PublicOfficialCard[][];
  className?: string;
}) {
  const rowClass = (count: number, index: number) => {
    if (index === 0 || count <= 1) return "wc-public-org-row-1";
    if (count <= 2) return "wc-public-org-row-2";
    if (count <= 5) return "wc-public-org-row-3";
    return "wc-public-org-row-sk";
  };

  return (
    <section
      className={`wc-public-officials ${className}`.trim()}
      aria-labelledby={id}
    >
      <div className="wc-public-officials-backdrop" aria-hidden="true">
        <PublicMural className="wc-public-mural" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/barangay-seal.png"
          alt=""
          className="wc-public-officials-seal wc-public-officials-seal-buga"
          width={280}
          height={280}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/spusm-seal.png"
          alt=""
          className="wc-public-officials-seal wc-public-officials-seal-spu"
          width={280}
          height={280}
        />
      </div>

      <div className="wc-public-officials-inner">
        <PublicReveal>
          <h2 id={id} className="wc-public-officials-pill">
            {title}
          </h2>
        </PublicReveal>

        <div className="wc-public-org">
          {rows.map((row, rowIndex) =>
            row.length ? (
              <div
                key={`${id}-row-${rowIndex}`}
                className={`wc-public-org-row ${rowClass(row.length, rowIndex)}`}
              >
                {row.map((official, index) => (
                  <OfficialCard
                    key={`${official.name}-${official.title}-${index}`}
                    official={official}
                    delay={60 + rowIndex * 60 + index * 55}
                  />
                ))}
              </div>
            ) : null
          )}
        </div>
      </div>
    </section>
  );
}

export default function PublicLandingView({
  info,
  posts,
  officials,
}: PublicLandingViewProps) {
  const name = info?.barangay?.trim() || "Barangay Buga";
  const place =
    [info?.municipality, info?.province]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join(", ") || "San Miguel, Bulacan";
  const intro =
    info?.public_intro?.trim() ||
    "Stay updated with barangay projects, community activities, and public services from the hall.";
  const appointmentsOn = info?.appointments_enabled !== false;

  const activities = posts
    .filter((post) => post.kind === "activity")
    .slice(0, 3);
  const projects = posts.filter((post) => post.kind === "project").slice(0, 3);

  const roster =
    officials && officials.length > 0 ? officials : SAMPLE_OFFICIALS;
  const barangayRows = [
    roster.slice(0, 1),
    roster.slice(1, 3),
    roster.slice(3, 8),
  ];
  const skRows = [
    SAMPLE_SK_OFFICIALS.slice(0, 1),
    SAMPLE_SK_OFFICIALS.slice(1),
  ];

  return (
    <div className="wc-public-page">
      <div className="wc-public-atmosphere" aria-hidden="true">
        <span className="wc-public-orb wc-public-orb-a" />
        <span className="wc-public-orb wc-public-orb-b" />
        <span className="wc-public-grain" />
      </div>

      <header className="wc-public-nav">
        <div className="wc-public-nav-inner">
          <Link href="/" className="wc-public-brand">
            <BrandMark />
            <span>WelfareCheck</span>
          </Link>

          <nav className="wc-public-nav-actions" aria-label="Public actions">
            {appointmentsOn ? (
              <Link href="/appointments" className="wc-public-nav-btn">
                Request appointment (documents, etc.)
              </Link>
            ) : null}
            <Link
              href="/auth/login"
              className="wc-public-nav-btn wc-public-nav-btn-soft"
            >
              Staff log-in
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section
          className="wc-public-hero"
          aria-labelledby="wc-public-hero-title"
        >
          <div className="wc-public-hero-glow" aria-hidden="true" />
          <div className="wc-public-hero-ring" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/barangay-seal.png"
            alt=""
            className="wc-public-hero-seal"
            width={420}
            height={420}
          />
          <div className="wc-public-hero-frame">
            <div className="wc-public-hero-copy">
              <p className="wc-public-eyebrow">Official public page</p>
              <p className="wc-public-hero-brand">WelfareCheck</p>
              <h1 id="wc-public-hero-title" className="wc-public-hero-title">
                {name.toUpperCase()}
              </h1>
              <p className="wc-public-hero-place">{place}</p>
              <p className="wc-public-hero-intro">{intro}</p>
              <div className="wc-public-hero-cta">
                {appointmentsOn ? (
                  <Link href="/appointments" className="wc-public-cta-primary">
                    Book a hall visit
                  </Link>
                ) : null}
                {info?.facebook_url ? (
                  <a
                    href={info.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wc-public-cta-ghost"
                  >
                    Facebook page
                  </a>
                ) : (
                  <SmoothAnchor href="#updates" className="wc-public-cta-ghost">
                    Browse updates
                  </SmoothAnchor>
                )}
              </div>
            </div>
          </div>
          <SmoothAnchor
            href="#updates"
            className="wc-public-scroll-hint"
            aria-label="Scroll to updates"
          >
            <svg
              className="wc-public-scroll-arrow"
              viewBox="0 0 24 24"
              width="28"
              height="28"
              aria-hidden="true"
            >
              <path
                d="M6 9l6 6 6-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </SmoothAnchor>
        </section>

        <div className="wc-public-rule" aria-hidden="true">
          <span className="wc-public-rule-line" />
          <span className="wc-public-rule-gem" />
          <span className="wc-public-rule-line" />
        </div>

        <section
          id="updates"
          className="wc-public-boards"
          aria-label="Projects and activities"
        >
          <PublicReveal delay={0} className="wc-public-section-head-wrap">
            <header className="wc-public-section-head">
              <p className="wc-public-section-kicker">Community board</p>
              <h2 className="wc-public-section-title">Projects &amp; activities</h2>
            </header>
          </PublicReveal>

          <PublicReveal delay={40}>
            <div className="wc-public-board">
              <header className="wc-public-board-head">
                <h2>Activities</h2>
                <span className="wc-public-board-count">
                  {activities.length} live
                </span>
              </header>
              <div className="wc-public-board-body">
                {activities.length ? (
                  <>
                    {activities.map((post) => (
                      <PostRow key={post.id} post={post} />
                    ))}
                    <EmptySlots count={Math.max(0, 3 - activities.length)} />
                  </>
                ) : (
                  <p className="wc-public-board-empty">
                    No published activities yet. Check back soon.
                  </p>
                )}
              </div>
            </div>
          </PublicReveal>

          <PublicReveal delay={140}>
            <div className="wc-public-board">
              <header className="wc-public-board-head">
                <h2>Projects</h2>
                <span className="wc-public-board-count">
                  {projects.length} live
                </span>
              </header>
              <div className="wc-public-board-body">
                {projects.length ? (
                  <>
                    {projects.map((post) => (
                      <PostRow key={post.id} post={post} />
                    ))}
                    <EmptySlots count={Math.max(0, 3 - projects.length)} />
                  </>
                ) : (
                  <p className="wc-public-board-empty">
                    No published projects yet. Check back soon.
                  </p>
                )}
              </div>
            </div>
          </PublicReveal>
        </section>

        <OfficialsSection
          id="wc-public-officials-title"
          title="Barangay Officials"
          rows={barangayRows}
        />

        <OfficialsSection
          id="wc-public-sk-title"
          title="SK Officials"
          rows={skRows}
          className="wc-public-officials-sk"
        />

        <section className="wc-public-strip" aria-label="Quick services">
          <div className="wc-public-rule" aria-hidden="true">
            <span className="wc-public-rule-line" />
            <span className="wc-public-rule-gem" />
            <span className="wc-public-rule-line" />
          </div>
          <PublicReveal className="wc-public-strip-reveal">
            <div className="wc-public-strip-inner">
              <div>
                <h2>Need a certificate or appointment?</h2>
                <p>
                  Residents can request hall services online. Staff use the
                  secure login for records and issuance.
                </p>
              </div>
              <div className="wc-public-strip-actions">
                {appointmentsOn ? (
                  <Link href="/appointments" className="wc-public-cta-primary">
                    Request appointment
                  </Link>
                ) : null}
                <Link href="/auth/login" className="wc-public-cta-ghost">
                  Staff log-in
                </Link>
              </div>
            </div>
          </PublicReveal>
          <div className="wc-public-rule" aria-hidden="true">
            <span className="wc-public-rule-line" />
            <span className="wc-public-rule-gem" />
            <span className="wc-public-rule-line" />
          </div>
        </section>
      </main>

      <footer className="wc-public-footer">
        <div className="wc-public-footer-inner">
          <p>
            <strong>WelfareCheck</strong> · {name}
            {place ? ` · ${place}` : ""}
          </p>
          <p>
            Public updates only. No resident records are shown on this page.
          </p>
        </div>
      </footer>
    </div>
  );
}
