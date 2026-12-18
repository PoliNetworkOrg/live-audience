import type { CSSProperties } from "react"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./ferragosto.css"

/**
 * Ferragosto, the 15th of August: a beach evening as the sun sets into a violet sea, festoon
 * lights strung between two umbrella pines, a grill with skewers sending up soft smoke and
 * watermelon on a blanket. Magenta and dusky violet, with the last sun's gold as the accent.
 * It is PoliNetwork's barbecue: its logo is enamelled on the grill, its blue-and-white cooler keeps
 * the drinks cold beside it, and the cook's toque wears its badge.
 */

const DUSK = {
  night: "oklch(30% 0.08 290)",
  violet: "oklch(42% 0.12 305)",
  orchid: "oklch(52% 0.16 330)",
  magenta: "oklch(60% 0.19 355)",
  rose: "oklch(71% 0.15 22)",
  orange: "oklch(76% 0.15 55)",
  apricot: "oklch(86% 0.1 68)",
  glow: "oklch(93% 0.08 85)",
  sun: "oklch(96% 0.06 92)",
  gold: "oklch(82% 0.14 72)",
  goldDeep: "oklch(65% 0.15 52)",
  sea: "oklch(44% 0.12 315)",
  seaFar: "oklch(56% 0.15 340)",
  seaNear: "oklch(34% 0.09 300)",
  sand: "oklch(60% 0.1 28)",
  sandLight: "oklch(72% 0.1 48)",
  sandDeep: "oklch(40% 0.09 345)",
  pine: "oklch(23% 0.05 300)",
  pineLit: "oklch(55% 0.16 15)",
  bark: "oklch(28% 0.05 330)",
  plum: "oklch(29% 0.09 330)",
  ink: "oklch(40% 0.15 352)",
  cream: "oklch(96% 0.025 70)",
  lavender: "oklch(88% 0.04 310)",
  bulb: "oklch(94% 0.09 88)",
  bulbWarm: "oklch(82% 0.15 70)",
  wire: "oklch(20% 0.03 300)",
  steel: "oklch(80% 0.02 300)",
  enamel: "oklch(26% 0.04 300)",
  ember: "oklch(72% 0.19 45)",
  emberHot: "oklch(90% 0.13 85)",
  flesh: "oklch(63% 0.2 20)",
  fleshLight: "oklch(76% 0.15 25)",
  pith: "oklch(93% 0.06 125)",
  rind: "oklch(52% 0.13 148)",
  rindDeep: "oklch(36% 0.09 152)",
  seed: "oklch(22% 0.02 30)",
  lime: "oklch(86% 0.14 128)",
}

/** A slice of watermelon: flesh, a rind along the bottom and three seeds, cut out (viewBox 0 0 20 20). */
const SLICE =
  "M10 2 L17.5 15 Q10 19.5 2.5 15 Z M3.6 13.6 L3.1 14.4 Q10 18.6 16.9 14.4 L16.4 13.6 Q10 17.6 3.6 13.6 Z M9.3 8.6 a0.7 1.1 0 1 0 1.4 0 a0.7 1.1 0 1 0 -1.4 0 Z M6.6 11.6 a0.7 1.1 0 1 0 1.4 0 a0.7 1.1 0 1 0 -1.4 0 Z M12 11.6 a0.7 1.1 0 1 0 1.4 0 a0.7 1.1 0 1 0 -1.4 0 Z"

/** Deterministic pseudo-random numbers, so the scenery looks scattered but never moves on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

function r1(value: number) {
  return Math.round(value * 10) / 10
}

// ---- an umbrella pine --------------------------------------------------------------------------

/**
 * The crown of an umbrella pine, wide and flat, as clumps of needles (viewBox 0 0 220 420): big
 * ones behind for the outline, smaller ones in front, each lit on top and shaded below.
 */
const CROWN_BACK = [
  ...Array.from({ length: 12 }, (_, i) => {
    const t = i / 11
    return {
      cx: r1(20 + t * 180),
      cy: r1(94 - 36 * Math.sin(Math.PI * t) ** 0.6 + scatter(i, 31) * 6),
      r: r1(17 + 6 * Math.sin(Math.PI * t) + scatter(i, 32) * 5),
    }
  }),
  ...Array.from({ length: 9 }, (_, i) => ({ cx: 32 + i * 20, cy: r1(104 + scatter(i, 33) * 4), r: 13 })),
]
const CROWN_FRONT = Array.from({ length: 10 }, (_, i) => {
  const t = i / 9
  return {
    cx: r1(30 + t * 160 + (scatter(i, 34) - 0.5) * 8),
    cy: r1(84 - 24 * Math.sin(Math.PI * t) + scatter(i, 35) * 8),
    r: r1(11 + scatter(i, 36) * 5),
  }
})
const CROWN_LOW = Array.from({ length: 7 }, (_, i) => ({
  cx: r1(44 + i * 22 + (scatter(i, 37) - 0.5) * 8),
  cy: r1(100 + scatter(i, 38) * 5),
  r: r1(10 + scatter(i, 39) * 3),
}))

