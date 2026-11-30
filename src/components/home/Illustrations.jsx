// Flat vector illustrations for the landing page.
// Surfaces use theme CSS variables so the scenes follow light/dark mode;
// object colours (car, road, people) are fixed so they read the same in both.

const BRAND = '#2f6fd6';
const BRAND_DARK = '#1a427f';
const ROAD = '#374151';
const SKIN = '#b9785a';
const HAIR = '#1f2937';

const Car = ({ color = BRAND, ...props }) => (
  <g {...props}>
    <ellipse cx="80" cy="66" rx="72" ry="5" fill="#000" opacity="0.15" />
    <path
      d="M10 40 Q10 28 22 26 L44 24 L62 8 Q66 4 74 4 L108 4 Q116 4 121 10 L134 24 Q148 27 150 38 L150 46 Q150 52 144 52 L16 52 Q10 52 10 46 Z"
      fill={color}
    />
    <path d="M50 24 L65 10 Q67 8 71 8 L88 8 L88 24 Z" fill="#dbeafe" />
    <path d="M93 8 L106 8 Q112 8 116 13 L126 24 L93 24 Z" fill="#dbeafe" />
    <path d="M90 26 L90 50" stroke={BRAND_DARK} strokeWidth="2" opacity="0.5" />
    <rect x="96" y="32" width="10" height="3" rx="1.5" fill="#fff" opacity="0.7" />
    <rect x="142" y="32" width="8" height="5" rx="2" fill="#fde68a" />
    <rect x="10" y="32" width="6" height="6" rx="2" fill="#f87171" />
    {[42, 118].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="52" r="13" fill="#111827" />
        <circle cx={cx} cy="52" r="6" fill="#9ca3af" />
      </g>
    ))}
  </g>
);

const Tree = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-3" y="0" width="6" height="26" rx="3" fill="#92400e" />
    <circle cx="0" cy="-8" r="20" fill="#22c55e" />
    <circle cx="-9" cy="-2" r="12" fill="#16a34a" />
  </g>
);

const Cloud = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#ffffff" opacity="0.85">
    <ellipse cx="0" cy="0" rx="34" ry="14" />
    <circle cx="-10" cy="-10" r="14" />
    <circle cx="10" cy="-14" r="18" />
  </g>
);

