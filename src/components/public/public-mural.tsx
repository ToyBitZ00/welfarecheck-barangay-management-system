/** Wide barangay village mural — stretches edge-to-edge behind officials. */
export default function PublicMural({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1920 360"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="wc-mural-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7e7c4" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#e8d4b0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="wc-mural-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9bb87a" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#6f8f52" stopOpacity="0.32" />
        </linearGradient>
      </defs>

      <rect width="1920" height="360" fill="url(#wc-mural-sky)" />

      {/* Full-width hills */}
      <path
        d="M0 210 C180 170 360 185 520 200 C700 220 880 155 1080 175 C1280 195 1480 160 1680 180 C1800 190 1880 185 1920 190 L1920 360 L0 360 Z"
        fill="url(#wc-mural-hill)"
      />
      <path
        d="M0 255 C220 230 420 245 640 260 C900 280 1120 220 1380 240 C1580 255 1760 245 1920 250 L1920 360 L0 360 Z"
        fill="#c4a882"
        opacity="0.32"
      />
      <path
        d="M0 300 C300 285 600 295 960 305 C1320 315 1620 300 1920 308 L1920 360 L0 360 Z"
        fill="#a67c52"
        opacity="0.22"
      />

      {/* Left bahay kubo */}
      <g transform="translate(40 145)">
        <path d="M20 70 L120 8 L220 70 Z" fill="#8b5a2b" opacity="0.9" />
        <rect x="45" y="70" width="150" height="78" rx="4" fill="#d9b48a" />
        <rect x="62" y="92" width="30" height="30" rx="2" fill="#5c4336" opacity="0.45" />
        <rect x="148" y="92" width="30" height="30" rx="2" fill="#5c4336" opacity="0.45" />
        <rect x="100" y="98" width="34" height="50" rx="2" fill="#3f2a1e" opacity="0.55" />
        <line x1="35" y1="148" x2="22" y2="185" stroke="#5c4336" strokeWidth="5" />
        <line x1="205" y1="148" x2="218" y2="185" stroke="#5c4336" strokeWidth="5" />
      </g>

      {/* Palm */}
      <g transform="translate(300 130)">
        <path d="M42 170 V55" stroke="#5c6b3a" strokeWidth="9" strokeLinecap="round" />
        <path d="M42 65 C8 30 -18 48 4 78 C22 52 42 55 42 65 Z" fill="#7ea05a" />
        <path d="M42 65 C78 25 108 50 88 82 C68 52 42 55 42 65 Z" fill="#6f914c" />
        <path d="M42 72 C60 38 95 32 78 74 C60 58 42 64 42 72 Z" fill="#8bb56a" />
      </g>

      {/* Mid houses row */}
      <g transform="translate(420 175)" opacity="0.95">
        <path d="M0 55 L42 20 L84 55 Z" fill="#a67c52" />
        <rect x="12" y="55" width="60" height="48" fill="#f0d9a8" />
        <rect x="32" y="70" width="16" height="33" fill="#5c4336" opacity="0.5" />
        <path d="M95 62 L130 32 L165 62 Z" fill="#8b6b45" />
        <rect x="108" y="62" width="44" height="40" fill="#e8d4b8" />
        <path d="M180 58 L220 24 L260 58 Z" fill="#9a6b45" />
        <rect x="195" y="58" width="50" height="44" fill="#d9b48a" />
      </g>

      {/* Tricycle */}
      <g transform="translate(720 210)">
        <rect x="40" y="28" width="78" height="38" rx="8" fill="#e8b15a" />
        <rect x="50" y="34" width="24" height="14" rx="2" fill="#fff8ee" opacity="0.7" />
        <circle cx="28" cy="72" r="17" fill="#3f2a1e" />
        <circle cx="28" cy="72" r="7" fill="#c4a882" />
        <circle cx="112" cy="72" r="17" fill="#3f2a1e" />
        <circle cx="112" cy="72" r="7" fill="#c4a882" />
        <path d="M40 45 L16 56" stroke="#3f2a1e" strokeWidth="4" strokeLinecap="round" />
        <circle cx="10" cy="59" r="5" fill="#3f2a1e" />
      </g>

      {/* Farmer */}
      <g transform="translate(880 185)" fill="#3f2a1e" opacity="0.55">
        <circle cx="22" cy="18" r="11" />
        <path d="M6 36 C6 28 38 28 38 36 L42 86 H2 Z" />
        <path d="M38 42 L62 28 L66 34 L44 50 Z" />
        <ellipse cx="68" cy="30" rx="15" ry="9" fill="#c4a882" opacity="0.9" />
      </g>

      {/* Flags */}
      <g transform="translate(1020 120)">
        <line x1="10" y1="10" x2="10" y2="150" stroke="#5c4336" strokeWidth="5" />
        <path d="M10 14 H90 L78 38 L90 62 H10 Z" fill="#0038a8" />
        <path d="M10 38 H90" stroke="#ce1126" strokeWidth="9" />
        <circle cx="32" cy="38" r="7" fill="#fcd116" />
      </g>
      <g transform="translate(1140 145)">
        <line x1="10" y1="10" x2="10" y2="125" stroke="#5c4336" strokeWidth="5" />
        <path d="M10 14 H80 L70 34 L80 54 H10 Z" fill="#ce1126" />
        <path d="M10 34 H80" stroke="#0038a8" strokeWidth="8" />
      </g>

      {/* Right house cluster */}
      <g transform="translate(1280 170)" opacity="0.95">
        <path d="M0 60 L48 18 L96 60 Z" fill="#8b5a2b" />
        <rect x="16" y="60" width="64" height="52" fill="#e8d4b8" />
        <rect x="38" y="76" width="18" height="36" fill="#5c4336" opacity="0.5" />
        <path d="M110 66 L150 28 L190 66 Z" fill="#a67c52" />
        <rect x="124" y="66" width="52" height="46" fill="#f0d9a8" />
        <path d="M210 70 L245 38 L280 70 Z" fill="#8b6b45" />
        <rect x="222" y="70" width="46" height="42" fill="#d9b48a" />
      </g>

      {/* Far-right kubo */}
      <g transform="translate(1640 155)">
        <path d="M15 65 L100 12 L185 65 Z" fill="#7d5536" opacity="0.9" />
        <rect x="35" y="65" width="130" height="70" rx="3" fill="#e0c49a" />
        <rect x="52" y="85" width="26" height="26" rx="2" fill="#5c4336" opacity="0.4" />
        <rect x="122" y="85" width="26" height="26" rx="2" fill="#5c4336" opacity="0.4" />
        <rect x="88" y="90" width="28" height="45" rx="2" fill="#3f2a1e" opacity="0.5" />
        <line x1="28" y1="135" x2="16" y2="168" stroke="#5c4336" strokeWidth="5" />
        <line x1="172" y1="135" x2="184" y2="168" stroke="#5c4336" strokeWidth="5" />
      </g>

      {/* Extra trees for edge fill */}
      <g transform="translate(1580 175)" opacity="0.75">
        <path d="M20 120 V50" stroke="#5c6b3a" strokeWidth="7" strokeLinecap="round" />
        <circle cx="20" cy="48" r="28" fill="#7ea05a" />
      </g>
      <g transform="translate(250 195)" opacity="0.65">
        <path d="M16 100 V45" stroke="#5c6b3a" strokeWidth="6" strokeLinecap="round" />
        <circle cx="16" cy="42" r="22" fill="#6f914c" />
      </g>
    </svg>
  );
}
