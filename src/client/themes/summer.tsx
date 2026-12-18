import type { CSSProperties } from "react"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./summer.css"

/**
 * Summer by the sea: a high sun over a turquoise bay, a hazy headland, gulls gliding, and a beach
 * of warm sand under striped ombrelloni. Turquoise and coral, with the sun's gold as the accent.
 * PoliNetwork has its spot on the beach: an ombrellone in its blue and white with the logo on the
 * canopy, a beach ball with the logo, a surfboard planted in the sand.
 */

const SEA = {
  skyHigh: "oklch(77% 0.1 236)",
  sky: "oklch(86% 0.07 226)",
  haze: "oklch(95.5% 0.03 205)",
  deep: "oklch(52% 0.11 222)",
  sea: "oklch(68% 0.125 202)",
  shallow: "oklch(82% 0.1 190)",
  lagoon: "oklch(90% 0.065 185)",
  foam: "oklch(98.5% 0.012 200)",
  sandLight: "oklch(96% 0.032 86)",
  sand: "oklch(91% 0.055 80)",
  sandDeep: "oklch(82% 0.075 70)",
  wet: "oklch(80% 0.06 78)",
  coral: "oklch(67% 0.175 35)",
  coralLight: "oklch(80% 0.11 42)",
  coralDeep: "oklch(53% 0.165 31)",
  cream: "oklch(97.5% 0.022 88)",
  gold: "oklch(85% 0.155 85)",
  goldLight: "oklch(94% 0.08 95)",
  goldDeep: "oklch(66% 0.15 66)",
  teal: "oklch(44% 0.085 222)",
  navy: "oklch(30% 0.07 232)",
  cape: "oklch(74% 0.06 238)",
  capeDeep: "oklch(64% 0.065 242)",
  straw: "oklch(84% 0.09 82)",
  strawDeep: "oklch(66% 0.1 66)",
  gull: "oklch(66% 0.02 240)",
  steel: "oklch(88% 0.01 240)",
}

/** A sun: a disc and eight rays, separate outlines (viewBox 0 0 20 20). */
const SUN_MOTIF = (() => {
  const parts = ["M5.6 10 A4.4 4.4 0 1 1 14.4 10 A4.4 4.4 0 1 1 5.6 10 Z"]
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4
    const [c, s] = [Math.cos(a), Math.sin(a)]
    const p = (r: number, w: number) => `${r1(10 + r * c - w * s)} ${r1(10 + r * s + w * c)}`
    parts.push(`M${p(5.8, -1.15)} L${p(9.6, 0)} L${p(5.8, 1.15)} Z`)
  }
  return parts.join(" ")
})()

/** Deterministic pseudo-random numbers, so the scenery looks scattered but never moves on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

function r1(value: number) {
  return Math.round(value * 10) / 10
}

// ---- an ombrellone -----------------------------------------------------------------------------

/**
 * The canopy is seen from a little below: its near rim bows up and the striped underside shows
 * beneath it. Panels narrow towards the sides, as on a real dome. viewBox 0 0 120 150, standing
 * at (60, 146).
 */
const PANELS = 8
const rimX = (i: number) => 60 - 56 * Math.cos((Math.PI * i) / PANELS)
const rimY = (i: number) => 50 - 3.5 * Math.sin((Math.PI * i) / PANELS)
const rib = (i: number) => `${r1(60 + (rimX(i) - 60) * 0.82)} 17`
const scallop = (i: number) => {
  const depth = 1.4 + 0.13 * (rimX(i + 1) - rimX(i))
  const x = (rimX(i) + rimX(i + 1)) / 2
  const y = (rimY(i) + rimY(i + 1)) / 2 + depth * 2
  return `Q${r1(x)} ${r1(y)} ${r1(rimX(i + 1))} ${r1(rimY(i + 1))}`
}
const CANOPY_PANELS = Array.from(
  { length: PANELS },
  (_, i) => `M60 12 Q${rib(i)} ${r1(rimX(i))} ${r1(rimY(i))} ${scallop(i)} Q${rib(i + 1)} 60 12 Z`,
)
const FRONT_RIM = Array.from({ length: PANELS }, (_, i) => scallop(i)).join(" ")
const CANOPY = `M60 12 Q${rib(0)} 4 50 ${FRONT_RIM} Q${rib(PANELS)} 60 12 Z`
const UNDERSIDE = `M4 50 ${FRONT_RIM} A56 7.5 0 0 1 4 50 Z`
const UNDER_RIBS = [1, 2, 3, 4, 5, 6, 7]
  .map((k) => {
    const a = (k * Math.PI) / 8
    return `M60 52.5 L${r1(60 + 56 * Math.cos(a))} ${r1(50 + 7.5 * Math.sin(a))}`
  })
  .join(" ")