/** An umbrella pine, standing at (62, 420), backlit by the sunset: dark, with a warm rim. */
function Pine() {
  const id = useSvgId("pine")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-k`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(DUSK.violet, DUSK.pine, 15)} />
          <stop offset="0.6" stopColor={DUSK.pine} />
          <stop offset="1" stopColor={mix(DUSK.pine, "black", 88)} />
        </linearGradient>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={DUSK.pine} />
          <stop offset="0.7" stopColor={DUSK.bark} />
          <stop offset="1" stopColor={mix(DUSK.bark, DUSK.pineLit, 60)} />
        </linearGradient>
      </defs>
      {/* A slender trunk that leans, then forks into the crown. */}
      <path
        d="M56 420 C58 340 66 262 84 196 C92 166 100 140 104 112 L110 113 C107 142 101 170 94 200 C80 264 72 340 70 420 Z"
        fill={`url(#${id}-t)`}
      />
      <g stroke={`url(#${id}-t)`} strokeLinecap="round" fill="none">
        <path d="M95 180 C118 158 138 134 150 104" strokeWidth="4.5" />
        <path d="M88 204 C72 176 62 146 58 108" strokeWidth="4" />
        <path d="M128 140 C140 132 158 120 172 104" strokeWidth="2.6" />
        <path d="M66 150 C56 138 44 124 38 106" strokeWidth="2.4" />
      </g>
      {/* The warm rim of light along the top, then the crown over it. */}
      {CROWN_BACK.slice(0, 12).map((clump) => (
        <ellipse
          key={`r${clump.cx}-${clump.cy}`}
          cx={clump.cx}
          cy={clump.cy - 1.6}
          rx={clump.r * 1.35}
          ry={clump.r * 0.78}
          fill={DUSK.pineLit}
          opacity="0.7"
        />
      ))}
      <ellipse cx="110" cy="92" rx="86" ry="20" fill={DUSK.pine} />
      {CROWN_BACK.map((clump) => (
        <ellipse
          key={`b${clump.cx}-${clump.cy}`}
          cx={clump.cx}
          cy={clump.cy}
          rx={clump.r * 1.35}
          ry={clump.r * 0.78}
          fill={DUSK.pine}
        />
      ))}
      {/* Clumps in front: the same dark, told apart by a faint lit edge along each top. */}
      {[...CROWN_FRONT, ...CROWN_LOW].map((clump) => {
        const [rx, ry] = [clump.r * 1.4, clump.r * 0.7]
        return (
          <g key={`f${clump.cx}-${clump.cy}`}>
            <ellipse cx={clump.cx} cy={clump.cy} rx={rx} ry={ry} fill={`url(#${id}-k)`} />
            <path
              d={`M${r1(clump.cx - rx * 0.75)} ${r1(clump.cy - ry * 0.3)} Q${clump.cx} ${r1(clump.cy - ry * 1.25)} ${r1(clump.cx + rx * 0.75)} ${r1(clump.cy - ry * 0.3)}`}
              stroke={mix(DUSK.orchid, DUSK.pineLit, 50)}
              strokeWidth="1.3"
              strokeLinecap="round"
              fill="none"
              opacity="0.3"
            />
          </g>
        )
      })}
    </g>
  )
}

// ---- the grill ---------------------------------------------------------------------------------

/** One skewer: chunks of pepper, onion, meat and courgette on a wooden stick. */
const CHUNKS = [
  DUSK.flesh,
  "oklch(82% 0.16 90)",
  "oklch(44% 0.09 40)",
  "oklch(90% 0.04 330)",
  "oklch(58% 0.13 140)",
]

function Skewer({ x, y, angle, start }: { x: number; y: number; angle: number; start: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M-30 0 H30" stroke="oklch(76% 0.07 70)" strokeWidth="1.4" strokeLinecap="round" />
      {[-20, -10, 0, 10, 20].map((cx, i) => {
        const color = CHUNKS[(i + start) % CHUNKS.length] as string
        return (
          <g key={cx}>
            <rect x={cx - 4.6} y="-4.2" width="9.2" height="8.4" rx="2.6" fill={color} />
            <rect x={cx - 4.6} y="0.4" width="9.2" height="3.8" rx="1.9" fill="black" opacity="0.18" />
            <path
              d={`M${cx - 2.6} -3.4 l1.8 6.4 M${cx + 0.6} -3.4 l1.8 6.4`}
              stroke="black"
              strokeOpacity="0.28"
              strokeWidth="0.9"
            />
            <rect x={cx - 3.4} y="-3.4" width="4" height="1.6" rx="0.8" fill="white" opacity="0.35" />
          </g>
        )
      })}
    </g>
  )
}

/** Grate bars, front to back, inside the rim ellipse. */
const GRATE = (() => {
  const bars: string[] = []
  for (let x = 22; x <= 98; x += 6) {
    const half = 7.6 * Math.sqrt(Math.max(0, 1 - ((x - 60) / 42) ** 2))
    bars.push(`M${x} ${r1(50 - half)} V${r1(50 + half)}`)
  }
  return bars.join(" ")
})()

