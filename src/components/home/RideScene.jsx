import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FiSend, FiCheckCircle, FiUserCheck, FiNavigation } from 'react-icons/fi';

/**
 * Looping "ride" animation: a company car driving through the city while a
 * status card steps through the ride's life. Pure SVG + CSS (no video file),
 * so it is light, sharp at any size and follows the colour theme.
 *
 * tone: 'day' (light sky) or 'night' (dark sky, lit windows, headlights).
 */

const PALETTES = {
  day: {
    skyTop: '#bfdbfe', skyBottom: '#eff6ff', orb: '#fde68a', orbGlow: '#fef3c7',
    cloud: '#ffffff', far: '#c7d2e0', near: '#8fa1b8', window: '#e2e8f0', windowLit: '#e2e8f0',
    tree: '#6b9e7c', trunk: '#6b7280', lamp: '#6b7280', lampLight: '#fde68a',
    sidewalk: '#d1d5db', curb: '#9ca3af', road: '#374151', dash: '#f9fafb',
  },
  night: {
    skyTop: '#0b1220', skyBottom: '#1e2a44', orb: '#e5e7eb', orbGlow: '#334155',
    cloud: '#2b3650', far: '#1c2638', near: '#26344d', window: '#334155', windowLit: '#fcd34d',
    tree: '#1f3b33', trunk: '#374151', lamp: '#4b5563', lampLight: '#fcd34d',
    sidewalk: '#1f2937', curb: '#374151', road: '#111827', dash: '#d1d5db',
  },
};

const STEPS = [
  { icon: FiSend, label: 'Request sent', detail: 'Head office → Client site' },
  { icon: FiCheckCircle, label: 'Approved', detail: 'By the administrator' },
  { icon: FiUserCheck, label: 'Vehicle & driver assigned', detail: 'NB-1985 · Sunil' },
  { icon: FiNavigation, label: 'On the way', detail: 'Arriving in 12 min' },
];

// Fixed building sizes so the skyline looks the same on every load (640 units wide, drawn twice for the loop)
const FAR_BUILDINGS = [[0, 70, 120], [46, 54, 150], [104, 80, 105], [188, 44, 165], [236, 72, 128], [312, 58, 150], [374, 90, 112], [468, 50, 172], [522, 66, 130], [592, 48, 145]];
const NEAR_BUILDINGS = [[10, 84, 95], [120, 64, 125], [214, 96, 82], [350, 70, 112], [446, 88, 98], [560, 62, 120]];
const TREES = [70, 300, 520];
const LAMPS = [170, 410, 630];

const GROUND = 300; // y where the sidewalk starts

const Skyline = ({ buildings, color, windowColor, litColor, night, lit }) => (
  <>
    {[0, 640].map((offset) => (
      <g key={offset} transform={`translate(${offset} 0)`}>
        {buildings.map(([x, w, h], i) => (
          <g key={i}>
            <rect x={x} y={GROUND - h} width={w} height={h} rx="2" fill={color} />
            {lit &&
              Array.from({ length: Math.floor((h - 20) / 22) }).map((_, row) =>
                Array.from({ length: Math.floor((w - 12) / 16) }).map((__, col) => {
                  const on = night ? (i + row * 3 + col) % 3 !== 0 : false;
                  return (
                    <rect
                      key={`${row}-${col}`}
                      x={x + 9 + col * 16}
                      y={GROUND - h + 12 + row * 22}
                      width="7"
                      height="9"
                      rx="1"
                      fill={on ? litColor : windowColor}
                      opacity={on ? 0.85 : 0.55}
                    />
                  );
                })
              )}
          </g>
        ))}
      </g>
    ))}
  </>
);

const Cloud = ({ x, y, s = 1, fill }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
    <ellipse cx="0" cy="0" rx="26" ry="11" />
    <ellipse cx="20" cy="-7" rx="18" ry="13" />
    <ellipse cx="40" cy="1" rx="22" ry="10" />
  </g>
);