const Pin = ({ x, y, color = '#f43f5e', s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="0" cy="2" rx="16" ry="5" fill="#000" opacity="0.15" />
    <path d="M0 0 C-22 -22 -28 -36 -28 -50 A28 28 0 1 1 28 -50 C28 -36 22 -22 0 0 Z" fill={color} />
    <circle cx="0" cy="-50" r="11" fill="#fff" />
  </g>
);

export const HeroIllustration = ({ className = '' }) => (
  <svg
    viewBox="0 0 600 480"
    className={className}
    role="img"
    aria-label="Illustration: a ride booked on a phone, a car on the road and the destination pin"
  >
    <defs>
      <clipPath id="hero-frame">
        <rect width="600" height="480" rx="28" />
      </clipPath>
      <clipPath id="hero-screen">
        <rect x="7" y="14" width="116" height="202" rx="12" />
      </clipPath>
    </defs>

    <g clipPath="url(#hero-frame)">
      {/* Sky */}
      <rect width="600" height="480" fill="var(--color-primary-50)" />
      <circle cx="480" cy="92" r="36" fill="#fbbf24" opacity="0.9" />
      <circle cx="480" cy="92" r="52" fill="#fbbf24" opacity="0.15" />
      <Cloud x={330} y={90} />
      <Cloud x={560} y={170} s={0.7} />
      <Cloud x={230} y={160} s={0.6} />

      {/* Skyline */}
      <g fill="var(--color-primary-200)">
        <rect x="270" y="210" width="50" height="130" rx="4" />
        <rect x="330" y="170" width="44" height="170" rx="4" />
        <rect x="384" y="230" width="60" height="110" rx="4" />
        <rect x="452" y="190" width="40" height="150" rx="4" />
        <rect x="500" y="240" width="70" height="100" rx="4" />
      </g>
      <g fill="var(--color-primary-300)" opacity="0.7">
        {[
          [280, 225], [298, 225], [280, 250], [298, 250], [280, 275], [298, 275],
          [340, 185], [356, 185], [340, 210], [356, 210], [340, 235], [356, 235], [340, 260], [356, 260],
          [396, 245], [416, 245], [396, 270], [416, 270],
          [462, 205], [462, 230], [462, 255], [462, 280],
          [512, 255], [532, 255], [552, 255], [512, 280], [532, 280], [552, 280],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="10" height="12" rx="2" />
        ))}
      </g>

      {/* Ground */}
      <path d="M0 330 Q300 300 600 325 L600 480 L0 480 Z" fill="#bbf7d0" />
      <path d="M0 360 Q200 335 420 350 T600 345 L600 480 L0 480 Z" fill="#86efac" />

      {/* Road */}
      <path
        d="M-20 470 C150 400 260 425 360 385 S520 305 620 300"
        fill="none"
        stroke={ROAD}
        strokeWidth="56"
        strokeLinecap="round"
      />
      <path
        d="M-20 470 C150 400 260 425 360 385 S520 305 620 300"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeDasharray="14 12"
        opacity="0.85"
      />

      <Tree x={455} y={318} s={0.9} />
      <Tree x={250} y={346} s={0.75} />
      <Tree x={575} y={360} s={1.1} />

      {/* Car on the road */}
      <Car transform="translate(238 334) rotate(-11)" />

      {/* Destination */}
      <Pin x={548} y={302} s={0.9} />

      {/* Phone with booking */}
      <g transform="translate(62 96) rotate(-6)">
        <rect x="0" y="0" width="130" height="230" rx="20" fill="#1f2937" />
        <g clipPath="url(#hero-screen)">
          <rect x="7" y="14" width="116" height="202" fill="#fff" />
          <rect x="7" y="14" width="116" height="34" fill={BRAND} />
          <rect x="18" y="26" width="50" height="8" rx="4" fill="#fff" opacity="0.85" />
          <circle cx="108" cy="30" r="6" fill="#fff" opacity="0.85" />
          {/* mini map */}
          <rect x="7" y="48" width="116" height="80" fill="#e0ecfb" />
          <path d="M7 92 L123 72 M50 48 L62 128 M7 118 L123 108" stroke="#fff" strokeWidth="5" />
          <path d="M28 112 C48 100 60 86 98 70" stroke={BRAND} strokeWidth="3" fill="none" strokeDasharray="5 4" />
          <circle cx="28" cy="112" r="5" fill={BRAND} />
          <Pin x={98} y={72} s={0.32} />
          {/* booking rows */}
          <circle cx="22" cy="144" r="5" fill={BRAND} />
          <rect x="32" y="140" width="70" height="7" rx="3.5" fill="#d1d5db" />
          <circle cx="22" cy="162" r="5" fill="#f43f5e" />
          <rect x="32" y="158" width="56" height="7" rx="3.5" fill="#d1d5db" />
          <rect x="18" y="182" width="94" height="24" rx="12" fill="#22c55e" />
          <path d="M55 194 l5 5 l10 -10" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <rect x="50" y="6" width="30" height="4" rx="2" fill="#4b5563" />
      </g>
    </g>
  </svg>
);