/** A kettle grill with skewers on it, viewBox 0 0 120 130, standing at (60, 124). */
function Grill({ smoke = true }: { smoke?: boolean }) {
  const id = useSvgId("grill")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-b`} cx="0.3" cy="0.15" r="0.95">
          <stop offset="0" stopColor={mix(DUSK.enamel, "white", 70)} />
          <stop offset="0.35" stopColor={DUSK.enamel} />
          <stop offset="0.85" stopColor={mix(DUSK.enamel, "black", 60)} />
          <stop offset="1" stopColor={mix(DUSK.enamel, DUSK.magenta, 55)} />
        </radialGradient>
        <radialGradient id={`${id}-f`} cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor={DUSK.emberHot} />
          <stop offset="0.4" stopColor={DUSK.ember} />
          <stop offset="1" stopColor={mix(DUSK.ember, "black", 30)} />
        </radialGradient>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor={DUSK.orange} stopOpacity="0.6" />
          <stop offset="1" stopColor={DUSK.orange} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={DUSK.steel} />
          <stop offset="1" stopColor={mix(DUSK.steel, DUSK.plum, 40)} />
        </linearGradient>
        <radialGradient id={`${id}-s`}>
          <stop offset="0" stopColor="black" stopOpacity="0.35" />
          <stop offset="1" stopColor="black" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-p`}>
          <stop offset="0" stopColor={DUSK.lavender} stopOpacity="0.75" />
          <stop offset="0.6" stopColor={DUSK.lavender} stopOpacity="0.35" />
          <stop offset="1" stopColor={DUSK.lavender} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-r`}>
          <ellipse cx="60" cy="50" rx="44" ry="8" />
        </clipPath>
      </defs>
      <ellipse cx="64" cy="124" rx="44" ry="5" fill={`url(#${id}-s)`} />
      {/* Legs: the back one first, then the bowl, then the front two. */}
      <path d="M60 84 V116" stroke={mix(DUSK.steel, DUSK.plum, 55)} strokeWidth="3" strokeLinecap="round" />
      <path
        d="M36 74 L22 120 M84 74 L98 120"
        stroke={`url(#${id}-l)`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path d="M30 98 H90" stroke={mix(DUSK.steel, DUSK.plum, 50)} strokeWidth="1.6" />
      <circle cx="22" cy="120" r="4.2" fill={DUSK.enamel} />
      <circle cx="22" cy="120" r="1.6" fill={DUSK.steel} />
      <path d="M14 51 A46 40 0 0 0 106 51 Z" fill={`url(#${id}-b)`} />
      <path
        d="M22 62 C26 76 36 85 48 89"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.28"
      />
      <path
        d="M100 62 C96 74 88 83 76 88"
        stroke={DUSK.magenta}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
      />
      <rect x="54" y="84" width="12" height="3" rx="1.5" fill={DUSK.steel} opacity="0.7" />
      {/* PoliNetwork's badge enamelled on the bowl, catching the coals' light along its top. */}
      <circle cx="60.6" cy="70.8" r="8.6" fill="black" opacity="0.3" />
      <PnLogo x={60} y={70} size={16} />
      <path
        d="M53.6 65.2 A8 8 0 0 1 64.6 63.4"
        stroke={DUSK.apricot}
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.55"
        fill="none"
      />
      {/* The open bowl: glowing coals, the grate, the skewers on it. */}
      <ellipse cx="60" cy="51" rx="46" ry="9" fill={mix(DUSK.enamel, "black", 50)} />
      <ellipse cx="60" cy="52" rx="42" ry="7" fill={`url(#${id}-f)`} />
      <g clipPath={`url(#${id}-r)`}>
        {[30, 44, 58, 72, 86].map((x, i) => (
          <ellipse
            key={x}
            cx={x}
            cy={53 + (i % 2)}
            rx="5"
            ry="2.4"
            fill={DUSK.emberHot}
            className="ferragosto-ember"
            style={{ animationDelay: `${i * 0.6}s` }}
          />
        ))}
        <path d={GRATE} stroke={DUSK.steel} strokeWidth="1" opacity="0.85" />
      </g>
      <ellipse cx="60" cy="50" rx="44" ry="8" stroke={DUSK.steel} strokeWidth="1.4" fill="none" />
      <path d="M14 51 A46 9 0 0 1 106 51" stroke="white" strokeOpacity="0.35" strokeWidth="1" fill="none" />
      <path d="M4 52 H14 M106 52 H116" stroke={DUSK.enamel} strokeWidth="3.4" strokeLinecap="round" />
      <Skewer x={52} y={46} angle={-6} start={0} />
      <Skewer x={66} y={52} angle={-3} start={2} />
      {/* Warm light thrown up by the coals. */}
      <ellipse cx="60" cy="44" rx="40" ry="16" fill={`url(#${id}-g)`} className="ferragosto-flicker" />
      {smoke &&
        [0, 1, 2, 3].map((i) => (
          <ellipse
            key={i}
            cx={52 + i * 4}
            cy={38}
            rx={9}
            ry={7}
            fill={`url(#${id}-p)`}
            className="ferragosto-smoke"
            style={{ animationDelay: `${i * 1.5}s` }}
          />
        ))}
    </g>
  )
}

// ---- the cooler --------------------------------------------------------------------------------

/**
 * PoliNetwork's cooler: a blue box with a white lid and handle, the logo on the front.
 * viewBox 0 0 50 44, standing on the ground at y 40.
 */
function Cooler() {
  const id = useSvgId("cooler")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0" stopColor={mix(PN.blue, "white", 72)} />
          <stop offset="0.5" stopColor={PN.blue} />
          <stop offset="1" stopColor={mix(PN.navy, DUSK.plum, 55)} />
        </linearGradient>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={DUSK.cream} />
          <stop offset="1" stopColor={DUSK.lavender} />
        </linearGradient>
        <radialGradient id={`${id}-s`}>
          <stop offset="0" stopColor="black" stopOpacity="0.35" />
          <stop offset="1" stopColor="black" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="27" cy="40.5" rx="25" ry="3.2" fill={`url(#${id}-s)`} />
      {/* The handle, folded up over the lid. */}
      <path d="M11 11 C11 2 39 2 39 11" stroke={DUSK.steel} strokeWidth="2.4" fill="none" />
      <path d="M17 5.2 H33" stroke="white" strokeWidth="3.6" strokeLinecap="round" />
      <rect x="4" y="16" width="42" height="24" rx="3" fill={`url(#${id}-b)`} />
      <path d="M41 17 V39" stroke="black" strokeOpacity="0.18" strokeWidth="5" />
      <path d="M4 35 H46" stroke="white" strokeOpacity="0.85" strokeWidth="1.6" />
      <rect x="2.4" y="9.6" width="45.2" height="8" rx="2.6" fill={`url(#${id}-l)`} />
      <path d="M4 16.6 H46" stroke={DUSK.plum} strokeOpacity="0.25" strokeWidth="1" />
      <rect x="2" y="11" width="5" height="5.6" rx="1.2" fill={DUSK.steel} />
      <rect x="43" y="11" width="5" height="5.6" rx="1.2" fill={mix(DUSK.steel, DUSK.plum, 60)} />
      <PnLogo x={24} y={26} size={13} />
      <path
        d="M7 20 C7 18.4 8 17.8 9.4 17.8"
        stroke="white"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.6"
        fill="none"
      />
    </g>
  )
}