const Car = ({ night }) => (
  <g className="ride-car">
    {/* shadow */}
    <ellipse cx="110" cy="64" rx="98" ry="7" fill="#000" opacity="0.25" />
    {night && (
      <path d="M210 38 L330 22 L330 62 L210 48 Z" fill="url(#beam)" />
    )}
    {/* body */}
    <path d="M14 46 Q12 30 30 28 L62 26 Q78 6 104 5 L150 5 Q170 6 184 26 L204 30 Q216 33 216 46 L216 52 Q216 56 212 56 L18 56 Q14 56 14 52 Z" fill="#1d5fbf" />
    <path d="M14 46 L216 46 L216 52 Q216 56 212 56 L18 56 Q14 56 14 52 Z" fill="#1a4f9c" />
    {/* windows */}
    <path d="M72 26 Q84 11 104 10 L124 10 L124 26 Z" fill="#dbeafe" opacity="0.9" />
    <path d="M130 10 L150 10 Q164 11 176 26 L130 26 Z" fill="#dbeafe" opacity="0.9" />
    {/* door line + handle */}
    <path d="M127 10 L127 46" stroke="#1a4f9c" strokeWidth="2" />
    <rect x="108" y="31" width="10" height="2.5" rx="1" fill="#dbeafe" opacity="0.8" />
    <rect x="160" y="31" width="10" height="2.5" rx="1" fill="#dbeafe" opacity="0.8" />
    {/* company stripe */}
    <rect x="30" y="38" width="170" height="3" rx="1.5" fill="#60a5fa" opacity="0.9" />
    {/* lights */}
    <rect x="206" y="34" width="10" height="6" rx="2" fill={night ? '#fef08a' : '#fde68a'} />
    <rect x="14" y="34" width="7" height="6" rx="2" fill="#ef4444" />
    {/* wheels */}
    {[58, 168].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="56" r="15" fill="#111827" />
        <g className="ride-wheel">
          <circle cx={cx} cy="56" r="8" fill="#9ca3af" />
          <rect x={cx - 1.5} y="49" width="3" height="14" rx="1" fill="#4b5563" />
          <rect x={cx - 7} y="54.5" width="14" height="3" rx="1" fill="#4b5563" />
        </g>
      </g>
    ))}
  </g>
);