function Umbrella({
  stripe,
  far = 0,
  tilt = -5,
  shadow = true,
  logo = false,
}: {
  stripe: string
  far?: number
  tilt?: number
  shadow?: boolean
  /** PoliNetwork's logo printed on the white panel left of the middle, the one facing us. */
  logo?: boolean
}) {
  const id = useSvgId("ombrellone")
  const fade = (color: string) => (far ? mix(color, SEA.haze, 100 - far) : color)
  const cream = fade(SEA.cream)
  const tint = fade(stripe)
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-v`} x1="0" y1="0" x2="1" y2="0.15">
          <stop offset="0" stopColor="white" stopOpacity="0.4" />
          <stop offset="0.38" stopColor="white" stopOpacity="0" />
          <stop offset="0.66" stopColor={SEA.navy} stopOpacity="0" />
          <stop offset="1" stopColor={SEA.navy} stopOpacity={far ? 0.12 : 0.3} />
        </linearGradient>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.25" />
          <stop offset="0.6" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor={SEA.navy} stopOpacity={far ? 0.05 : 0.14} />
        </linearGradient>
        <linearGradient id={`${id}-u`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(tint, SEA.navy, 55)} />
          <stop offset="1" stopColor={mix(tint, SEA.navy, 78)} />
        </linearGradient>
        <linearGradient id={`${id}-p`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={fade("white")} />
          <stop offset="0.6" stopColor={fade(SEA.steel)} />
          <stop offset="1" stopColor={fade(mix(SEA.steel, SEA.navy, 70))} />
        </linearGradient>
        <radialGradient id={`${id}-s`}>
          <stop offset="0" stopColor={SEA.goldDeep} stopOpacity="0.4" />
          <stop offset="1" stopColor={SEA.goldDeep} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-h`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="white" stopOpacity="0.55" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-c`}>
          <path d={CANOPY} />
        </clipPath>
      </defs>
      {/* Its shade on the sand, thrown to the right. */}
      {shadow && <ellipse cx="84" cy="145" rx="50" ry="7" fill={`url(#${id}-s)`} />}
      <g transform={`rotate(${tilt} 60 146)`}>
        <path d={UNDERSIDE} fill={`url(#${id}-u)`} />
        <path d={UNDER_RIBS} stroke={mix(tint, SEA.navy, 40)} strokeWidth="0.7" opacity="0.7" />
        <path d="M58.6 50 H61.4 V146 H58.6 Z" fill={`url(#${id}-p)`} />
        <rect x="57.8" y="92" width="4.4" height="6" rx="1.4" fill={`url(#${id}-p)`} />
        <path d="M58 98 H62" stroke={SEA.navy} strokeOpacity="0.18" strokeWidth="0.8" />
        {CANOPY_PANELS.map((d, i) => (
          <path key={d} d={d} fill={i % 2 ? cream : tint} />
        ))}
        <g clipPath={`url(#${id}-c)`}>
          {logo && (
            <g transform="translate(50.2 35.2) rotate(-4) scale(0.86 1)">
              <PnLogo size={15.4} rim={null} disc={fade(PN.blue)} />
            </g>
          )}
          <rect x="0" y="8" width="120" height="50" fill={`url(#${id}-v)`} />
          <rect x="0" y="8" width="120" height="50" fill={`url(#${id}-t)`} />
          <ellipse cx="40" cy="26" rx="20" ry="8" fill={`url(#${id}-h)`} transform="rotate(-18 40 26)" />
        </g>
        {/* The seams catch the light, and the rim a thin shadow. */}
        <path
          d={`M4 50 ${FRONT_RIM}`}
          stroke={SEA.navy}
          strokeOpacity={far ? 0.08 : 0.16}
          strokeWidth="0.8"
          fill="none"
        />
        <circle cx="60" cy="10.6" r="2.6" fill={fade(SEA.goldDeep)} />
        <circle cx="59.2" cy="9.8" r="1" fill="white" opacity="0.7" />
      </g>
      {/* A little heap of sand round the pole. */}
      {shadow && <path d="M50 147 Q60 140 70 147 Z" fill={SEA.sandDeep} opacity="0.7" />}
    </g>
  )
}

// ---- a beach ball and a towel ------------------------------------------------------------------

/** A beach ball centred on (0, 0), 10 across the radius; PoliNetwork's is blue and white, with the logo. */
function BeachBall({ pn = false }: { pn?: boolean }) {
  const id = useSvgId("ball")
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}>
          <circle r="10" />
        </clipPath>
        <radialGradient id={`${id}-v`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="white" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="white" stopOpacity="0" />
          <stop offset="0.8" stopColor={SEA.navy} stopOpacity="0.12" />
          <stop offset="1" stopColor={SEA.navy} stopOpacity="0.38" />
        </radialGradient>
        <radialGradient id={`${id}-s`}>
          <stop offset="0" stopColor={SEA.goldDeep} stopOpacity="0.45" />
          <stop offset="1" stopColor={SEA.goldDeep} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="3" cy="10" rx="11" ry="2.4" fill={`url(#${id}-s)`} />
      <g clipPath={`url(#${id}-c)`}>
        <circle r="10" fill={SEA.cream} />
        <path d="M2.5 -10 C-13 -6 -13 6 -2.5 10 C-7 4 -6.5 -4 2.5 -10 Z" fill={pn ? PN.blue : SEA.coral} />
        <path
          d="M2.5 -10 C5.5 -4 4.5 4 -2.5 10 C9 7 13 -4 2.5 -10 Z"
          fill={pn ? mix(PN.blue, "white", 55) : SEA.sea}
        />
        <path d="M-2.5 10 C-6 11 -11 6 -11 6 L-11 14 H6 Z" fill={pn ? PN.navy : SEA.gold} />
        {pn && (
          <g transform="translate(-0.6 -0.4) rotate(-14) scale(0.82 1)">
            <PnLogo size={7.6} rim={null} dotted={false} />
          </g>
        )}
        <circle r="10" fill={`url(#${id}-v)`} />
      </g>
      <ellipse cx="2.2" cy="-9.2" rx="2" ry="1.2" fill={SEA.gold} transform="rotate(-20 2.2 -9.2)" />
      <path
        d="M-6.5 -4.5 C-5 -7 -2.5 -8.2 -0.5 -8.5"
        stroke="white"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
        fill="none"
      />
    </g>
  )
}