// ---- watermelon --------------------------------------------------------------------------------

/** A standing wedge of watermelon, viewBox 0 0 40 40, its rind on the ground at y 36. */
function Wedge() {
  const id = useSvgId("wedge")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-f`} cx="0.45" cy="0.35" r="0.75">
          <stop offset="0" stopColor={DUSK.fleshLight} />
          <stop offset="0.6" stopColor={DUSK.flesh} />
          <stop offset="1" stopColor={mix(DUSK.flesh, DUSK.plum, 70)} />
        </radialGradient>
        <linearGradient id={`${id}-r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={DUSK.rind} />
          <stop offset="1" stopColor={DUSK.rindDeep} />
        </linearGradient>
      </defs>
      <path d="M20 3 L37 27 Q20 34 3 27 Z" fill={`url(#${id}-f)`} />
      <path d="M3 27 Q20 34 37 27 L37.8 29 Q20 36.6 2.2 29 Z" fill={DUSK.pith} />
      <path d="M2.2 29 Q20 36.6 37.8 29 L38.2 31 Q20 39.6 1.8 31 Z" fill={`url(#${id}-r)`} />
      <path
        d="M6 33.4 L7 32 M12 35.4 L13 33.8 M20 36 V34.4 M28 35.4 L27 33.8 M34 33.4 L33 32"
        stroke={DUSK.rindDeep}
        strokeWidth="0.9"
      />
      {[
        [20, 14, 0],
        [14, 20, -20],
        [26, 20, 20],
        [10, 25, -30],
        [20, 24, 0],
        [30, 25, 30],
      ].map(([x, y, a]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${a})`}>
          <ellipse rx="1" ry="1.7" fill={DUSK.seed} />
          <ellipse cx="-0.3" cy="-0.6" rx="0.3" ry="0.5" fill="white" opacity="0.6" />
        </g>
      ))}
      <path d="M18.5 6 L9 20" stroke="white" strokeWidth="1.4" strokeLinecap="round" opacity="0.35" />
    </g>
  )
}

/** A whole watermelon lying down, centred on (0, 0), 28 × 20. */
function Melon() {
  const id = useSvgId("melon")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-v`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={mix(DUSK.rind, "white", 70)} />
          <stop offset="0.5" stopColor={DUSK.rind} />
          <stop offset="1" stopColor={DUSK.rindDeep} />
        </radialGradient>
        <clipPath id={`${id}-c`}>
          <ellipse rx="14" ry="10" />
        </clipPath>
      </defs>
      <ellipse rx="14" ry="10" fill={`url(#${id}-v)`} />
      <g clipPath={`url(#${id}-c)`} stroke={DUSK.rindDeep} strokeWidth="2" fill="none" opacity="0.75">
        <path d="M-12 -10 C-8 -4 -10 4 -6 10" />
        <path d="M-4 -11 C0 -4 -2 4 2 11" />
        <path d="M5 -11 C9 -4 7 4 11 11" />
      </g>
      <ellipse cx="-5" cy="-4.4" rx="5" ry="2.2" fill="white" opacity="0.3" transform="rotate(-14 -5 -4.4)" />
    </g>
  )
}

/** A picnic: a striped blanket with a plate of watermelon and a whole one, viewBox 0 0 180 90. */
function Picnic() {
  const id = useSvgId("picnic")
  const stripes = [
    [0.08, 0.16, DUSK.magenta],
    [0.3, 0.36, DUSK.orange],
    [0.64, 0.7, DUSK.orange],
    [0.84, 0.92, DUSK.magenta],
  ] as const
  const at = (t: number, y: number) => r1(28 - 28 * ((y - 48) / 36) + t * (130 + 40 * ((y - 48) / 36)))
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-v`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="white" stopOpacity="0.12" />
          <stop offset="1" stopColor={DUSK.plum} stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={`${id}-p`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor={DUSK.lavender} />
        </radialGradient>
      </defs>
      <path d="M30 50 L162 50 L176 88 L4 88 Z" fill="black" opacity="0.18" />
      <path d="M28 48 L158 48 L170 84 L0 84 Z" fill={DUSK.cream} />
      {stripes.map(([a, b, color]) => (
        <path
          key={a}
          d={`M${at(a, 48)} 48 L${at(b, 48)} 48 L${at(b, 84)} 84 L${at(a, 84)} 84 Z`}
          fill={color}
          opacity="0.9"
        />
      ))}
      <path d="M28 48 L158 48 L170 84 L0 84 Z" fill={`url(#${id}-v)`} />
      <path d="M1 86 H169" stroke={DUSK.cream} strokeWidth="2" strokeDasharray="1.2 2.4" opacity="0.8" />
      {/* The plate with three wedges, and the whole melon beside it. */}
      <ellipse cx="72" cy="66" rx="34" ry="9" fill="black" opacity="0.15" />
      <ellipse cx="70" cy="64" rx="34" ry="9" fill={`url(#${id}-p)`} />
      <ellipse cx="70" cy="63.5" rx="26" ry="6" fill="none" stroke={DUSK.lavender} strokeWidth="1.2" />
      <g transform="translate(36 30) scale(0.9)">
        <Wedge />
      </g>
      <g transform="translate(76 34) scale(0.84) rotate(6 20 36)">
        <Wedge />
      </g>
      <g transform="translate(56 38) scale(0.8)">
        <Wedge />
      </g>
      <ellipse cx="130" cy="72" rx="16" ry="3.4" fill="black" opacity="0.2" />
      <g transform="translate(128 62)">
        <Melon />
      </g>
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** Festoon lights: swags pinned along the top, each bulb at its place on the curve. */
function swags(count: number, top: number, sag: number, perSwag: number, salt: number) {
  const width = 100 / count
  const bulbs: { left: number; top: number; twinkle: boolean; delay: number }[] = []
  let wire = ""
  for (let s = 0; s < count; s++) {
    const x0 = s * width
    wire += `M${r1(x0)} ${top} Q${r1(x0 + width / 2)} ${top + 2 * sag} ${r1(x0 + width)} ${top} `
    for (let k = 1; k <= perSwag; k++) {
      const t = k / (perSwag + 1)
      const i = s * perSwag + k
      bulbs.push({
        left: x0 + t * width,
        top: top + 4 * sag * t * (1 - t),
        twinkle: scatter(i, salt) > 0.55,
        delay: scatter(i, salt + 1) * 4,
      })
    }
  }
  return { wire, bulbs }
}

const STRANDS = [
  { ...swags(3, 4, 16, 5, 11), size: 7, glow: 16, opacity: 0.85 },
  { ...swags(2, 0, 30, 7, 23), size: 10, glow: 24, opacity: 1 },
]

function Festoon() {
  return (
    // Only where the screen is tall enough to give it its own strip above the header, below the notch.
    <div className="absolute inset-x-0 top-[env(safe-area-inset-top)] hidden h-24 tall:block">
      {STRANDS.map((strand) => (
        <div key={strand.size} className="absolute inset-0" style={{ opacity: strand.opacity }}>
          <svg
            aria-hidden
            viewBox="0 0 100 96"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            <path
              d={strand.wire}
              stroke={DUSK.wire}
              strokeWidth="1.4"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {strand.bulbs.map((bulb) => (
            <span
              key={bulb.left}
              className="absolute block"
              style={{
                left: `${bulb.left}%`,
                top: bulb.top,
                width: strand.size,
                height: strand.size * 1.6,
                marginLeft: -strand.size / 2,
              }}
            >
              <span
                className={
                  bulb.twinkle ? "ferragosto-twinkle absolute rounded-full" : "absolute rounded-full"
                }
                style={{
                  left: "50%",
                  top: "62%",
                  width: strand.glow * 2,
                  height: strand.glow * 2,
                  margin: -strand.glow,
                  background: `radial-gradient(circle, ${mix(DUSK.bulbWarm, "transparent", 55)} 0%, transparent 65%)`,
                  animationDelay: `${bulb.delay}s`,
                }}
              />
              <span
                className="absolute inset-x-[30%] top-0 h-[22%] rounded-[1px]"
                style={{ background: DUSK.wire }}
              />
              <span
                className="absolute inset-x-0 bottom-0 h-[80%] rounded-[50%_50%_50%_50%/40%_40%_60%_60%]"
                style={{
                  background: `radial-gradient(circle at 38% 35%, white 0 12%, ${DUSK.bulb} 35%, ${DUSK.bulbWarm} 100%)`,
                  boxShadow: `0 0 ${strand.size}px ${mix(DUSK.bulbWarm, "transparent", 30)}`,
                }}
              />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

const STARS = Array.from({ length: 16 }, (_, i) => ({
  left: scatter(i, 41) * 100,
  top: 6 + scatter(i, 42) * 30,
  size: 1.5 + scatter(i, 43) * 1.8,
  twinkle: i % 3 === 0,
  delay: scatter(i, 44) * 4,
}))

/** Long thin clouds at the horizon, lit from below by the sun: where (% from the top), how wide. */
const STREAKS = [
  { top: "47%", left: "-12%", width: "64%", height: 18, delay: 0 },
  { top: "55%", left: "44%", width: "72%", height: 14, delay: -14 },
  { top: "41%", left: "56%", width: "44%", height: 12, delay: -7 },
]

/** Sparkles of the setting sun on the sea: a path of light widening towards us. */
const GLITTER = Array.from({ length: 12 }, (_, i) => {
  const t = i / 11
  return {
    top: 4 + t * 90,
    left: 50 + (scatter(i, 51) - 0.5) * (14 + t * 70),
    width: 10 + t * 26 + scatter(i, 52) * 10,
    delay: scatter(i, 53) * 3,
  }
})

function Sea() {
  return (
    <div className="absolute inset-x-0 top-0 h-[48%]">
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to bottom, ${DUSK.seaFar} 0%, ${DUSK.sea} 45%, ${DUSK.seaNear} 100%)`,
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-[2px]"
        style={{
          background: `linear-gradient(to right, transparent, ${DUSK.apricot} 40%, ${DUSK.glow} 58%, ${DUSK.apricot} 72%, transparent)`,
        }}
      />
      <div className="absolute inset-y-0 left-[70%] w-40 -translate-x-1/2">
        {GLITTER.map((glint) => (
          <span
            key={glint.top}
            className="ferragosto-glint absolute block h-[2px] rounded-full"
            style={{
              top: `${glint.top}%`,
              left: `${glint.left}%`,
              width: glint.width,
              marginLeft: -glint.width / 2,
              background: DUSK.apricot,
              boxShadow: `0 0 6px ${DUSK.orange}`,
              animationDelay: `${glint.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

/** The far coast on the right, with a village's lights coming on (240 × 40). */
function Coast() {
  return (
    <svg aria-hidden viewBox="0 0 240 40" className="absolute right-0 bottom-full h-10 w-60">
      <path
        d="M0 40 C30 36 50 28 80 26 C110 24 130 14 160 12 C190 10 214 16 240 14 V40 Z"
        fill={mix(DUSK.violet, DUSK.magenta, 70)}
      />
      <path d="M40 40 C70 34 100 32 130 28 C160 24 200 26 240 24 V40 Z" fill={DUSK.violet} />
      {[
        [112, 33],
        [126, 31],
        [140, 30],
        [152, 32],
        [170, 29],
        [186, 30],
        [204, 28],
        [220, 29],
      ].map(([x, y], i) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="0.9"
          fill={DUSK.bulb}
          className={i % 3 ? undefined : "ferragosto-twinkle"}
          style={{ animationDelay: `${i * 0.7}s` }}
        />
      ))}
    </svg>
  )
}

function Beach() {
  const sand = useSvgId("dusk-sand")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[60%]">
      <svg
        aria-hidden
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={sand} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={DUSK.sandLight} />
            <stop offset="0.4" stopColor={DUSK.sand} />
            <stop offset="1" stopColor={DUSK.sandDeep} />
          </linearGradient>
        </defs>
        <path
          d="M0 34 C260 14 520 40 800 26 C1080 12 1340 34 1600 20 V300 H0 Z"
          fill={DUSK.lavender}
          opacity="0.35"
          className="ferragosto-lap"
        />
        <path d="M0 44 C260 24 520 50 800 36 C1080 22 1340 44 1600 30 V300 H0 Z" fill={`url(#${sand})`} />
        <path
          d="M0 44 C260 24 520 50 800 36 C1080 22 1340 44 1600 30"
          stroke={DUSK.apricot}
          strokeOpacity="0.55"
          strokeWidth="1.5"
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: DUSK.sandDeep }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `linear-gradient(to bottom, ${DUSK.night} 0%, ${DUSK.violet} 24%, ${DUSK.orchid} 40%, ${DUSK.magenta} 52%, ${DUSK.rose} 61%, ${DUSK.orange} 67%, ${DUSK.apricot} 71%)`,
        }}
      >
        {STARS.map((star) => (
          <span
            key={star.left}
            className={star.twinkle ? "ferragosto-twinkle absolute rounded-full" : "absolute rounded-full"}
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size,
              height: star.size,
              background: DUSK.cream,
              opacity: star.twinkle ? undefined : 0.6,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
        {STREAKS.map((streak) => (
          <div
            key={streak.top}
            className="ferragosto-drift absolute rounded-full"
            style={{
              top: streak.top,
              left: streak.left,
              width: streak.width,
              height: streak.height,
              background: `radial-gradient(50% 50% at 50% 62%, ${mix(DUSK.apricot, "transparent", 55)}, ${mix(DUSK.rose, "transparent", 25)} 55%, transparent)`,
              animationDelay: `${streak.delay}s`,
            }}
          />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-[34svh] min-h-56">
          {/* The setting sun, half in the sea. */}
          <div className="absolute top-0 left-[70%] size-0">
            <span
              className="ferragosto-glow absolute block size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background: `radial-gradient(circle, ${mix(DUSK.glow, "transparent", 80)} 0%, ${mix(DUSK.orange, "transparent", 45)} 28%, transparent 66%)`,
              }}
            />
            <span
              className="absolute block size-28 -translate-x-1/2 -translate-y-[58%] rounded-full"
              style={{
                background: `radial-gradient(circle at 50% 40%, ${DUSK.sun} 0%, ${DUSK.glow} 40%, ${DUSK.orange} 100%)`,
                boxShadow: `0 0 40px ${mix(DUSK.glow, "transparent", 60)}`,
              }}
            />
          </div>
          <Coast />
          <Sea />
          <Beach />
        </div>
        {/* Two umbrella pines frame the beach, the lights strung between them. */}
        <svg
          aria-hidden
          viewBox="0 0 220 420"
          preserveAspectRatio="xMinYMax meet"
          className="absolute bottom-0 left-[-96px] h-[max(78svh,420px)] w-auto"
        >
          <Pine />
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 220 420"
          preserveAspectRatio="xMinYMax meet"
          className="absolute right-[-110px] bottom-0 h-[max(70svh,380px)] w-auto -scale-x-100"
        >
          <Pine />
        </svg>
        <Festoon />
        <svg
          aria-hidden
          viewBox="0 0 180 90"
          className="absolute h-auto"
          style={{ left: "-4px", bottom: "1%", width: "clamp(130px, 40vw, 210px)" }}
        >
          <Picnic />
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 120 130"
          className="absolute h-auto overflow-visible"
          style={{ right: "4%", bottom: "2%", width: "clamp(92px, 27vw, 150px)" }}
        >
          <Grill />
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 50 44"
          className="absolute h-auto"
          style={{
            right: "calc(4% + clamp(92px, 27vw, 150px) - 0.5rem)",
            bottom: "1%",
            width: "clamp(46px, 13vw, 70px)",
          }}
        >
          <Cooler />
        </svg>
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

const HERO_BULBS = Array.from({ length: 9 }, (_, i) => {
  const t = (i + 1) / 10
  return { x: 22 + t * 216, y: 26 + 4 * 30 * t * (1 - t), twinkle: i % 3 === 1, delay: i * 0.45 }
})

function Hero() {
  const sky = useSvgId("hero-sky")
  const sun = useSvgId("hero-sun")
  const halo = useSvgId("hero-halo")
  const sea = useSvgId("hero-sea")
  const ground = useSvgId("hero-ground")
  const plinth = useSvgId("hero-plinth")
  const clip = useSvgId("hero-disk")
  const bulb = useSvgId("hero-bulb")
  const glow = useSvgId("hero-bulb-glow")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 212" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={DUSK.violet} />
            <stop offset="0.35" stopColor={DUSK.orchid} />
            <stop offset="0.6" stopColor={DUSK.magenta} />
            <stop offset="0.8" stopColor={DUSK.orange} />
            <stop offset="1" stopColor={DUSK.apricot} />
          </linearGradient>
          <radialGradient id={sun} cx="0.5" cy="0.4" r="0.6">
            <stop offset="0" stopColor={DUSK.sun} />
            <stop offset="0.5" stopColor={DUSK.glow} />
            <stop offset="1" stopColor={DUSK.orange} />
          </radialGradient>
          <radialGradient id={halo}>
            <stop offset="0" stopColor={DUSK.glow} stopOpacity="0.8" />
            <stop offset="1" stopColor={DUSK.orange} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={sea} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={DUSK.seaFar} />
            <stop offset="1" stopColor={DUSK.seaNear} />
          </linearGradient>
          <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={DUSK.sandLight} />
            <stop offset="0.6" stopColor={DUSK.sand} />
            <stop offset="1" stopColor={mix(DUSK.sand, DUSK.sandDeep, 50)} />
          </linearGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={DUSK.plum} stopOpacity="0.3" />
            <stop offset="1" stopColor={DUSK.plum} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={bulb} cx="0.38" cy="0.35" r="0.7">
            <stop offset="0" stopColor="white" />
            <stop offset="0.4" stopColor={DUSK.bulb} />
            <stop offset="1" stopColor={DUSK.bulbWarm} />
          </radialGradient>
          <radialGradient id={glow}>
            <stop offset="0" stopColor={DUSK.bulbWarm} stopOpacity="0.55" />
            <stop offset="1" stopColor={DUSK.bulbWarm} stopOpacity="0" />
          </radialGradient>
          <clipPath id={clip}>
            <circle cx="130" cy="108" r="92" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="204" rx="118" ry="9" fill={`url(#${plinth})`} />
        {/* A round view of the sunset: the sun sinking into the sea, a pine against the sky. */}
        <g clipPath={`url(#${clip})`}>
          <rect x="30" y="10" width="200" height="200" fill={`url(#${sky})`} />
          <circle cx="150" cy="134" r="60" fill={`url(#${halo})`} className="ferragosto-glow" />
          <circle cx="150" cy="134" r="26" fill={`url(#${sun})`} />
          <path
            d="M60 90 C80 86 110 88 130 92"
            fill="none"
            stroke={DUSK.apricot}
            strokeOpacity="0.4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M150 80 C170 77 196 79 214 83"
            fill="none"
            stroke={DUSK.apricot}
            strokeOpacity="0.35"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect x="30" y="140" width="200" height="70" fill={`url(#${sea})`} />
          <rect x="30" y="140" width="200" height="1.6" fill={DUSK.glow} opacity="0.7" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse
              key={i}
              cx={150 + (scatter(i, 61) - 0.5) * (6 + i * 8)}
              cy={145 + i * 5}
              rx={5 + i * 2.4}
              ry="0.9"
              fill={DUSK.apricot}
              className="ferragosto-glint"
              style={{ animationDelay: `${scatter(i, 62) * 3}s` }}
            />
          ))}
          <g transform="translate(18 34) scale(0.42)">
            <Pine />
          </g>
        </g>
        <circle
          cx="130"
          cy="108"
          r="92"
          fill="none"
          stroke={DUSK.apricot}
          strokeOpacity="0.55"
          strokeWidth="2"
        />
        {/* A terrace of warm sand in front. */}
        <path
          d="M10 184 C20 168 66 162 110 163 C160 164 214 160 244 174 C258 181 256 194 238 199 C214 205 170 206 130 206 C90 206 40 204 20 198 C6 194 4 189 10 184 Z"
          fill={`url(#${ground})`}
        />
        <path
          d="M18 180 C34 170 72 165 110 166"
          stroke={DUSK.apricot}
          strokeOpacity="0.7"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
        <g transform="translate(-4 136) scale(0.66)">
          <Picnic />
        </g>
        <g transform="translate(142 80) scale(0.92)">
          <Grill />
        </g>
        <g transform="translate(110 156) scale(0.86)">
          <Cooler />
        </g>
        {/* The festoon draped across the top. */}
        <path d="M22 26 Q130 86 238 26" stroke={DUSK.wire} strokeWidth="1.2" fill="none" />
        <circle cx="22" cy="26" r="2.4" fill={DUSK.wire} />
        <circle cx="238" cy="26" r="2.4" fill={DUSK.wire} />
        {HERO_BULBS.map((b) => (
          <g key={b.x} transform={`translate(${r1(b.x)} ${r1(b.y)})`}>
            <circle
              cy="6"
              r="11"
              fill={`url(#${glow})`}
              className={b.twinkle ? "ferragosto-twinkle" : undefined}
              style={{ animationDelay: `${b.delay}s` }}
            />
            <rect x="-1.6" y="-0.5" width="3.2" height="2.6" rx="0.6" fill={DUSK.wire} />
            <ellipse cy="6" rx="3.4" ry="4.4" fill={`url(#${bulb})`} />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A grill chef's toque, puffed and pleated, with PoliNetwork's badge: for the piggy bank and friends. */
function Topper() {
  const puff = useSvgId("toque")
  const band = useSvgId("toque-band")
  return (
    <g>
      <defs>
        <radialGradient id={puff} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={DUSK.cream} />
          <stop offset="1" stopColor={mix(DUSK.lavender, DUSK.orchid, 75)} />
        </radialGradient>
        <linearGradient id={band} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" />
          <stop offset="0.7" stopColor={DUSK.cream} />
          <stop offset="1" stopColor={DUSK.lavender} />
        </linearGradient>
      </defs>
      <path
        d="M-8.5 -6 C-14 -7 -14.5 -15 -9 -16.5 C-9 -22.5 -2.5 -24.5 0.5 -20.5 C3 -24.5 10 -23 9.6 -17 C15 -16 14.6 -7.4 8.6 -6 Z"
        fill={`url(#${puff})`}
      />
      <g stroke={DUSK.lavender} strokeWidth="0.8" fill="none" strokeLinecap="round" opacity="0.9">
        <path d="M-4 -7 C-5 -11 -4.6 -15 -2.6 -18" />
        <path d="M3.6 -7 C4.6 -11 4.4 -14.6 2.8 -17.6" />
        <path d="M-9 -16.5 C-7.4 -15.4 -6.6 -13.6 -6.6 -11.6" />
        <path d="M9.6 -17 C8.2 -15.6 7.6 -14 7.8 -12" />
      </g>
      <path
        d="M-6 -19 C-4.6 -21 -2.6 -21.6 -1 -21"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="-9" y="-7.6" width="18" height="8.4" rx="1.6" fill={`url(#${band})`} />
      <g stroke={DUSK.lavender} strokeWidth="0.7">
        <path d="M-5.5 -6.8 V0 M-2 -6.8 V0.4 M1.6 -6.8 V0.4 M5.2 -6.8 V0" />
      </g>
      <rect x="-9" y="-1.4" width="18" height="2.2" rx="1" fill={PN.blue} opacity="0.9" />
      <PnLogo x={0} y={-3.6} size={6.6} dotted={false} />
    </g>
  )
}

/** Embers rising from the grill, glowing and flickering. */
const EMBERS = Array.from({ length: 12 }, (_, i) => ({
  left: scatter(i, 71) * 100,
  size: 3 + scatter(i, 72) * 4,
  duration: 6 + scatter(i, 73) * 6,
  delay: -scatter(i, 74) * 12,
  drift: (scatter(i, 75) - 0.5) * 40,
}))

function Particles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {EMBERS.map((ember) => (
        <span
          key={ember.left}
          className="ferragosto-rise absolute -bottom-3 block rounded-full"
          style={
            {
              left: `${ember.left}%`,
              width: ember.size,
              height: ember.size,
              background: `radial-gradient(circle, ${DUSK.emberHot} 0 30%, ${DUSK.ember} 70%)`,
              boxShadow: `0 0 ${ember.size * 1.6}px ${mix(DUSK.ember, "transparent", 40)}`,
              animationDuration: `${ember.duration}s`,
              animationDelay: `${ember.delay}s`,
              "--drift": `${ember.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`
const sheen = (light: string, deep: string) => `linear-gradient(180deg, ${light}, ${deep})`

export const ferragostoLook: Look = {
  id: "ferragosto",
  Scene,
  // The festoon hangs above the header on tall screens.
  strip: true,
  night: true,
  cards: true,
  motif: SLICE,
  colors: {
    light: DUSK.rose,
    main: DUSK.magenta,
    deep: DUSK.plum,
    accent: DUSK.gold,
    accentDeep: DUSK.goldDeep,
    accentInk: DUSK.plum,
    ink: DUSK.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: "oklch(36% 0.11 325)", text: "white" },
      { fill: DUSK.apricot, text: DUSK.plum },
      // A shade deeper than `magenta`, so the small white names read well (4.5:1).
      { fill: "oklch(52% 0.2 355)", text: "white" },
      { fill: "oklch(86% 0.07 12)", text: DUSK.plum },
      { fill: PN.blue, text: "white" },
      { fill: DUSK.gold, text: DUSK.plum },
    ],
    mine: { fill: DUSK.lime, text: DUSK.plum },
    rim: DUSK.plum,
    seam: DUSK.apricot,
    bulbs: [DUSK.bulb, DUSK.bulbWarm, "white", DUSK.rose],
  },
  confetti: [DUSK.magenta, DUSK.orange, DUSK.gold, PN.blue, DUSK.lime, DUSK.rose, "white"],
  bars: {
    mine: stripes(DUSK.magenta, "oklch(66% 0.17 0)"),
    other: stripes(DUSK.apricot, "oklch(91% 0.06 70)"),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen("oklch(62% 0.19 355)", "oklch(44% 0.16 335)"), text: "white" },
    weak: { fill: sheen(DUSK.cream, DUSK.apricot), text: DUSK.plum },
    mine: { fill: sheen("oklch(90% 0.1 85)", DUSK.gold), text: DUSK.plum },
    cap: null,
  },
  podium: [
    { fill: sheen("oklch(90% 0.1 85)", DUSK.goldDeep), text: DUSK.plum },
    { fill: sheen("oklch(86% 0.08 12)", DUSK.rose), text: DUSK.plum },
    { fill: sheen("oklch(80% 0.07 305)", "oklch(62% 0.12 305)"), text: DUSK.plum },
  ],
  Hero,
  Topper,
  Particles,
}