const RideScene = ({ tone = 'day', className = '' }) => {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const p = PALETTES[tone] || PALETTES.day;
  const night = tone === 'night';

  useEffect(() => {
    if (reduceMotion) return undefined;
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2600);
    return () => clearInterval(t);
  }, [reduceMotion]);

  const current = STEPS[reduceMotion ? STEPS.length - 1 : step];
  const Icon = current.icon;

  return (
    <div className={`ride-scene relative overflow-hidden rounded-2xl ${className}`}>
      <svg viewBox="0 0 640 400" className="block w-full h-auto" role="img" aria-label="Animation of a company car driving to its destination">
        <defs>
          <linearGradient id={`sky-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.skyTop} />
            <stop offset="1" stopColor={p.skyBottom} />
          </linearGradient>
          <radialGradient id={`orb-${tone}`}>
            <stop offset="0" stopColor={p.orbGlow} stopOpacity="0.9" />
            <stop offset="1" stopColor={p.orbGlow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fef08a" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* sky, sun/moon */}
        <rect width="640" height="400" fill={`url(#sky-${tone})`} />
        <circle cx="520" cy="80" r="70" fill={`url(#orb-${tone})`} />
        <circle cx="520" cy="80" r="26" fill={p.orb} />
        {night && <circle cx="531" cy="72" r="23" fill={p.skyTop} />}
        {night &&
          [[60, 40], [150, 90], [240, 30], [330, 70], [420, 40], [600, 140], [110, 150]].map(([x, y]) => (
            <circle key={`${x}-${y}`} className="ride-twinkle" cx={x} cy={y} r="1.4" fill="#e5e7eb" style={{ animationDelay: `${(x % 7) * 0.4}s` }} />
          ))}

        {/* clouds drift slowly */}
        <g className="ride-layer ride-clouds" opacity={night ? 0.6 : 0.95}>
          {[0, 640].map((o) => (
            <g key={o} transform={`translate(${o} 0)`}>
              <Cloud x={60} y={70} s={1} fill={p.cloud} />
              <Cloud x={300} y={45} s={0.8} fill={p.cloud} />
              <Cloud x={470} y={135} s={0.7} fill={p.cloud} />
            </g>
          ))}
        </g>

        {/* far skyline */}
        <g className="ride-layer ride-far">
          <Skyline buildings={FAR_BUILDINGS} color={p.far} night={night} />
        </g>

        {/* near skyline with windows */}
        <g className="ride-layer ride-near">
          <Skyline buildings={NEAR_BUILDINGS} color={p.near} windowColor={p.window} litColor={p.windowLit} night={night} lit />
        </g>

        {/* sidewalk, trees and street lamps */}
        <rect y={GROUND} width="640" height="18" fill={p.sidewalk} />
        <rect y={GROUND + 18} width="640" height="4" fill={p.curb} />
        <g className="ride-layer ride-street">
          {[0, 640].map((o) => (
            <g key={o} transform={`translate(${o} 0)`}>
              {TREES.map((x) => (
                <g key={`t${x}`}>
                  <rect x={x - 3} y={GROUND - 34} width="6" height="40" fill={p.trunk} />
                  <circle cx={x} cy={GROUND - 46} r="20" fill={p.tree} />
                  <circle cx={x + 13} cy={GROUND - 36} r="13" fill={p.tree} />
                </g>
              ))}
              {LAMPS.map((x) => (
                <g key={`l${x}`}>
                  <rect x={x - 2} y={GROUND - 92} width="4" height="100" fill={p.lamp} />
                  <rect x={x - 2} y={GROUND - 92} width="20" height="4" rx="2" fill={p.lamp} />
                  <rect x={x + 10} y={GROUND - 89} width="10" height="4" rx="2" fill={p.lampLight} opacity={night ? 1 : 0.5} />
                  {night && <path d={`M${x + 10} ${GROUND - 85} L${x - 6} ${GROUND + 6} L${x + 36} ${GROUND + 6} L${x + 20} ${GROUND - 85} Z`} fill={p.lampLight} opacity="0.08" />}
                </g>
              ))}
            </g>
          ))}
        </g>

        {/* road with moving lane markings */}
        <rect y={GROUND + 22} width="640" height="78" fill={p.road} />
        <line className="ride-dashes" x1="0" x2="700" y1={GROUND + 64} y2={GROUND + 64} stroke={p.dash} strokeWidth="4" strokeDasharray="34 26" opacity="0.8" />

        {/* the car */}
        <g transform={`translate(200 ${GROUND + 2})`}>
          <Car night={night} />
        </g>
      </svg>

      {/* Ride status card */}
      <div className="absolute left-3 top-3 sm:left-4 sm:top-4 rounded-xl px-3.5 py-2.5 shadow-md min-w-[13rem]" style={{ color: '#111827', background: 'rgb(255 255 255 / 0.96)', boxShadow: '0 4px 14px rgb(0 0 0 / 0.18)' }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full" style={{ background: '#dbeafe', color: '#1d5fbf' }}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-tight">{current.label}</span>
              <span className="block text-xs" style={{ color: '#6b7280' }}>{current.detail}</span>
            </span>
          </motion.div>
        </AnimatePresence>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span
              key={s.label}
              className="h-1 flex-1 rounded-full transition-colors duration-300"
              style={{ background: i <= (reduceMotion ? STEPS.length - 1 : step) ? '#1d5fbf' : '#e5e7eb' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default RideScene;