/** A striped towel lying on the sand, seen in perspective: (0, 0) to (84, 16). */
function Towel({ color }: { color: string }) {
  const id = useSvgId("towel")
  const stripes = [0.14, 0.24, 0.76, 0.86]
  const at = (t: number, y: number) => r1(12 - 12 * (y / 16) + t * (72 + 12 * (y / 16)))
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-v`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="white" stopOpacity="0.2" />
          <stop offset="1" stopColor={SEA.navy} stopOpacity="0.14" />
        </linearGradient>
      </defs>
      <path d="M13 2 L86 2 L88 18 L1 18 Z" fill={SEA.sandDeep} opacity="0.45" />
      <path d="M12 0 L84 0 L84 16 L0 16 Z" fill={SEA.cream} />
      {stripes.map((t, i) =>
        i % 2 ? null : (
          <path
            key={t}
            d={`M${at(t, 0)} 0 L${at(stripes[i + 1] as number, 0)} 0 L${at(stripes[i + 1] as number, 16)} 16 L${at(t, 16)} 16 Z`}
            fill={color}
          />
        ),
      )}
      <path
        d={`M${at(0.42, 0)} 0 L${at(0.58, 0)} 0 L${at(0.58, 16)} 16 L${at(0.42, 16)} 16 Z`}
        fill={SEA.gold}
      />
      <path d="M12 0 L84 0 L84 16 L0 16 Z" fill={`url(#${id}-v)`} />
      <path d="M0.6 16 H84" stroke={SEA.navy} strokeOpacity="0.15" strokeWidth="1" />
    </g>
  )
}

/**
 * PoliNetwork's surfboard planted upright in the sand: white, a blue stripe down its length and the
 * logo near the nose. viewBox 0 0 30 100, its tail buried at (15, 96).
 */
function Surfboard() {
  const id = useSvgId("surf")
  const board = "M15 2 C24 14 26 40 25 62 C24.4 76 22 88 20 96 H10 C8 88 5.6 76 5 62 C4 40 6 14 15 2 Z"
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-v`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor={SEA.navy} stopOpacity="0.22" />
        </linearGradient>
        <clipPath id={`${id}-c`}>
          <path d={board} />
        </clipPath>
        <radialGradient id={`${id}-s`}>
          <stop offset="0" stopColor={SEA.goldDeep} stopOpacity="0.45" />
          <stop offset="1" stopColor={SEA.goldDeep} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="24" cy="96" rx="16" ry="3" fill={`url(#${id}-s)`} />
      <path d={board} fill={SEA.cream} />
      <g clipPath={`url(#${id}-c)`}>
        <path d="M11.6 0 H18.4 V100 H11.6 Z" fill={PN.blue} />
        <path d="M10 0 H11 V100 H10 Z M19 0 H20 V100 H19 Z" fill={PN.navy} />
        <rect x="0" y="0" width="30" height="100" fill={`url(#${id}-v)`} />
      </g>
      <path d={board} stroke={SEA.navy} strokeOpacity="0.2" strokeWidth="0.8" fill="none" />
      <PnLogo x={15} y={28} size={13} />
      <path
        d="M8.6 18 C9.6 12 11.6 7.6 14 4.6"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.8"
        fill="none"
      />
      {/* Sand heaped round the buried tail. */}
      <path d="M4 97 Q15 88 26 97 Z" fill={SEA.sandDeep} opacity="0.8" />
      <path d="M6 96 Q15 90 24 96" stroke="white" strokeOpacity="0.5" strokeWidth="0.8" fill="none" />
    </g>
  )
}

// ---- a gull ------------------------------------------------------------------------------------

