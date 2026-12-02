import { useId } from 'react';

// Animated flat illustrations for a combined cycle power plant's staff
// transport app. Each scene takes tone='day' | 'night' to follow the colour
// theme. Motion is pure CSS (see "Plant scenes" in styles/index.css) and is
// switched off for people who prefer reduced motion.

const BRAND = '#2f6fd6';
const BRAND_DARK = '#1a427f';
const SKIN = '#b9785a';
const HAIR = '#1f2937';

const delay = (s) => ({ animationDelay: `${s}s` });

const Cloud = ({ x, y, s = 1, d = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="pl-cloud" style={delay(d)} fill="#ffffff" opacity="0.85">
      <ellipse cx="0" cy="0" rx="34" ry="14" />
      <circle cx="-10" cy="-10" r="14" />
      <circle cx="10" cy="-14" r="18" />
    </g>
  </g>
);

const Stars = ({ points }) =>
  points.map(([sx, sy], i) => (
    <circle key={`${sx}-${sy}`} className="pl-twinkle" style={delay((i % 5) * 0.7)} cx={sx} cy={sy} r="1.6" fill="#e2e8f0" />
  ));

// Rising steam puffs above a stack top
// (daytime only: at night the puffs read as grey smoke)
const Steam = ({ x, y, night }) =>
  night
    ? null
    : [0, 1.3, 2.6].map((d) => (
        <circle key={d} className="pl-steam" style={delay(d)} cx={x} cy={y} r="7" fill="#ffffff" />
      ));

const Worker = ({ x, y, skin = SKIN, tablet = false, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-13" y="-62" width="11" height="60" rx="5" fill="#1e3a8a" />
    <rect x="2" y="-62" width="11" height="60" rx="5" fill="#1e3a8a" />
    <ellipse cx="-8" cy="0" rx="10" ry="4.5" fill="#0f172a" />
    <ellipse cx="9" cy="0" rx="10" ry="4.5" fill="#0f172a" />
    {/* coverall + hi-vis vest */}
    <path d="M-20 -56 Q-24 -110 -8 -118 L8 -118 Q24 -110 20 -56 Z" fill="#1e40af" />
    <path d="M-17 -60 Q-20 -104 -8 -114 L8 -114 Q20 -104 17 -60 Z" fill="#f97316" />
    <rect x="-17" y="-88" width="34" height="5" fill="#e5e7eb" />
    <rect x="-17" y="-75" width="34" height="5" fill="#e5e7eb" />
    {/* arms */}
    <path d="M-16 -108 Q-26 -84 -20 -62" stroke="#1e40af" strokeWidth="10" fill="none" strokeLinecap="round" />
    {tablet ? (
      <>
        <path d="M14 -108 Q24 -90 34 -94" stroke="#1e40af" strokeWidth="10" fill="none" strokeLinecap="round" />
        <g transform="rotate(-14 40 -100)">
          <rect x="30" y="-116" width="22" height="30" rx="3" fill="#0f172a" />
          <rect className="pl-glow" x="33" y="-112" width="16" height="22" rx="1.5" fill="#93c5fd" />
        </g>
        <circle cx="35" cy="-94" r="5.5" fill={skin} />
      </>
    ) : (
      <path d="M16 -108 Q26 -84 20 -62" stroke="#1e40af" strokeWidth="10" fill="none" strokeLinecap="round" />
    )}
    {/* head + hard hat */}
    <rect x="-5" y="-130" width="10" height="14" rx="4" fill={skin} />
    <circle cx="0" cy="-143" r="15" fill={skin} />
    <circle cx="7" cy="-143" r="2" fill={HAIR} />
    <path d="M-17 -146 Q-17 -167 0 -167 Q17 -167 17 -146 Z" fill="#ffffff" />
    <rect x="-21" y="-148" width="42" height="5" rx="2.5" fill="#ffffff" />
    <rect x="-2" y="-167" width="4" height="19" fill="#e5e7eb" />
  </g>
);

const Van = (props) => (
  <g {...props}>
    <ellipse cx="85" cy="76" rx="80" ry="5" fill="#000" opacity="0.2" />
    <g className="pl-bob">
      <path
        d="M8 20 Q8 8 20 8 L118 8 Q128 8 134 16 L154 36 Q162 38 162 46 L162 58 Q162 62 158 62 L12 62 Q8 62 8 58 Z"
        fill="#f8fafc"
      />
      <rect x="8" y="42" width="154" height="6" fill={BRAND} />
      {[22, 54, 86].map((wx) => (
        <rect key={wx} x={wx} y="16" width="26" height="18" rx="3" fill="#93c5fd" />
      ))}
      <path d="M118 16 L127 16 Q130 16 132 19 L146 36 L118 36 Z" fill="#93c5fd" />
      <path d="M114 12 L114 60" stroke="#cbd5e1" strokeWidth="2" />
      <rect x="154" y="44" width="8" height="6" rx="2" fill="#fde68a" />
      <rect x="8" y="24" width="5" height="12" rx="2" fill="#f87171" />
    </g>
    {[40, 130].map((cx) => (
      <g key={cx} className="pl-wheel">
        <circle cx={cx} cy="62" r="13" fill="#111827" />
        <circle cx={cx} cy="62" r="6" fill="#9ca3af" />
        <rect x={cx - 1.5} y="56" width="3" height="12" fill="#4b5563" />
      </g>
    ))}
  </g>
);

const Pylon = ({ x, y, color }) => (
  <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="2.5" fill="none" strokeLinejoin="round">
    <path d="M-22 220 L-6 0 L6 0 L22 220" />
    <path d="M-34 40 L34 40 M-26 80 L26 80 M-14 20 L14 20" />
    <path d="M-20 160 L16 120 L-12 80 L10 40 M20 160 L-16 120 L12 80 L-10 40" strokeWidth="1.5" />
  </g>
);

/* ------------------------------------------------------------------------
   Plant gate scene: staff book transport, the van leaves through the gate
   ------------------------------------------------------------------------ */

const PLANT = {
  day: {
    sky: '#dbeafe', glow: '#ffffff', glowOpacity: 0.5,
    hall: '#64748b', hrsg: '#475569', stack: '#94a3b8', louver: '#64748b',
    window: '#94a3b8', windowLit: '#e0f2fe', door: '#334155',
    tank: '#64748b', tankTop: '#94a3b8', tankRing: '#475569', pipe: '#cbd5e1',
    pylon: '#64748b', pulse: BRAND, fence: '#94a3b8', walkway: '#cbd5e1', road: '#374151', dash: '#f8fafc',
    booth: '#64748b', boothWindow: '#bae6fd',
  },
  night: {
    sky: '#263243', glow: BRAND, glowOpacity: 0.14,
    hall: '#334155', hrsg: '#3b4a60', stack: '#64748b', louver: '#475569',
    window: '#475569', windowLit: '#fcd34d', door: '#1f2937',
    tank: '#475569', tankTop: '#64748b', tankRing: '#334155', pipe: '#94a3b8',
    pylon: '#64748b', pulse: '#fcd34d', fence: '#64748b', walkway: '#3b4a60', road: '#1f2937', dash: '#64748b',
    booth: '#475569', boothWindow: '#fcd34d',
  },
};

const PLANT_STARS = [[40, 30], [120, 18], [250, 22], [300, 90], [480, 30], [560, 54], [200, 70], [90, 140]];
const LINES_TO_PLANT = ['M496 120 Q420 150 330 196', 'M496 160 Q420 186 330 214'];
const LINES_OUT = ['M564 120 Q590 128 620 126', 'M564 160 Q590 168 620 166'];

export const PlantScene = ({ tone = 'night', className = '' }) => {
  const c = PLANT[tone] || PLANT.night;
  const night = tone === 'night';
  const clipId = useId();

  return (
    <svg
      viewBox="0 0 600 400"
      className={`plant-anim ${className}`}
      role="img"
      aria-label="Illustration: power plant staff in hard hats book transport on a tablet while a staff van leaves through the plant gate"
    >
      <defs>
        <clipPath id={clipId}>
          <rect width="600" height="400" rx="24" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect width="600" height="400" fill={c.sky} />
        <circle cx="400" cy="150" r="200" fill={c.glow} opacity={c.glowOpacity} />

        {night ? (
          <>
            <Stars points={PLANT_STARS} />
            <circle cx="300" cy="44" r="18" fill="#e5e7eb" />
            <circle cx="309" cy="38" r="16" fill={c.sky} />
          </>
        ) : (
          <>
            <circle className="pl-glow" cx="300" cy="50" r="30" fill="#fbbf24" opacity="0.2" />
            <circle cx="300" cy="50" r="20" fill="#fbbf24" />
            <Cloud x={130} y={150} s={0.8} />
            <Cloud x={250} y={120} s={0.55} d={-5} />
            <Cloud x={520} y={34} s={0.6} d={-9} />
          </>
        )}

        {/* Transmission lines, with power pulses flowing out to the grid */}
        <Pylon x={530} y={80} color={c.pylon} />
        {[...LINES_TO_PLANT, ...LINES_OUT].map((d) => (
          <path key={d} d={d} stroke={c.pylon} strokeWidth="1.2" fill="none" />
        ))}
        {LINES_TO_PLANT.map((d, i) => (
          <path key={d} className="pl-power-in" style={delay(i * -0.6)} d={d} stroke={c.pulse} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 60" fill="none" />
        ))}
        {LINES_OUT.map((d, i) => (
          <path key={d} className="pl-power-out" style={delay(i * -0.6)} d={d} stroke={c.pulse} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 60" fill="none" />
        ))}

        {/* Heat recovery boilers + stacks */}
        <Steam x={364} y={56} night={night} />
        <Steam x={426} y={44} night={night} />
        <rect x="356" y="60" width="16" height="130" fill={c.stack} />
        <rect x="356" y="60" width="16" height="8" fill="#ef4444" />
        <rect x="356" y="76" width="16" height="6" fill="#ef4444" />
        <rect x="418" y="48" width="16" height="142" fill={c.stack} />
        <rect x="418" y="48" width="16" height="8" fill="#ef4444" />
        <rect x="418" y="64" width="16" height="6" fill="#ef4444" />
        {night && (
          <>
            <circle className="pl-blink" cx="364" cy="56" r="3" fill="#ef4444" />
            <circle className="pl-blink" style={delay(0.8)} cx="426" cy="44" r="3" fill="#ef4444" />
          </>
        )}
        <rect x="338" y="150" width="54" height="150" rx="3" fill={c.hrsg} />
        <rect x="400" y="140" width="54" height="160" rx="3" fill={c.hrsg} />
        {[170, 196, 222, 248, 274].map((yy) => (
          <g key={yy} fill={c.louver}>
            <rect x="344" y={yy} width="42" height="4" rx="2" />
            <rect x="406" y={yy - 6} width="42" height="4" rx="2" />
          </g>
        ))}

        {/* Turbine hall */}
        <path d="M110 300 L110 196 L220 176 L330 196 L330 300 Z" fill={c.hall} />
        <rect x="110" y="228" width="220" height="8" fill={BRAND} opacity="0.85" />
        {[124, 150, 176, 202, 228, 254, 280, 306].map((xx) => (
          <rect key={xx} x={xx} y="246" width="14" height="22" rx="2" fill={xx % 3 === 0 ? c.windowLit : c.window} opacity="0.9" />
        ))}
        <rect x="196" y="270" width="48" height="30" fill={c.door} />
        <path d="M330 214 L338 214 M330 262 L338 262 M392 230 L400 230" stroke={c.pipe} strokeWidth="6" />

        {/* Storage tank */}
        <rect x="40" y="236" width="60" height="64" fill={c.tank} />
        <ellipse cx="70" cy="236" rx="30" ry="8" fill={c.tankTop} />
        <path d="M40 256 L100 256 M40 278 L100 278" stroke={c.tankRing} strokeWidth="2" />

        {/* Plant fence */}
        <rect x="0" y="300" width="600" height="2" fill={c.fence} />
        <g stroke={c.fence} strokeWidth="1.5">
          {Array.from({ length: 26 }, (_, i) => i * 24).map((xx) => (
            <path key={xx} d={`M${xx} 300 L${xx} 322`} />
          ))}
          <path d="M0 310 L600 310" />
        </g>

        {/* Walkway + road */}
        <rect x="0" y="322" width="600" height="18" fill={c.walkway} />
        <rect x="0" y="340" width="600" height="60" fill={c.road} />
        <path className="pl-road" d="M0 374 L640 374" stroke={c.dash} strokeWidth="4" strokeDasharray="22 18" />

        {/* Gate: security booth + raised barrier */}
        <rect x="552" y="270" width="44" height="66" rx="4" fill={c.booth} />
        <rect x="558" y="280" width="32" height="18" rx="2" fill={c.boothWindow} opacity="0.85" />
        <rect x="544" y="318" width="8" height="22" fill="#94a3b8" />
        <path d="M548 320 L506 262" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" />
        <path d="M548 320 L506 262" stroke="#ef4444" strokeWidth="6" strokeDasharray="8 8" />

        {/* Staff */}
        <Worker x={212} y={336} skin="#8d5524" s={0.92} />
        <Worker x={262} y={338} tablet />

        {/* Tablet → confirmation */}
        <path className="pl-flow" d="M304 224 C334 168 306 96 262 78" stroke={night ? '#93c5fd' : BRAND} strokeWidth="2.5" strokeDasharray="5 6" fill="none" />
        <g transform="translate(24 36)">
          <g className="pl-float">
            <rect width="236" height="70" rx="14" fill="#ffffff" stroke={night ? 'none' : '#e5e7eb'} />
            <circle className="pl-pulse" cx="34" cy="35" r="17" fill="#dcfce7" />
            <path d="M25 35 l6 6 l12 -13" stroke="#16a34a" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="62" y="31" fontSize="14" fontWeight="600" fill="#111827" fontFamily="inherit">Vehicle assigned</text>
            <text x="62" y="50" fontSize="11.5" fill="#6b7280" fontFamily="inherit">Plant gate · Shift pickup 06:30</text>
          </g>
        </g>

        {/* Staff van leaving through the gate */}
        {night && <path className="pl-glow" d="M520 352 L600 336 L600 380 Z" fill="#fde68a" opacity="0.18" />}
        <Van transform="translate(340 306) scale(1.1)" />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------
   About scene: the plant's transport desk / control room
   ------------------------------------------------------------------------ */

const ROOM = {
  day: {
    wall: '#eef4fc', floor: '#d9e6f8', frame: '#94a3b8', sky: '#bfdbfe',
    plant: '#64748b', plantDark: '#475569', windowLit: '#e0f2fe',
    board: '#ffffff', boardLine: '#e5e7eb', boardHead: '#d1d5db', boardStroke: '#cbd5e1',
  },
  night: {
    wall: '#1e2633', floor: '#151b24', frame: '#334155', sky: '#0f172a',
    plant: '#334155', plantDark: '#273244', windowLit: '#fcd34d',
    board: '#273244', boardLine: '#334155', boardHead: '#475569', boardStroke: '#3b4a60',
  },
};

// [row y, block x, width, colour] — one block per vehicle per slot, never overlapping
const BOOKINGS = [
  [86, 352, 60, BRAND], [86, 428, 46, '#22c55e'],
  [118, 384, 88, '#f59e0b'],
  [150, 356, 40, '#22c55e'], [150, 410, 74, BRAND],
  [182, 400, 56, BRAND],
];

export const AboutScene = ({ tone = 'day', className = '' }) => {
  const c = ROOM[tone] || ROOM.day;
  const night = tone === 'night';
  const frameId = useId();
  const winId = useId();

  return (
    <svg
      viewBox="0 0 600 440"
      className={`plant-anim ${className}`}
      role="img"
      aria-label="Illustration: the power plant's transport desk, with an operator at the monitors, a vehicle booking board and the plant visible through the window"
    >
      <defs>
        <clipPath id={frameId}>
          <rect width="600" height="440" rx="24" />
        </clipPath>
        <clipPath id={winId}>
          <rect x="30" y="40" width="230" height="150" rx="6" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${frameId})`}>
        <rect width="600" height="440" fill={c.wall} />
        <rect x="0" y="372" width="600" height="68" fill={c.floor} />

        {/* Window onto the plant */}
        <g clipPath={`url(#${winId})`}>
          <rect x="30" y="40" width="230" height="150" fill={c.sky} />
          {night ? (
            <>
              <Stars points={[[50, 60], [90, 52], [120, 80], [236, 58], [70, 100]]} />
              <circle cx="232" cy="70" r="12" fill="#e5e7eb" />
              <circle cx="238" cy="66" r="11" fill={c.sky} />
            </>
          ) : (
            <>
              <circle cx="232" cy="72" r="14" fill="#fbbf24" />
              <Cloud x={80} y={76} s={0.5} />
            </>
          )}
          <Steam x={155} y={84} night={night} />
          <Steam x={203} y={74} night={night} />
          <rect x="151" y="86" width="9" height="70" fill={c.plant} />
          <rect x="151" y="86" width="9" height="5" fill="#ef4444" />
          <rect x="199" y="76" width="9" height="80" fill={c.plant} />
          <rect x="199" y="76" width="9" height="5" fill="#ef4444" />
          {night && (
            <>
              <circle className="pl-blink" cx="155.5" cy="84" r="2" fill="#ef4444" />
              <circle className="pl-blink" style={delay(0.8)} cx="203.5" cy="74" r="2" fill="#ef4444" />
            </>
          )}
          <rect x="138" y="130" width="34" height="60" fill={c.plantDark} />
          <rect x="186" y="122" width="34" height="68" fill={c.plantDark} />
          <path d="M40 190 L40 150 L85 140 L130 150 L130 190 Z" fill={c.plant} />
          {[50, 66, 82, 98, 114].map((xx, i) => (
            <rect key={xx} x={xx} y="162" width="8" height="10" rx="1" fill={i % 2 ? c.plantDark : c.windowLit} opacity="0.9" />
          ))}
        </g>
        <rect x="30" y="40" width="230" height="150" rx="6" fill="none" stroke={c.frame} strokeWidth="8" />
        <path d="M145 40 L145 190" stroke={c.frame} strokeWidth="5" />

        {/* Vehicle booking board */}
        <g>
          <rect x="300" y="40" width="260" height="172" rx="14" fill={c.board} stroke={c.boardStroke} strokeWidth="2" />
          <rect x="318" y="54" width="96" height="9" rx="4.5" fill={c.boardHead} />
          <circle className="pl-blink" cx="540" cy="58" r="6" fill="#22c55e" />
          {[86, 118, 150, 182].map((y) => (
            <g key={y}>
              <rect x="316" y={y - 7} width="22" height="11" rx="3" fill={BRAND} />
              <circle cx="321" cy={y + 5} r="2.5" fill="#111827" />
              <circle cx="333" cy={y + 5} r="2.5" fill="#111827" />
              <rect x="348" y={y - 1} width="196" height="2" fill={c.boardLine} />
            </g>
          ))}
          {BOOKINGS.map(([y, x, w, col], i) => (
            <rect key={`${y}-${x}`} className={i === 5 ? 'pl-pulse' : undefined} x={x} y={y - 8} width={w} height="16" rx="8" fill={col} />
          ))}
          <rect className="pl-now" x="350" y="72" width="2" height="124" rx="1" fill="#ef4444" />
        </g>

        {/* Desk + monitors */}
        <rect x="120" y="300" width="320" height="14" rx="7" fill={BRAND_DARK} />
        <rect x="130" y="314" width="10" height="58" fill={BRAND_DARK} />
        <rect x="420" y="314" width="10" height="58" fill={BRAND_DARK} />

        {/* Monitor 1: plant output gauge */}
        <rect x="201" y="280" width="8" height="20" fill="#475569" />
        <rect x="186" y="296" width="38" height="5" rx="2" fill="#475569" />
        <rect x="150" y="204" width="110" height="78" rx="6" fill="#0f172a" />
        <rect x="156" y="210" width="98" height="66" rx="3" fill="#0b1324" />
        <path d="M175 262 A30 30 0 0 1 235 262" stroke="#334155" strokeWidth="6" fill="none" />
        <path d="M175 262 A30 30 0 0 1 220 236" stroke="#22c55e" strokeWidth="6" fill="none" />
        <path className="pl-needle" d="M205 262 L205 236" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="205" cy="262" r="3.5" fill="#f8fafc" />
        <text x="205" y="273" fontSize="7.5" fill="#93c5fd" textAnchor="middle" fontFamily="inherit">MW</text>

        {/* Monitor 2: live trend */}
        <rect x="321" y="280" width="8" height="20" fill="#475569" />
        <rect x="306" y="296" width="38" height="5" rx="2" fill="#475569" />
        <rect x="270" y="204" width="110" height="78" rx="6" fill="#0f172a" />
        <rect x="276" y="210" width="98" height="66" rx="3" fill="#0b1324" />
        <path d="M282 252 L370 252 M282 234 L370 234" stroke="#1e293b" strokeWidth="1" />
        <path className="pl-draw" d="M282 258 L296 248 L308 252 L320 236 L334 242 L346 226 L358 232 L370 220" stroke="#22c55e" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
        <rect x="282" y="216" width="30" height="5" rx="2.5" fill={BRAND} />

        {/* Keyboard, hard hat, mug */}
        <rect x="150" y="292" width="64" height="7" rx="2" fill="#475569" />
        <g transform="translate(398 300)">
          <path d="M-20 0 Q-20 -22 0 -22 Q20 -22 20 0 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="-26" y="-4" width="52" height="5" rx="2.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="-2" y="-22" width="4" height="18" fill="#e5e7eb" />
        </g>
        <g transform="translate(232 282)">
          <rect width="15" height="18" rx="3" fill="#f43f5e" />
          <path d="M15 4 Q22 4 22 9 Q22 15 15 15" stroke="#f43f5e" strokeWidth="3" fill="none" />
        </g>

        {/* Seated operator */}
        <g transform="translate(-40 0)">
          <rect x="86" y="236" width="18" height="80" rx="9" fill={BRAND_DARK} />
          <rect x="78" y="304" width="74" height="12" rx="6" fill={BRAND_DARK} />
          <rect x="110" y="316" width="8" height="46" fill="#4b5563" />
          <rect x="88" y="360" width="52" height="8" rx="4" fill="#4b5563" />
          <path d="M118 306 L176 306 Q186 306 186 316 L186 364" stroke="#1e3a8a" strokeWidth="22" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="194" cy="368" rx="16" ry="7" fill="#111827" />
          <path d="M100 312 Q96 250 124 236 Q146 226 160 248 L166 312 Z" fill="#1e40af" />
          <path d="M150 256 Q176 276 200 286" stroke="#1e40af" strokeWidth="18" fill="none" strokeLinecap="round" />
          <circle cx="204" cy="288" r="8" fill={SKIN} />
          <rect x="126" y="212" width="16" height="20" rx="6" fill={SKIN} />
          <circle cx="134" cy="196" r="24" fill={SKIN} />
          <path d="M110 196 Q108 168 134 168 Q160 168 158 190 Q146 180 128 184 Q118 186 116 200 Z" fill={HAIR} />
          <circle cx="148" cy="198" r="2.5" fill={HAIR} />
          {/* headset */}
          <path d="M112 190 Q112 166 134 166 Q156 166 156 186" stroke="#0f172a" strokeWidth="4" fill="none" />
          <rect x="106" y="186" width="10" height="16" rx="4" fill="#0f172a" />
          <path d="M112 202 Q120 214 136 210" stroke="#0f172a" strokeWidth="2.5" fill="none" />
        </g>

        {/* Field staff checking the board */}
        <Worker x={505} y={372} skin="#8d5524" tablet s={0.95} />
      </g>
    </svg>
  );
};