export const AboutIllustration = ({ className = '' }) => (
  <svg
    viewBox="0 0 600 440"
    className={className}
    role="img"
    aria-label="Illustration: a fleet coordinator at a desk next to a booking board and a parked car"
  >
    <defs>
      <clipPath id="about-frame">
        <rect width="600" height="440" rx="28" />
      </clipPath>
    </defs>

    <g clipPath="url(#about-frame)">
      <rect width="600" height="440" fill="var(--color-primary-50)" />
      <circle cx="120" cy="110" r="120" fill="var(--color-primary-100)" />
      <rect x="0" y="372" width="600" height="68" fill="var(--color-primary-100)" />

      {/* Booking board: one block per car per slot, never overlapping */}
      <g transform="translate(300 52)">
        <rect width="250" height="180" rx="16" fill="var(--surface-raised)" stroke="var(--border-strong)" strokeWidth="2" />
        <rect x="18" y="18" width="90" height="10" rx="5" fill="var(--color-gray-300)" />
        <circle cx="222" cy="23" r="7" fill="#22c55e" />
        {[52, 86, 120, 154].map((y) => (
          <g key={y}>
            <rect x="18" y={y - 9} width="26" height="18" rx="5" fill="var(--color-primary-100)" />
            <rect x="54" y={y - 1} width="178" height="2" fill="var(--color-gray-200)" />
          </g>
        ))}
        <rect x="58" y="44" width="70" height="16" rx="8" fill={BRAND} />
        <rect x="150" y="44" width="50" height="16" rx="8" fill="#22c55e" />
        <rect x="90" y="78" width="96" height="16" rx="8" fill="#f59e0b" />
        <rect x="64" y="112" width="44" height="16" rx="8" fill="#22c55e" />
        <rect x="128" y="112" width="80" height="16" rx="8" fill={BRAND} />
        <rect x="110" y="146" width="60" height="16" rx="8" fill={BRAND} opacity="0.6" />
      </g>
      <Pin x={560} y={70} s={0.7} color="#f59e0b" />

      {/* Chair */}
      <rect x="86" y="236" width="18" height="80" rx="9" fill={BRAND_DARK} />
      <rect x="78" y="304" width="74" height="12" rx="6" fill={BRAND_DARK} />
      <rect x="110" y="316" width="8" height="46" fill="#4b5563" />
      <rect x="88" y="360" width="52" height="8" rx="4" fill="#4b5563" />

      {/* Person */}
      <path d="M118 306 L176 306 Q186 306 186 316 L186 364" stroke={HAIR} strokeWidth="22" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="194" cy="368" rx="16" ry="7" fill="#111827" />
      <path d="M100 312 Q96 250 124 236 Q146 226 160 248 L166 312 Z" fill={BRAND} />
      <path d="M150 256 Q176 276 204 270" stroke={BRAND} strokeWidth="18" fill="none" strokeLinecap="round" />
      <circle cx="206" cy="270" r="8" fill={SKIN} />
      <rect x="126" y="212" width="16" height="20" rx="6" fill={SKIN} />
      <circle cx="134" cy="196" r="24" fill={SKIN} />
      <path d="M110 196 Q108 168 134 168 Q160 168 158 190 Q146 180 128 184 Q118 186 116 200 Z" fill={HAIR} />
      <circle cx="148" cy="198" r="2.5" fill={HAIR} />

      {/* Desk */}
      <rect x="150" y="300" width="250" height="14" rx="7" fill={BRAND_DARK} />
      <rect x="380" y="314" width="10" height="58" fill={BRAND_DARK} />

      {/* Laptop */}
      <g transform="translate(212 216)">
        <path d="M0 0 Q0 -6 6 -6 L118 -6 Q124 -6 124 0 L124 78 L0 78 Z" fill="#1f2937" />
        <rect x="7" y="1" width="110" height="70" rx="4" fill="#e0ecfb" />
        <rect x="14" y="8" width="40" height="6" rx="3" fill={BRAND} />
        {[[16, 40], [32, 26], [48, 48], [64, 34], [80, 18], [96, 30]].map(([x, h]) => (
          <rect key={x} x={x} y={64 - h} width="10" height={h} rx="2" fill={x === 80 ? '#22c55e' : BRAND} />
        ))}
        <path d="M-12 78 L136 78 L130 86 L-6 86 Z" fill="#4b5563" />
      </g>

      {/* Plant + mug */}
      <g transform="translate(360 300)">
        <path d="M-14 0 L14 0 L10 -26 L-10 -26 Z" fill="#f59e0b" />
        <path d="M0 -26 Q-24 -46 -16 -66 Q0 -50 0 -26" fill="#22c55e" />
        <path d="M0 -26 Q22 -52 14 -72 Q-2 -52 0 -26" fill="#16a34a" />
      </g>
      <g transform="translate(176 282)">
        <rect width="16" height="18" rx="3" fill="#f43f5e" />
        <path d="M16 4 Q24 4 24 10 Q24 16 16 16" stroke="#f43f5e" strokeWidth="3" fill="none" />
      </g>

      {/* Parked car */}
      <Car transform="translate(418 312) scale(1.05)" color="#22c55e" />
    </g>
  </svg>
);