/** A gull gliding to the right, centred on (0, 0), about 24 wide; its wings beat in turn. */
function Gull({ flap = true }: { flap?: boolean }) {
  const id = useSvgId("gull")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor={SEA.steel} />
        </linearGradient>
      </defs>
      <g className={flap ? "summer-flap-far" : undefined}>
        <path d="M1 -0.5 C3 -3.5 6 -5.2 9.5 -5 C7.6 -4 6 -2.6 4.6 -0.6 Z" fill={SEA.steel} />
        <path d="M9.5 -5 C8.4 -4.6 7.6 -4.1 6.9 -3.5 L8.4 -3.4 Z" fill={SEA.gull} />
      </g>
      <ellipse cx="0" cy="0.4" rx="4.4" ry="1.7" fill={`url(#${id}-w)`} />
      <path d="M-4 0.6 L-6.6 -0.4 L-6.2 1.4 Z" fill={SEA.steel} />
      <circle cx="4" cy="-0.5" r="1.5" fill="white" />
      <path d="M5.3 -0.6 L7.2 -0.2 L5.3 0.2 Z" fill={SEA.gold} />
      <circle cx="4.4" cy="-0.9" r="0.35" fill={SEA.navy} />
      <g className={flap ? "summer-flap" : undefined}>
        <path d="M1.4 0 C-1 -3.6 -5.4 -6.2 -11.5 -5.8 C-8 -4.6 -5 -2.4 -2.6 0.8 Z" fill={`url(#${id}-w)`} />
        <path
          d="M-11.5 -5.8 C-10 -5.2 -8.8 -4.6 -7.8 -3.8 L-9.2 -3.2 C-10 -4.4 -10.8 -5.1 -11.5 -5.8 Z"
          fill={SEA.gull}
        />
      </g>
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** The sun with its slow-turning rays and wide glow. */
function Sun({ className, style }: { className?: string; style?: CSSProperties }) {
  const disc = useSvgId("sun-disc")
  const glow = useSvgId("sun-glow")
  const ray = useSvgId("sun-ray")
  return (
    <svg aria-hidden viewBox="-100 -100 200 200" className={className} style={style} overflow="visible">
      <defs>
        <radialGradient id={disc} cx="0.4" cy="0.36" r="0.7">
          <stop offset="0" stopColor="white" />
          <stop offset="0.35" stopColor={SEA.goldLight} />
          <stop offset="1" stopColor={SEA.gold} />
        </radialGradient>
        <radialGradient id={glow}>
          <stop offset="0.25" stopColor={SEA.goldLight} stopOpacity="0.9" />
          <stop offset="0.5" stopColor="white" stopOpacity="0.35" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={ray}>
          <stop offset="0.3" stopColor="white" stopOpacity="0.32" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="summer-rays">
        {Array.from({ length: 12 }, (_, k) => k * 30).map((angle) => (
          <path key={angle} d="M-9 0 L0 -84 L9 0 Z" fill={`url(#${ray})`} transform={`rotate(${angle})`} />
        ))}
      </g>
      <circle r="62" fill={`url(#${glow})`} className="summer-glow" />
      <circle r="27" fill={`url(#${disc})`} />
      <circle r="27" fill="none" stroke="white" strokeOpacity="0.6" strokeWidth="1.5" />
    </svg>
  )
}

const CLOUD =
  "M18 62 C4 62 2 46 16 43 C14 30 30 24 42 31 C46 16 66 10 80 20 C88 6 114 4 124 20 C136 12 156 18 156 34 C170 30 186 38 182 52 C194 54 192 64 180 64 Z"

/** A puffy cloud, 200 × 70, lit from above: its belly in a soft blue shade. */
function CloudShape() {
  const id = useSvgId("cloud")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" stopColor="white" />
          <stop offset="0.75" stopColor="oklch(95% 0.02 230)" />
          <stop offset="1" stopColor="oklch(87% 0.04 234)" />
        </linearGradient>
        <clipPath id={`${id}-c`}>
          <path d={CLOUD} />
        </clipPath>
      </defs>
      <path d={CLOUD} fill={`url(#${id}-b)`} />
      <g clipPath={`url(#${id}-c)`}>
        {/* Each lower lobe shades the one behind it. */}
        <path
          d="M10 58 C24 46 40 50 52 56 C66 44 90 46 102 54 C116 44 140 46 150 54 C162 46 180 48 192 58 V70 H0 Z"
          fill="oklch(86% 0.045 236)"
          opacity="0.55"
        />
        <path
          d="M44 34 C50 22 66 18 76 26"
          stroke="white"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M90 18 C98 10 112 10 120 20"
          stroke="white"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </g>
  )
}

function Cloud({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 200 70" className={className} style={style}>
      <CloudShape />
    </svg>
  )
}

/** Wave crests on the bay: a periodic row of short lit humps, sliding by one period. */
function crestRow(length: number, rise: number, salt: number) {
  const period = length * 5
  const pattern = [1, 0, 1, 1, 0].map((on, k) => ({ on, dy: scatter(k, salt) * rise * 1.4 }))
  let d = ""
  for (let x = 0, i = 0; x < 2600 + period; x += length, i++) {
    const step = pattern[i % 5] as { on: number; dy: number }
    if (!step.on) continue
    const y = rise + 1 + step.dy
    d += `M${r1(x)} ${r1(y)} q${r1(length / 4)} ${-rise} ${r1(length / 2)} 0 `
  }
  return { d, period }
}

const CRESTS = [
  { top: "14%", length: 22, rise: 2, width: 1, opacity: 0.35, duration: 9, reverse: false },
  { top: "36%", length: 32, rise: 3, width: 1.3, opacity: 0.45, duration: 11, reverse: true },
  { top: "58%", length: 46, rise: 4, width: 1.6, opacity: 0.55, duration: 12, reverse: false },
  { top: "80%", length: 64, rise: 5, width: 2, opacity: 0.6, duration: 14, reverse: true },
].map((row, i) => ({ ...row, ...crestRow(row.length, row.rise, 30 + i) }))

/** Sparkles of the sun on the water, under the sun. */
const GLITTER = Array.from({ length: 10 }, (_, i) => {
  const t = i / 9
  return {
    top: 6 + t * 84,
    left: 50 + (scatter(i, 61) - 0.5) * (30 + t * 60),
    width: 8 + t * 18 + scatter(i, 62) * 8,
    delay: scatter(i, 63) * 3,
  }
})

/** The shoreline, a gentle wave in a 1600-wide box. */
const shoreY = (x: number) =>
  52 + 13 * Math.sin((x / 1600) * Math.PI * 2.2 + 0.6) + 5 * Math.sin((x / 1600) * Math.PI * 5.4)
function shorePoints(offset: number, scallop = 0) {
  const points: string[] = []
  for (let x = 0, i = 0; x <= 1600; x += 20, i++) {
    points.push(`${x} ${r1(shoreY(x) + offset + (scallop && i % 2 ? scallop : 0))}`)
  }
  return points
}
const shoreBand = (offset: number) => `M${shorePoints(offset).join(" L")}`
const WET = `${shoreBand(-16)} V400 H0 Z`
/** The foam: a lacy edge on the sea side, smooth on the sand side. */
const FOAM = `M${shorePoints(-22, 2.5).join(" L")} L${shorePoints(-11).reverse().join(" L")} Z`
const DRY = `${shoreBand(4)} V400 H0 Z`

function Bay() {
  return (
    <div className="absolute inset-x-0 top-0 h-[48%]">
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to bottom, ${SEA.deep} 0%, ${SEA.sea} 38%, ${SEA.shallow} 78%, ${SEA.lagoon} 100%)`,
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-3"
        style={{ background: `linear-gradient(to bottom, ${mix(SEA.haze, "transparent", 70)}, transparent)` }}
      />
      {CRESTS.map((row) => (
        <svg
          aria-hidden
          key={row.top}
          className="summer-roll absolute"
          viewBox={`0 0 ${2600 + row.period} 12`}
          width={2600 + row.period}
          height="12"
          style={
            {
              top: row.top,
              left: -row.period,
              animationDuration: `${row.duration}s`,
              animationDirection: row.reverse ? "reverse" : "normal",
              "--period": `${row.period}px`,
            } as CSSProperties
          }
        >
          <path
            d={row.d}
            stroke="white"
            strokeOpacity={row.opacity}
            strokeWidth={row.width}
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      ))}
      <div className="absolute inset-y-0 right-[2%] w-32">
        {GLITTER.map((glint) => (
          <span
            key={glint.top}
            className="summer-glint absolute block h-[2px] rounded-full"
            style={{
              top: `${glint.top}%`,
              left: `${glint.left}%`,
              width: glint.width,
              background: SEA.goldLight,
              boxShadow: `0 0 6px ${SEA.goldLight}`,
              animationDelay: `${glint.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

/** A headland across the bay with a white village, sitting on the horizon (300 × 52). */
function Headland() {
  const id = useSvgId("cape")
  return (
    <svg aria-hidden viewBox="0 0 300 52" className="absolute bottom-full left-0 h-[52px] w-[300px]">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={SEA.cape} />
          <stop offset="1" stopColor={SEA.capeDeep} />
        </linearGradient>
      </defs>
      <path
        d="M0 18 C30 8 60 6 90 16 C120 24 150 22 180 30 C200 34 214 40 224 52 H0 Z"
        fill={mix(SEA.cape, SEA.haze, 55)}
      />
      <path
        d="M0 28 C26 22 52 22 78 28 C104 34 128 36 150 44 C156 47 160 50 162 52 H0 Z"
        fill={`url(#${id})`}
      />
      <path d="M150 44 C156 47 160 50 162 52 H146 C148 50 149 47 150 44 Z" fill={SEA.navy} opacity="0.12" />
      {/* White houses on the slope, their sunny faces and shadowed sides. */}
      {[
        [42, 24.5],
        [47, 25],
        [52, 25.6],
        [58, 26.6],
        [45, 28.4],
        [55, 29.2],
        [64, 29.6],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="3.6" height="2.6" rx="0.4" fill={SEA.cream} opacity="0.85" />
          <rect x={(x as number) + 2.5} y={y} width="1.1" height="2.6" fill={SEA.capeDeep} opacity="0.4" />
        </g>
      ))}
      <rect x="50.4" y="19" width="2" height="6" rx="0.3" fill={SEA.cream} opacity="0.85" />
      <path d="M50.1 19 L51.4 17.2 L52.7 19 Z" fill={SEA.coralLight} opacity="0.7" />
    </svg>
  )
}

/** A small sailing boat, 30 × 30, standing on the waterline at (15, 26). */
function Sailboat() {
  const sail = useSvgId("sail")
  return (
    <svg aria-hidden viewBox="0 0 30 30" className="block size-full">
      <defs>
        <linearGradient id={sail} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor={SEA.steel} />
        </linearGradient>
      </defs>
      <path d="M15 3 L15 23 L5 23 Z" fill={`url(#${sail})`} />
      <path d="M16 6 L16 23 L24 23 Z" fill={SEA.steel} />
      <path d="M4 24 H26 L23 27.5 H7 Z" fill={SEA.teal} />
      <path d="M8 29 H22" stroke="white" strokeOpacity="0.6" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  )
}

/** Where things stand on the beach: side, distance from the edge, height (% of the beach), size. */
const FAR_UMBRELLAS = [
  { left: "30%", bottom: "70%", width: 22, stripe: SEA.sea },
  { left: "47%", bottom: "68%", width: 28, stripe: PN.blue },
  { left: "63%", bottom: "71%", width: 22, stripe: SEA.gold },
]

function Beach() {
  const wet = useSvgId("wet")
  const dry = useSvgId("dry")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[62%]">
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={wet} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={SEA.lagoon} />
            <stop offset="0.12" stopColor={SEA.wet} />
            <stop offset="0.25" stopColor={SEA.sand} />
          </linearGradient>
          <linearGradient id={dry} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={SEA.sandLight} />
            <stop offset="0.35" stopColor={SEA.sand} />
            <stop offset="1" stopColor={SEA.sandDeep} />
          </linearGradient>
        </defs>
        <path d={WET} fill={`url(#${wet})`} />
        <path d={FOAM} fill={SEA.foam} opacity="0.55" />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="summer-lap absolute inset-0 size-full"
      >
        <path d={FOAM} fill={SEA.foam} />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <path d={DRY} fill={`url(#${dry})`} />
        <path
          d={shoreBand(4)}
          stroke="white"
          strokeOpacity="0.7"
          strokeWidth="2"
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
        {/* Soft ripples in the sand: a shadowed groove with a lit edge under it. */}
        <g fill="none" vectorEffect="non-scaling-stroke">
          <path
            d="M120 210 C260 196 420 200 560 214"
            stroke={SEA.sandDeep}
            strokeOpacity="0.5"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M120 213 C260 199 420 203 560 217"
            stroke="white"
            strokeOpacity="0.6"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M900 260 C1060 244 1260 250 1460 266"
            stroke={SEA.sandDeep}
            strokeOpacity="0.5"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M900 263 C1060 247 1260 253 1460 269"
            stroke="white"
            strokeOpacity="0.6"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M520 330 C700 318 860 322 1000 334"
            stroke={SEA.sandDeep}
            strokeOpacity="0.4"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
      {FAR_UMBRELLAS.map((spot) => (
        <svg
          aria-hidden
          key={spot.left}
          viewBox="0 0 120 150"
          className="absolute"
          style={{ left: spot.left, bottom: spot.bottom, width: spot.width, height: spot.width * 1.25 }}
        >
          <Umbrella stripe={spot.stripe} far={55} tilt={0} shadow={false} />
        </svg>
      ))}
      {/* Up close: a towel under PoliNetwork's umbrella on the right, a coral one on the left. */}
      <svg
        aria-hidden
        viewBox="0 0 170 160"
        className="absolute h-auto"
        style={{ right: "-2%", bottom: "4%", width: "clamp(120px, 34vw, 190px)" }}
      >
        <g transform="translate(60 128)">
          <Towel color={SEA.sea} />
        </g>
        <g transform="translate(40 -4)">
          <Umbrella stripe={PN.blue} tilt={6} logo />
        </g>
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 120 150"
        className="absolute h-auto"
        style={{ left: "-22px", bottom: "-6%", width: "clamp(130px, 38vw, 210px)" }}
      >
        <Umbrella stripe={SEA.coral} tilt={-7} />
      </svg>
      <svg
        aria-hidden
        viewBox="-14 -12 28 26"
        className="absolute"
        style={{ left: "40%", bottom: "6%", width: 30, height: 28 }}
      >
        <BeachBall pn />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 30 100"
        className="absolute"
        style={{ left: "27%", bottom: "5%", width: 30, transform: "rotate(-8deg)" }}
      >
        <Surfboard />
      </svg>
    </div>
  )
}

const GULLS = [
  { left: "9%", top: "15%", size: 34, delay: 0 },
  { left: "22%", top: "21%", size: 24, delay: -4 },
]

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: SEA.sand }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(28rem 20rem at 88% 14%, oklch(100% 0 0 / 0.55), transparent 70%), linear-gradient(to bottom, ${SEA.skyHigh} 0%, ${SEA.sky} 32%, ${SEA.haze} 56%)`,
        }}
      >
        <Sun className="absolute -right-6 top-[max(3.5rem,8svh)] size-40" />
        <div className="summer-drift absolute left-[-6%] top-[30svh] w-40 opacity-90">
          <Cloud className="block w-full" />
        </div>
        <div
          className="summer-drift absolute right-[18%] top-[19svh] w-24 opacity-75"
          style={{ animationDelay: "-11s", animationDuration: "34s" }}
        >
          <Cloud className="block w-full" />
        </div>
        {GULLS.map((gull) => (
          <div
            key={gull.left}
            className="summer-hover absolute"
            style={{ left: gull.left, top: gull.top, width: gull.size, animationDelay: `${gull.delay}s` }}
          >
            <svg aria-hidden viewBox="-13 -7 26 12" className="block w-full overflow-visible">
              <Gull />
            </svg>
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 h-[46svh] min-h-64">
          <div className="absolute inset-x-0 top-0">
            <Headland />
            <div className="summer-drift-boat absolute bottom-0 right-[24%] size-6 translate-y-[45%]">
              <Sailboat />
            </div>
          </div>
          <Bay />
          <Beach />
        </div>
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

const ARCH = "M46 198 V100 A84 84 0 0 1 214 100 V198 Z"
const HERO_CRESTS = [
  { y: 142, length: 14, rise: 1.6, opacity: 0.45, duration: 7 },
  { y: 152, length: 20, rise: 2.2, opacity: 0.55, duration: 9 },
  { y: 164, length: 28, rise: 3, opacity: 0.65, duration: 11 },
].map((row, i) => ({ ...row, ...crestRow(row.length, row.rise, 70 + i) }))

function Hero() {
  const sky = useSvgId("hero-sky")
  const sea = useSvgId("hero-sea")
  const glow = useSvgId("hero-glow")
  const disc = useSvgId("hero-sun")
  const sand = useSvgId("hero-sand")
  const plinth = useSvgId("hero-plinth")
  const frame = useSvgId("hero-frame")
  const clip = useSvgId("hero-arch")
  const star = useSvgId("hero-star")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 212" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={SEA.skyHigh} />
            <stop offset="0.6" stopColor={SEA.sky} />
            <stop offset="1" stopColor={SEA.haze} />
          </linearGradient>
          <linearGradient id={sea} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={SEA.deep} />
            <stop offset="0.45" stopColor={SEA.sea} />
            <stop offset="1" stopColor={SEA.shallow} />
          </linearGradient>
          <radialGradient id={glow}>
            <stop offset="0.2" stopColor={SEA.goldLight} />
            <stop offset="0.45" stopColor="white" stopOpacity="0.45" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={disc} cx="0.4" cy="0.36" r="0.7">
            <stop offset="0" stopColor="white" />
            <stop offset="0.35" stopColor={SEA.goldLight} />
            <stop offset="1" stopColor={SEA.gold} />
          </radialGradient>
          <linearGradient id={sand} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={SEA.sandLight} />
            <stop offset="0.5" stopColor={SEA.sand} />
            <stop offset="1" stopColor={SEA.sandDeep} />
          </linearGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={SEA.navy} stopOpacity="0.2" />
            <stop offset="1" stopColor={SEA.navy} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={frame} x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor="white" />
            <stop offset="0.6" stopColor={SEA.cream} />
            <stop offset="1" stopColor={mix(SEA.sand, SEA.sandDeep, 50)} />
          </linearGradient>
          <linearGradient id={star} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={SEA.coralLight} />
            <stop offset="1" stopColor={SEA.coralDeep} />
          </linearGradient>
          <clipPath id={clip}>
            <path d={ARCH} />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="204" rx="120" ry="9" fill={`url(#${plinth})`} />
        {/* An arched window on the bay: sky, sun, the far coast, a sail and the rolling sea. */}
        <g clipPath={`url(#${clip})`}>
          <rect x="40" y="10" width="180" height="190" fill={`url(#${sky})`} />
          <circle cx="100" cy="74" r="58" fill={`url(#${glow})`} className="summer-glow" />
          <circle cx="100" cy="74" r="19" fill={`url(#${disc})`} />
          <g transform="translate(146 38) scale(0.24)" opacity="0.95">
            <CloudShape />
          </g>
          <path
            d="M46 128 C64 118 84 116 104 124 C114 128 124 130 132 134 H46 Z"
            fill={mix(SEA.cape, SEA.haze, 30)}
          />
          <path
            d="M46 131 C60 126 76 126 92 130 C100 132 106 134 110 136 H46 Z"
            fill={SEA.capeDeep}
            opacity="0.7"
          />
          <rect x="40" y="134" width="180" height="70" fill={`url(#${sea})`} />
          <rect x="40" y="134" width="180" height="2" fill="white" opacity="0.35" />
          {HERO_CRESTS.map((row) => (
            <g key={row.y} transform={`translate(${-row.period} ${row.y})`}>
              <path
                d={row.d}
                className="summer-roll"
                style={
                  { animationDuration: `${row.duration}s`, "--period": `${row.period}px` } as CSSProperties
                }
                stroke="white"
                strokeOpacity={row.opacity}
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse
              key={i}
              cx={100 + (scatter(i, 81) - 0.5) * (8 + i * 9)}
              cy={139 + i * 5.5}
              rx={3 + i * 1.6}
              ry="0.8"
              fill="white"
              className="summer-glint"
              style={{ animationDelay: `${scatter(i, 82) * 3}s` }}
            />
          ))}
          <g transform="translate(176 118) scale(0.62)">
            <g className="summer-bob">
              <Sailboat />
            </g>
          </g>
        </g>
        {/* The arch's stucco frame, its inner edge in shade. */}
        <path
          d="M46 198 V100 A84 84 0 0 1 214 100 V198"
          stroke={`url(#${frame})`}
          strokeWidth="8"
          fill="none"
        />
        <path
          d="M50.5 198 V100 A79.5 79.5 0 0 1 209.5 100 V198"
          stroke={SEA.navy}
          strokeOpacity="0.12"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M43 150 V100 A87 87 0 0 1 90 22"
          stroke="white"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          opacity="0.9"
        />
        {/* Foam where the sea meets the sand, running up and back. */}
        <path
          d="M48 167 C70 161 92 163 112 162 C138 161 170 158 212 163"
          stroke={SEA.foam}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          className="summer-lap"
        />
        {/* The beach in front, wider than the window. */}
        <path
          d="M10 184 C20 170 64 163 108 164 C150 165 214 160 244 175 C258 182 256 194 238 199 C214 205 170 206 130 206 C90 206 40 204 20 198 C6 194 4 189 10 184 Z"
          fill={`url(#${sand})`}
        />
        <path
          d="M16 182 C34 170 70 166 108 167"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />
        <g transform="translate(116 168)">
          <Towel color={SEA.sea} />
        </g>
        <g transform="translate(111.6 59.3) scale(0.88)">
          <g className="summer-sway">
            <Umbrella stripe={PN.blue} tilt={-4} logo />
          </g>
        </g>
        <g transform="translate(66 182) scale(1.25)">
          <BeachBall pn />
        </g>
        {/* A starfish and a shell in the sand. */}
        <g transform="translate(98 196) rotate(-12) scale(0.7)">
          <path
            d="M0 -10 L2.6 -3.4 L9.5 -3.1 L4.1 1.3 L5.9 8.1 L0 4.2 L-5.9 8.1 L-4.1 1.3 L-9.5 -3.1 L-2.6 -3.4 Z"
            fill={`url(#${star})`}
            stroke={SEA.coralDeep}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="0" r="1" fill={SEA.coralLight} />
        </g>
        <g transform="translate(198 196)">
          <path d="M-6 2 C-6 -4 6 -4 6 2 Z" fill={SEA.cream} stroke={SEA.sandDeep} strokeWidth="0.8" />
          <path d="M0 2 V-2.6 M-3 2 L-2 -2 M3 2 L2 -2" stroke={SEA.sandDeep} strokeWidth="0.7" />
        </g>
        <g transform="translate(186 32) scale(1.35)">
          <g className="summer-hover">
            <Gull />
          </g>
        </g>
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A straw sun hat with a PoliNetwork-blue ribbon, for the piggy bank and friends. */
function Topper() {
  const straw = useSvgId("straw")
  const crown = useSvgId("straw-crown")
  const ribbon = useSvgId("ribbon")
  return (
    <g>
      <defs>
        <radialGradient id={straw} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor={mix(SEA.straw, "white", 45)} />
          <stop offset="0.6" stopColor={SEA.straw} />
          <stop offset="1" stopColor={SEA.strawDeep} />
        </radialGradient>
        <linearGradient id={crown} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor={mix(SEA.straw, "white", 40)} />
          <stop offset="0.6" stopColor={SEA.straw} />
          <stop offset="1" stopColor={SEA.strawDeep} />
        </linearGradient>
        <linearGradient id={ribbon} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={mix(PN.blue, "white", 55)} />
          <stop offset="0.5" stopColor={PN.blue} />
          <stop offset="1" stopColor={PN.navy} />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="-1" rx="15.5" ry="4.6" fill={`url(#${straw})`} />
      <g stroke={SEA.strawDeep} strokeWidth="0.5" fill="none" opacity="0.45">
        <ellipse cx="0" cy="-1" rx="13.2" ry="3.7" />
        <ellipse cx="0" cy="-1" rx="10.8" ry="2.9" />
      </g>
      <path
        d="M-15.3 -0.4 C-10 3.8 10 3.8 15.3 -0.4"
        stroke={SEA.strawDeep}
        strokeWidth="0.9"
        fill="none"
        opacity="0.6"
      />
      <path
        d="M-8 -2.4 C-8.6 -9.5 -5.2 -13.2 0 -13.2 C5.2 -13.2 8.6 -9.5 8 -2.4 C3 -0.8 -3 -0.8 -8 -2.4 Z"
        fill={`url(#${crown})`}
      />
      <g stroke={SEA.strawDeep} strokeWidth="0.45" fill="none" opacity="0.4">
        <path d="M-7.8 -7 C-3 -5.6 3 -5.6 7.8 -7" />
        <path d="M-6.6 -10 C-2.4 -9 2.4 -9 6.6 -10" />
      </g>
      <path d="M-8.1 -5.2 C-3 -3.6 3 -3.6 8.1 -5.2 L8 -2.6 C3 -1 -3 -1 -8 -2.6 Z" fill={`url(#${ribbon})`} />
      <path d="M5.6 -3.6 C8 -2 9.2 0.6 8.6 3.4 L6.8 2.2 L5.6 3.6 C5.8 1 5.4 -1.4 4.6 -3.2 Z" fill={PN.navy} />
      <path
        d="M-5 -11.4 C-3 -12.6 -1 -12.9 1 -12.8"
        stroke="white"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.5"
        fill="none"
      />
    </g>
  )
}

/** Bubbles rising in small boxes, as from the sea floor. */
const BUBBLES = Array.from({ length: 12 }, (_, i) => ({
  left: scatter(i, 91) * 100,
  size: 5 + scatter(i, 92) * 9,
  duration: 7 + scatter(i, 93) * 6,
  delay: -scatter(i, 94) * 12,
  drift: (scatter(i, 95) - 0.5) * 30,
}))

function Particles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {BUBBLES.map((bubble) => (
        <span
          key={bubble.left}
          className="summer-rise absolute -bottom-4 block rounded-full"
          style={
            {
              left: `${bubble.left}%`,
              width: bubble.size,
              height: bubble.size,
              background: `radial-gradient(circle at 32% 30%, white 0 18%, ${mix(SEA.lagoon, "transparent", 45)} 40%, ${mix(SEA.sea, "transparent", 30)} 100%)`,
              boxShadow: `inset 0 0 0 1px ${mix(SEA.sea, "transparent", 45)}`,
              animationDuration: `${bubble.duration}s`,
              animationDelay: `${bubble.delay}s`,
              "--drift": `${bubble.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`
const sheen = (light: string, deep: string) => `linear-gradient(180deg, ${light}, ${deep})`

export const summerLook: Look = {
  id: "summer",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: SUN_MOTIF,
  colors: {
    light: SEA.shallow,
    main: SEA.sea,
    deep: SEA.teal,
    accent: SEA.gold,
    accentDeep: SEA.goldDeep,
    accentInk: SEA.navy,
    ink: "oklch(38% 0.08 225)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: SEA.teal, text: "white" },
      { fill: SEA.sand, text: SEA.navy },
      // A shade deeper than `coral`, so the small white names read well (4.5:1).
      { fill: "oklch(54% 0.165 32)", text: "white" },
      { fill: SEA.lagoon, text: SEA.navy },
      { fill: PN.blue, text: "white" },
      { fill: SEA.goldLight, text: SEA.navy },
    ],
    mine: { fill: SEA.gold, text: SEA.navy },
    rim: SEA.teal,
    seam: SEA.cream,
    bulbs: [SEA.gold, "white", SEA.coralLight, SEA.lagoon],
  },
  confetti: [SEA.coral, SEA.sea, SEA.gold, SEA.lagoon, "white", PN.blue, SEA.teal],
  bars: {
    mine: stripes(SEA.coral, SEA.coralLight),
    other: stripes(SEA.shallow, SEA.lagoon),
    moving: true,
  },
  words: {
    kind: "free",
    inks: [
      SEA.teal,
      "oklch(54% 0.165 32)",
      "oklch(50% 0.11 205)",
      "oklch(50% 0.12 62)",
      SEA.navy,
      "oklch(56% 0.15 20)",
    ],
    highlight: mix(SEA.gold, "transparent", 55),
  },
  podium: [
    { fill: sheen(SEA.goldLight, SEA.goldDeep), text: SEA.navy },
    { fill: sheen(SEA.lagoon, SEA.shallow), text: SEA.navy },
    { fill: sheen(SEA.coralLight, SEA.coral), text: SEA.navy },
  ],
  Hero,
  Topper,
  Particles,
}
