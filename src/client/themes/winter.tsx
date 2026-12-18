import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./winter.css"

/**
 * Winter, not Christmas: a pale icy sky, snowy hills with frosted spruces, an igloo glowing softly
 * and a snowman in a knitted beanie. Ice blues and a deep navy, with silver as the precious accent.
 * PoliNetwork is in it too: its logo and network falling with the snow, two kids in PoliNetwork
 * beanies having a snowball fight, its flag planted on the igloo, its blue on every beanie and scarf.
 */

const ICE = {
  sky: "oklch(88% 0.045 232)",
  frost: "oklch(94.5% 0.022 232)",
  snow: "oklch(98.5% 0.006 230)",
  shade: "oklch(83% 0.045 238)",
  glacier: "oklch(78% 0.08 228)",
  steel: "oklch(56% 0.105 243)",
  steelDeep: "oklch(41% 0.09 251)",
  navy: "oklch(26% 0.065 257)",
  silver: "oklch(89% 0.022 240)",
  silverDeep: "oklch(63% 0.04 248)",
  aqua: "oklch(76% 0.1 205)",
  spruce: "oklch(52% 0.06 218)",
  spruceDeep: "oklch(32% 0.05 232)",
  wood: "oklch(44% 0.06 55)",
  coal: "oklch(24% 0.02 260)",
  carrot: "oklch(70% 0.17 48)",
  warm: "oklch(93% 0.07 82)",
  ember: "oklch(72% 0.12 58)",
}

/** A six-arm snowflake, one clean outline (so it can take a stroke) with a hexagonal heart. */
const SNOWFLAKE =
  "M9.05 7.49 L9.05 5.84 L6.7 3.87 L6.45 2.72 L7.63 2.77 L9.05 3.96 L9.05 3.17 L8.19 2.45 L8 1.57 L8.9 1.61 L9.05 1.73 L9.05 1.3 L10 0.3 L10.95 1.3 L10.95 1.73 L11.1 1.61 L12 1.57 L11.81 2.45 L10.95 3.17 L10.95 3.96 L12.37 2.77 L13.55 2.72 L13.3 3.87 L10.95 5.84 L10.95 7.49 L11.45 7.49 L11.7 7.92 L13.13 7.1 L13.66 4.08 L14.53 3.28 L15.08 4.33 L14.75 6.16 L15.44 5.76 L15.63 4.66 L16.3 4.05 L16.72 4.85 L16.68 5.04 L17.06 4.83 L18.4 5.15 L18.01 6.47 L17.63 6.69 L17.82 6.76 L18.3 7.52 L17.44 7.79 L16.39 7.41 L15.7 7.8 L17.45 8.44 L18.08 9.44 L16.95 9.79 L14.08 8.74 L12.65 9.57 L12.9 10 L12.65 10.43 L14.08 11.26 L16.95 10.21 L18.08 10.56 L17.45 11.56 L15.7 12.2 L16.39 12.59 L17.44 12.21 L18.3 12.48 L17.82 13.24 L17.63 13.31 L18.01 13.53 L18.4 14.85 L17.06 15.17 L16.68 14.96 L16.72 15.15 L16.3 15.95 L15.63 15.34 L15.44 14.24 L14.75 13.84 L15.08 15.67 L14.53 16.72 L13.66 15.92 L13.13 12.9 L11.7 12.08 L11.45 12.51 L10.95 12.51 L10.95 14.16 L13.3 16.13 L13.55 17.28 L12.37 17.23 L10.95 16.04 L10.95 16.83 L11.81 17.55 L12 18.43 L11.1 18.39 L10.95 18.27 L10.95 18.7 L10 19.7 L9.05 18.7 L9.05 18.27 L8.9 18.39 L8 18.43 L8.19 17.55 L9.05 16.83 L9.05 16.04 L7.63 17.23 L6.45 17.28 L6.7 16.13 L9.05 14.16 L9.05 12.51 L8.55 12.51 L8.3 12.08 L6.87 12.9 L6.34 15.92 L5.47 16.72 L4.92 15.67 L5.25 13.84 L4.56 14.24 L4.37 15.34 L3.7 15.95 L3.28 15.15 L3.32 14.96 L2.94 15.17 L1.6 14.85 L1.99 13.53 L2.37 13.31 L2.18 13.24 L1.7 12.48 L2.56 12.21 L3.61 12.59 L4.3 12.2 L2.55 11.56 L1.92 10.56 L3.05 10.21 L5.92 11.26 L7.35 10.43 L7.1 10 L7.35 9.57 L5.92 8.74 L3.05 9.79 L1.92 9.44 L2.55 8.44 L4.3 7.8 L3.61 7.41 L2.56 7.79 L1.7 7.52 L2.18 6.76 L2.37 6.69 L1.99 6.47 L1.6 5.15 L2.94 4.83 L3.32 5.04 L3.28 4.85 L3.7 4.05 L4.37 4.66 L4.56 5.76 L5.25 6.16 L4.92 4.33 L5.47 3.28 L6.34 4.08 L6.87 7.1 L8.3 7.92 L8.55 7.49 Z M8.92 9.38 L8.92 10.63 L10 11.25 L11.08 10.63 L11.08 9.38 L10 8.75 Z"

/** Deterministic pseudo-random numbers, so the scenery looks scattered but never moves on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const r1 = (value: number) => Math.round(value * 10) / 10

// ---- a frosted spruce --------------------------------------------------------------------------

/** The spruce's tiers, top first: where each starts, ends, and how wide its half is (viewBox 0 0 60 100). */
const TIERS = [
  { top: 1, bottom: 30, half: 11 },
  { top: 14, bottom: 48, half: 17 },
  { top: 28, bottom: 68, half: 23 },
  { top: 44, bottom: 90, half: 29 },
]
type Tier = (typeof TIERS)[number]

/** A layer of branches: a notch half way down each side, and its lower edge in drooping tips. */
function tierPath({ top, bottom, half }: Tier) {
  const h = bottom - top
  const x = (f: number) => r1(30 + half * f)
  const y = (f: number) => r1(top + h * f)
  return [
    `M30 ${top}`,
    `C${x(0.22)} ${y(0.3)} ${x(0.42)} ${y(0.5)} ${x(0.6)} ${y(0.58)}`,
    `L${x(0.46)} ${y(0.62)}`,
    `C${x(0.66)} ${y(0.8)} ${x(0.85)} ${y(0.92)} ${x(1)} ${r1(bottom)}`,
    `Q${x(0.82)} ${r1(bottom - 3.5)} ${x(0.64)} ${r1(bottom - 2)}`,
    `L${x(0.5)} ${r1(bottom + 1.2)}`,
    `Q${x(0.3)} ${r1(bottom - 3)} ${x(0.12)} ${r1(bottom - 1)}`,
    `L30 ${r1(bottom + 1.8)}`,
    `L${x(-0.12)} ${r1(bottom - 1)}`,
    `Q${x(-0.3)} ${r1(bottom - 3)} ${x(-0.5)} ${r1(bottom + 1.2)}`,
    `L${x(-0.64)} ${r1(bottom - 2)}`,
    `Q${x(-0.82)} ${r1(bottom - 3.5)} ${x(-1)} ${r1(bottom)}`,
    `C${x(-0.85)} ${y(0.92)} ${x(-0.66)} ${y(0.8)} ${x(-0.46)} ${y(0.62)}`,
    `L${x(-0.6)} ${y(0.58)}`,
    `C${x(-0.42)} ${y(0.5)} ${x(-0.22)} ${y(0.3)} 30 ${top}`,
    "Z",
  ].join(" ")
}

/**
 * The snow on a layer, clipped to it: everything above a lumpy line just under the layer above
 * (on the top layer, a cap), so only a thin ledge of snow shows between the layers.
 */
function snowPath(tier: Tier, index: number) {
  const above = TIERS[index - 1]
  const line = above ? above.bottom + 2.5 : tier.top + (tier.bottom - tier.top) * 0.38
  let d = `M0 -2 H60 V${r1(line)}`
  for (let x = 60, i = 0; x > 0; x -= 6, i++) {
    const drip = 1.5 + scatter(i, index * 7 + 50) * 3.5
    d += ` Q${x - 3} ${r1(line + drip)} ${x - 6} ${r1(line + scatter(i, index * 7 + 51) * 1.2)}`
  }
  return `${d} Z`
}

const TIER_PATHS = TIERS.map(tierPath)
const SNOW_PATHS = TIERS.map(snowPath)
/** viewBox 0 0 60 100, standing at (30, 100); `far` fades it into the sky. */
function Spruce({ far = 0 }: { far?: number }) {
  const id = useSvgId("spruce")
  const fade = (color: string) => (far ? mix(color, ICE.sky, 100 - far) : color)
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-n`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={fade(ICE.spruce)} />
          <stop offset="0.5" stopColor={fade(mix(ICE.spruce, ICE.spruceDeep, 50))} />
          <stop offset="1" stopColor={fade(ICE.spruceDeep)} />
        </linearGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ICE.navy} stopOpacity={far ? 0.15 : 0.4} />
          <stop offset="0.45" stopColor={ICE.navy} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.2" stopColor="white" />
          <stop offset="0.65" stopColor={fade(ICE.snow)} />
          <stop offset="1" stopColor={fade(ICE.shade)} />
        </linearGradient>
        {TIER_PATHS.map((d, index) => (
          <clipPath key={d} id={`${id}-c${index}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <path d="M27.5 100 L28.4 84 H31.6 L32.5 100 Z" fill={fade(ICE.wood)} />
      {[3, 2, 1, 0].map((index) => (
        <g key={index}>
          <path d={TIER_PATHS[index]} fill={`url(#${id}-n)`} />
          {index > 0 && <path d={TIER_PATHS[index]} fill={`url(#${id}-s)`} />}
          <path d={SNOW_PATHS[index]} fill={`url(#${id}-w)`} clipPath={`url(#${id}-c${index})`} />
        </g>
      ))}
    </g>
  )
}

// ---- an igloo ----------------------------------------------------------------------------------

/** Dome centred on (70, 84) in its own box 0 0 140 96; the tunnel comes out at the front left. */
const DOME = { cx: 70, base: 84, rx: 58, ry: 54 }
const domeHalf = (y: number) => DOME.rx * Math.sqrt(Math.max(0, 1 - ((DOME.base - y) / DOME.ry) ** 2))
/** A row line bows down a little in the middle: the dome is seen from slightly above. */
const BOW = 4.5
const rowY = (y: number, x: number) => {
  const half = domeHalf(y)
  const t = half ? (x - DOME.cx + half) / (2 * half) : 0.5
  return y + 2 * BOW * t * (1 - t)
}

const ROWS = [84, 73.5, 63.5, 54, 45.5, 38.5]
const IGLOO_SEAMS = (() => {
  const lines: string[] = []
  for (const y of ROWS.slice(1)) {
    const half = domeHalf(y)
    lines.push(`M${r1(DOME.cx - half)} ${y} Q${DOME.cx} ${y + 2 * BOW} ${r1(DOME.cx + half)} ${y}`)
  }
  ROWS.forEach((low, index) => {
    const high = ROWS[index + 1]
    if (high === undefined) return
    const step = Math.PI / (5.6 - index * 0.5)
    const offset = index % 2 ? step / 2 : 0
    for (let angle = -Math.PI / 2 + offset + step / 2; angle < Math.PI / 2; angle += step) {
      const x1 = DOME.cx + domeHalf(low) * Math.sin(angle)
      const x2 = DOME.cx + domeHalf(high) * Math.sin(angle)
      lines.push(`M${r1(x1)} ${r1(rowY(low, x1))} L${r1(x2)} ${r1(rowY(high, x2))}`)
    }
  })
  return lines.join(" ")
})()

/** The stones of the tunnel's arch, between the doorway and the outer edge. */
const ARCH_SEAMS = [25, 55, 90, 125, 155]
  .map((deg) => {
    const a = (deg * Math.PI) / 180
    return `M${r1(52 + 13 * Math.cos(a))} ${r1(73 - 13 * Math.sin(a))} L${r1(52 + 22 * Math.cos(a))} ${r1(70 - 22 * Math.sin(a))}`
  })
  .concat(["M30 82 H39 M65 82 H74"])
  .join(" ")

const DOME_PATH = `M${DOME.cx - DOME.rx} ${DOME.base} A${DOME.rx} ${DOME.ry} 0 0 1 ${DOME.cx + DOME.rx} ${DOME.base} Z`
const BARREL = "M30 92 V70 A22 22 0 0 1 36.4 54.4 L43.4 47.4 A22 22 0 0 1 81 63 V85 L74 92 Z"
const RING = "M30 92 V70 A22 22 0 0 1 74 70 V92 Z"
const DOOR = "M39 92 V73 A13 13 0 0 1 65 73 V92 Z"

function Igloo({ glow = true }: { glow?: boolean }) {
  const ice = useSvgId("igloo-ice")
  const base = useSvgId("igloo-base")
  const barrel = useSvgId("igloo-barrel")
  const inside = useSvgId("igloo-inside")
  const spill = useSvgId("igloo-spill")
  const clip = useSvgId("igloo-dome")
  const ringClip = useSvgId("igloo-ring")
  const ring = useSvgId("igloo-face")
  return (
    <g>
      <defs>
        <radialGradient id={ice} cx="0.3" cy="0.18" r="0.95">
          <stop offset="0" stopColor="white" />
          <stop offset="0.45" stopColor={ICE.snow} />
          <stop offset="0.8" stopColor={mix(ICE.frost, ICE.shade, 50)} />
          <stop offset="1" stopColor={ICE.shade} />
        </radialGradient>
        <linearGradient id={base} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.7" stopColor={ICE.steel} stopOpacity="0" />
          <stop offset="1" stopColor={ICE.steel} stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={barrel} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor="white" />
          <stop offset="0.7" stopColor={ICE.frost} />
          <stop offset="1" stopColor={ICE.shade} />
        </linearGradient>
        <linearGradient id={ring} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor={ICE.snow} />
          <stop offset="0.6" stopColor={ICE.frost} />
          <stop offset="1" stopColor={mix(ICE.frost, ICE.shade, 30)} />
        </linearGradient>
        <radialGradient id={inside} cx="0.5" cy="0.95" r="0.9">
          <stop offset="0" stopColor={ICE.warm} />
          <stop offset="0.45" stopColor={mix(ICE.warm, ICE.ember, 40)} />
          <stop offset="1" stopColor={mix(ICE.ember, ICE.navy, 55)} />
        </radialGradient>
        <radialGradient id={spill}>
          <stop offset="0" stopColor={ICE.warm} stopOpacity="0.95" />
          <stop offset="1" stopColor={ICE.warm} stopOpacity="0" />
        </radialGradient>
        <clipPath id={clip}>
          <path d={DOME_PATH} />
        </clipPath>
        <clipPath id={ringClip}>
          <path d={RING} />
        </clipPath>
      </defs>
      {/* Its shadow on the snow, thrown to the right. */}
      <ellipse cx="84" cy="85.5" rx="60" ry="5.5" fill={ICE.shade} opacity="0.55" />
      <path d={DOME_PATH} fill={`url(#${ice})`} />
      <g clipPath={`url(#${clip})`}>
        {/* Blocks: a soft groove and, under it, the lit edge of the block below. */}
        <path
          d={IGLOO_SEAMS}
          stroke={mix(ICE.shade, ICE.steel, 85)}
          strokeWidth="1.3"
          fill="none"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path
          d={IGLOO_SEAMS}
          stroke="white"
          strokeWidth="1"
          fill="none"
          strokeLinecap="round"
          transform="translate(0.6 1.1)"
          opacity="0.9"
        />
        <rect x="0" y="30" width="140" height="56" fill={`url(#${base})`} />
        {/* The shaded side, away from the light. */}
        <ellipse cx="128" cy="76" rx="26" ry="50" fill={ICE.steel} opacity="0.07" />
      </g>
      {/* Rim light on the lit side of the dome, and the vent at its top. */}
      <path
        d="M17 70 C20 52 34 37 52 32"
        stroke="white"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        opacity="0.9"
      />
      <ellipse cx="80" cy="31.5" rx="5" ry="1.8" fill={ICE.shade} />
      <ellipse cx="80" cy="31" rx="3.4" ry="1.1" fill={mix(ICE.shade, ICE.steelDeep, 60)} />
      {/* Snow drifted against the dome. */}
      <path
        d="M8 87 C11 81 18 80 24 83 C28 80 33 81 34 84 L82 84 C88 80 96 81 100 83 C106 79 116 80 120 83 C126 80 133 82 134 87 Z"
        fill="white"
      />
      <path d="M100 83 C106 79 116 80 120 83 C126 80 133 82 134 87 H100 Z" fill={ICE.frost} opacity="0.8" />
      {/* The tunnel: its barrel, then the arch facing us, then the glowing doorway. */}
      <path d={BARREL} fill={`url(#${barrel})`} />
      <path d="M74 92 L81 85 V63 C80 66 77 69 74 70 Z" fill={ICE.shade} opacity="0.55" />
      <path d={RING} fill={`url(#${ring})`} />
      <g clipPath={`url(#${ringClip})`}>
        <path d={ARCH_SEAMS} stroke={ICE.shade} strokeWidth="1.4" fill="none" />
        <path d={ARCH_SEAMS} stroke="white" strokeWidth="0.8" fill="none" transform="translate(0.7 0.8)" />
      </g>
      <path
        d="M31.5 90 V70 A20.5 20.5 0 0 1 48 50"
        stroke="white"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path d={DOOR} fill={`url(#${inside})`} />
      {/* The doorway's depth: its top edge in shadow. */}
      <path
        d="M40.5 80 V73 A11.5 11.5 0 0 1 63.5 73"
        stroke={ICE.navy}
        strokeOpacity="0.28"
        strokeWidth="3"
        fill="none"
      />
      {glow && (
        <g className="winter-glow">
          <ellipse cx="52" cy="80" rx="9" ry="11" fill={`url(#${spill})`} opacity="0.7" />
          <ellipse cx="54" cy="95" rx="24" ry="4.5" fill={`url(#${spill})`} />
        </g>
      )}
      {/* Snow banked against the bottom. */}
      <path
        d="M26 93 C30 89 36 90 39 92 C44 90 60 90 65 92 C68 89 76 88 80 91 C84 88 94 87 98 89 L98 95 H26 Z"
        fill="white"
      />
    </g>
  )
}

// ---- a snowman ---------------------------------------------------------------------------------

/**
 * A knitted beanie in PoliNetwork's blue with a pompom and the logo on the cuff: drawn round (0, 0),
 * the top of the head, 26 wide. `mirrored` when drawn flipped, so the logo still reads the right way.
 */
function Beanie({ mirrored = false }: { mirrored?: boolean }) {
  const wool = useSvgId("wool")
  const cuff = useSvgId("cuff")
  const pom = useSvgId("pompom")
  const ribs = [-10.5, -8, -5.5, -3, -0.5, 2, 4.5, 7, 9.5]
  return (
    <g>
      <defs>
        <radialGradient id={wool} cx="0.32" cy="0.25" r="0.9">
          <stop offset="0" stopColor={mix(PN.blue, "white", 62)} />
          <stop offset="0.55" stopColor={PN.blue} />
          <stop offset="1" stopColor={PN.navy} />
        </radialGradient>
        <linearGradient id={cuff} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={PN.blue} />
          <stop offset="1" stopColor={mix(PN.navy, ICE.navy, 60)} />
        </linearGradient>
        <radialGradient id={pom} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={ICE.snow} />
          <stop offset="1" stopColor={ICE.shade} />
        </radialGradient>
      </defs>
      {/* The crown of the hat, knitted in ribs, with one ice stripe. */}
      <path d="M-11.5 -1 C-12 -11 -6.5 -17.5 0 -17.5 C6.5 -17.5 12 -11 11.5 -1 Z" fill={`url(#${wool})`} />
      <g stroke={ICE.navy} strokeWidth="0.9" fill="none" opacity="0.35" strokeLinecap="round">
        <path d="M-7.5 -2 C-8 -8 -5.5 -13 -2.5 -16" />
        <path d="M-3 -2 C-3.2 -8 -2 -13 -0.8 -17" />
        <path d="M2 -2 C2.2 -8 1.6 -13 0.8 -17" />
        <path d="M6.8 -2 C7.2 -8 5.5 -13 2.8 -16" />
      </g>
      <path
        d="M-11.6 -7.5 C-6 -9.4 6 -9.4 11.6 -7.5 L11.3 -5 C6 -6.8 -6 -6.8 -11.3 -5 Z"
        fill={ICE.frost}
        opacity="0.9"
      />
      <path d="M-8 -12 C-6 -15 -3 -16.5 0 -16.8" stroke="white" strokeWidth="1.3" opacity="0.4" fill="none" />
      {/* The folded cuff, ribbed. */}
      <rect x="-13" y="-4" width="26" height="7.5" rx="3.2" fill={`url(#${cuff})`} />
      <g stroke={ICE.navy} strokeWidth="0.9" opacity="0.4">
        {ribs.map((x) => (
          <path key={x} d={`M${x} -2.6 V2.2`} />
        ))}
      </g>
      <g stroke="white" strokeWidth="0.6" opacity="0.25">
        {ribs.map((x) => (
          <path key={x} d={`M${x + 1.1} -2.6 V2.2`} />
        ))}
      </g>
      <rect x="-12" y="-3.6" width="24" height="1.6" rx="0.8" fill="white" opacity="0.18" />
      {/* The PoliNetwork patch sewn on the cuff. */}
      <g transform={mirrored ? "scale(-1 1)" : undefined}>
        <PnLogo y={-0.4} size={6.6} rim={ICE.navy} />
      </g>
      {/* A fluffy pompom. */}
      <path
        d="M0 -25.6 C1.6 -25.8 2.4 -24.6 3.4 -24.4 C4.8 -24 5.4 -22.6 5.4 -21.4 C6.4 -20.2 6 -18.4 5 -17.6 C4.6 -16.2 3 -15.6 1.8 -15.8 C0.8 -15 -1 -15 -2 -15.8 C-3.4 -15.8 -4.8 -16.8 -5 -18.2 C-6 -19.2 -5.8 -21 -5 -21.8 C-5 -23.4 -3.8 -24.6 -2.4 -24.6 C-1.8 -25.4 -0.8 -25.6 0 -25.6 Z"
        fill={`url(#${pom})`}
        stroke={ICE.shade}
        strokeWidth="0.6"
      />
      <path
        d="M-2.5 -22.5 l1.2 1 M1.5 -23 l0.6 1.4 M-0.5 -19.5 l1.4 0.4 M2.5 -19.6 l0.4 1.2 M-3 -19 l0.8 -1"
        stroke={ICE.shade}
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </g>
  )
}

/** A snowman in its own box 0 0 72 112, standing at (36, 106), waving towards the left. */
function Snowman({ waving = true }: { waving?: boolean }) {
  const ball = useSvgId("snowball")
  const contact = useSvgId("contact")
  const carrot = useSvgId("carrot")
  const scarf = useSvgId("scarf")
  return (
    <g>
      <defs>
        <radialGradient id={ball} cx="0.34" cy="0.28" r="0.78">
          <stop offset="0" stopColor="white" />
          <stop offset="0.5" stopColor={ICE.snow} />
          <stop offset="0.85" stopColor={mix(ICE.frost, ICE.shade, 40)} />
          <stop offset="1" stopColor={ICE.shade} />
        </radialGradient>
        <radialGradient id={contact}>
          <stop offset="0" stopColor={ICE.steel} stopOpacity="0.38" />
          <stop offset="1" stopColor={ICE.steel} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={carrot} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(ICE.carrot, "white", 75)} />
          <stop offset="1" stopColor={mix(ICE.carrot, "black", 80)} />
        </linearGradient>
        <linearGradient id={scarf} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(PN.blue, "white", 72)} />
          <stop offset="1" stopColor={PN.navy} />
        </linearGradient>
      </defs>
      <ellipse cx="42" cy="106" rx="28" ry="4.5" fill={ICE.shade} opacity="0.6" />
      {/* Twig arms: the left one waves. */}
      <g stroke={ICE.wood} strokeWidth="2.3" strokeLinecap="round" fill="none">
        <path d="M54 58 L69 49 M64 52 L66 45.5 M66 50.5 L71.5 50" />
        <g className={waving ? "winter-wave" : undefined}>
          <path d="M5 40 L9 47 L21 57 M9 47 L3.5 47.5 M12.5 50 L11 44" />
        </g>
      </g>
      <circle cx="36" cy="84" r="22" fill={`url(#${ball})`} />
      <ellipse cx="37" cy="66.5" rx="14" ry="4.5" fill={`url(#${contact})`} />
      <circle cx="36" cy="53" r="15.5" fill={`url(#${ball})`} />
      <ellipse cx="37" cy="40.5" rx="10" ry="3.4" fill={`url(#${contact})`} />
      <circle cx="36" cy="29" r="11.5" fill={`url(#${ball})`} />
      {/* Coal buttons. */}
      {[49, 55.5, 62].map((y) => (
        <g key={y}>
          <circle cx="36.5" cy={y} r="1.7" fill={ICE.coal} />
          <circle cx="36" cy={y - 0.6} r="0.5" fill="white" opacity="0.7" />
        </g>
      ))}
      {/* Face: coal eyes and smile, a carrot pointing at the igloo, cold cheeks. */}
      <ellipse cx="31.5" cy="34" rx="2.6" ry="1.6" fill="oklch(78% 0.07 10)" opacity="0.35" />
      <ellipse cx="42" cy="34" rx="2.6" ry="1.6" fill="oklch(78% 0.07 10)" opacity="0.35" />
      <circle cx="32.5" cy="26.5" r="1.6" fill={ICE.coal} />
      <circle cx="40" cy="26.5" r="1.6" fill={ICE.coal} />
      <circle cx="32" cy="26" r="0.5" fill="white" />
      <circle cx="39.5" cy="26" r="0.5" fill="white" />
      {[
        [31.8, 34.6],
        [34.2, 35.8],
        [36.8, 36],
        [39.3, 35.2],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="0.85" fill={ICE.coal} />
      ))}
      <path d="M37 29 L22.5 31.8 L37 32.6 C38 31.8 38 29.8 37 29 Z" fill={`url(#${carrot})`} />
      <path d="M31 30.4 l0.6 1.4 M27 31.1 l0.4 1" stroke={mix(ICE.carrot, "black", 65)} strokeWidth="0.6" />
      {/* A knitted scarf, its tail hanging down the front. */}
      <path d="M23.5 39 Q36 45 48.5 39 L49 44.5 Q36 51 23 44.5 Z" fill={`url(#${scarf})`} />
      <path
        d="M23.4 41.2 Q36 47.2 48.7 41.2"
        stroke={ICE.frost}
        strokeWidth="1.1"
        fill="none"
        opacity="0.8"
      />
      <path d="M40 45 L45 63 L38.5 64.5 L35.6 46.6 Z" fill={`url(#${scarf})`} />
      <path d="M37 52.5 L42.6 51.2 M38 57 L43.7 55.6" stroke={ICE.frost} strokeWidth="1.1" opacity="0.8" />
      <path
        d="M39 64.4 l-0.5 2.6 M41 64 l0 2.6 M43 63.5 l0.5 2.5 M44.8 63 l0.8 2.3"
        stroke={PN.navy}
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <g transform="translate(36 22.5) scale(0.9) rotate(-8)">
        <Beanie />
      </g>
    </g>
  )
}

// ---- a snowball fight ----------------------------------------------------------------------------

/**
 * A child in a puffy coat, seen from the waist up behind a snow fort, facing right: drawn round the
 * waist (0, 0). The throwing arm is its own piece, so it can wind up and throw.
 */
function Kid({ coat, mirrored = false }: { coat: string; mirrored?: boolean }) {
  const puffer = useSvgId("puffer")
  const skin = "oklch(86% 0.045 55)"
  return (
    <g>
      <defs>
        <linearGradient id={puffer} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor={mix(coat, "white", 70)} />
          <stop offset="0.5" stopColor={coat} />
          <stop offset="1" stopColor={mix(coat, "black", 75)} />
        </linearGradient>
      </defs>
      {/* The other arm, behind, resting on the wall. */}
      <path
        d="M-7 -14 C-11 -9 -10 -3 -5 0"
        stroke={mix(coat, "black", 70)}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {/* The coat, quilted, with its collar. */}
      <path d="M-9.5 4 C-10.5 -6 -9 -15 -4.5 -18 H4.5 C9 -15 10.5 -6 9.5 4 Z" fill={`url(#${puffer})`} />
      <path
        d="M-9.6 -6 C-3 -4 3 -4 9.6 -6 M-9.4 -11.5 C-3 -9.5 3 -9.5 9.4 -11.5"
        stroke={mix(coat, "black", 70)}
        strokeWidth="0.8"
        fill="none"
        opacity="0.6"
      />
      <path d="M0 -18 V4" stroke={mix(coat, "black", 70)} strokeWidth="0.7" opacity="0.5" />
      <path d="M-5.5 -18.5 Q0 -15.5 5.5 -18.5 L5 -16 Q0 -13.4 -5 -16 Z" fill="white" />
      {/* The head: rosy cheeks, two dark eyes looking ahead, a smile. */}
      <circle cx="0" cy="-25" r="7.2" fill={skin} />
      <ellipse cx="4.2" cy="-22.6" rx="1.8" ry="1.1" fill="oklch(72% 0.12 20)" opacity="0.5" />
      <circle cx="1.6" cy="-25.6" r="0.9" fill={ICE.coal} />
      <circle cx="5" cy="-25.4" r="0.9" fill={ICE.coal} />
      <path
        d="M2 -22 Q3.8 -20.6 5.4 -22"
        stroke={ICE.coal}
        strokeWidth="0.7"
        fill="none"
        strokeLinecap="round"
      />
      <g transform="translate(0 -28.6) scale(0.62)">
        <Beanie mirrored={mirrored} />
      </g>
      {/* The throwing arm, from the shoulder, a mitten at its end. */}
      <g transform="translate(5 -14)">
        <g className="winter-throw">
          <path d="M0 0 L0 10" stroke={`url(#${puffer})`} strokeWidth="5" strokeLinecap="round" />
          <circle cx="0" cy="11.5" r="2.8" fill="white" stroke={ICE.shade} strokeWidth="0.6" />
        </g>
      </g>
    </g>
  )
}

/** A low wall of snow blocks round (0, 0), its foot on the ground, 66 wide and 22 high. */
function Fort() {
  const block = useSvgId("fort")
  return (
    <g>
      <defs>
        <linearGradient id={block} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="0.7" stopColor={ICE.snow} />
          <stop offset="1" stopColor={ICE.frost} />
        </linearGradient>
      </defs>
      <ellipse cx="2" cy="1" rx="38" ry="3.5" fill={ICE.shade} opacity="0.6" />
      <path
        d="M-33 1 C-34 -6 -33 -12 -31 -13 H-21 V-20 C-21 -22 -19 -22.5 -17 -22.5 H-7 C-5 -22.5 -4 -21 -4 -19.5 V-13 H4 V-20 C4 -22 6 -22.5 8 -22.5 H18 C20 -22.5 21 -21 21 -19.5 V-13 H31 C33 -12 34 -6 33 1 Z"
        fill={`url(#${block})`}
      />
      <path
        d="M-33 -6 H33 M-22 -13 V-6 M-4 -13 V-6 M14 -13 V-6 M-12 -6 V1 M6 -6 V1 M22 -6 V1 M-12.5 -22 V-13 M12.5 -22 V-13"
        stroke={ICE.shade}
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M-30 -12.4 H-21.5 M-20.4 -22 H-4.6 M4.6 -22 H20.4 M21.5 -12.4 H30"
        stroke="white"
        strokeWidth="1.2"
      />
    </g>
  )
}

/** A flag on a pole, the pole's foot at (0, 0): PoliNetwork's blue with its network, flapping. */
function PnFlag({ height = 40 }: { height?: number }) {
  return (
    <g>
      <path d={`M0 0 V${-height}`} stroke={ICE.wood} strokeWidth="1.6" strokeLinecap="round" />
      <circle cy={-height - 1} r="1.4" fill={ICE.silver} stroke={ICE.silverDeep} strokeWidth="0.4" />
      <g transform={`translate(0.6 ${-height})`}>
        <g className="winter-flag">
          <path d="M0 0 C6 -1.6 12 1.6 20 0 V14 C12 15.6 6 12.4 0 14 Z" fill={PN.blue} />
          <path d="M0 0 C6 -1.6 12 1.6 20 0 V2 C12 3.6 6 0.4 0 2 Z" fill="white" opacity="0.18" />
          <g transform="translate(10.2 7) scale(0.62)">
            <PnNetwork dotted={false} />
          </g>
        </g>
      </g>
    </g>
  )
}

/** Where the children stand, where the snowball leaves the hand, the top of its arc, where it lands. */
const FIGHT = { width: 320, kid: { x: 50, y: 70 }, from: [62, 46], apex: 26, to: [252, 60] } as const

/**
 * viewBox 0 0 320 92: two children behind their snow forts, PoliNetwork beanies on, throwing snowballs
 * at each other in turn. The right half is the left one mirrored and half a loop later.
 */
function SnowballFight() {
  const ball = useSvgId("snowball-fight")
  const half = { animationDelay: "-3s" }
  const mirror = `translate(${FIGHT.width} 0) scale(-1 1)`
  const [fx, fy] = FIGHT.from
  const [tx, ty] = FIGHT.to
  const flight = (key: string, style?: CSSProperties) => (
    <g key={key} transform={`translate(${fx} ${fy})`}>
      <g className="winter-ball-x" style={{ ...style, "--dx": `${tx - fx}px` } as CSSProperties}>
        <g
          className="winter-ball-y"
          style={{ ...style, "--apex": `${-FIGHT.apex}px`, "--dy": `${ty - fy}px` } as CSSProperties}
        >
          <circle r="3.8" fill={`url(#${ball})`} stroke={ICE.glacier} strokeWidth="0.7" />
        </g>
      </g>
    </g>
  )
  const puff = (key: string, style?: CSSProperties) => (
    <g key={key} transform={`translate(${tx} ${ty})`}>
      <g className="winter-puff" style={style}>
        {[
          [-4, -2, 3.4],
          [2, -4, 3],
          [5, 1, 2.6],
          [-1, 2, 2.8],
          [-7, 2, 2],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="white" stroke={ICE.shade} strokeWidth="0.5" />
        ))}
      </g>
    </g>
  )
  const kid = (coat: string, mirrored: boolean) => (
    <g transform={`translate(${FIGHT.kid.x} ${FIGHT.kid.y})`}>
      {/* Each one ducks while the other throws, half a loop apart. */}
      <g className="winter-duck" style={mirrored ? undefined : half}>
        <g style={mirrored ? ({ "--throw-delay": half.animationDelay } as CSSProperties) : undefined}>
          <Kid coat={coat} mirrored={mirrored} />
        </g>
      </g>
    </g>
  )
  return (
    <svg aria-hidden viewBox={`0 0 ${FIGHT.width} 92`} overflow="visible" className="block w-full">
      <defs>
        <radialGradient id={ball} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={ICE.snow} />
          <stop offset="1" stopColor={ICE.shade} />
        </radialGradient>
        <clipPath id={`${ball}-ground`}>
          <rect x="-20" y="-60" width={FIGHT.width + 40} height="146" />
        </clipPath>
      </defs>
      {/* The children (never below the snow when they duck), then their forts in front of them,
          then the snowballs and where they burst. */}
      <g clipPath={`url(#${ball}-ground)`}>
        {kid(PN.blue, false)}
        <g transform={mirror}>{kid("oklch(64% 0.16 32)", true)}</g>
      </g>
      <g transform="translate(297 87)">
        <PnFlag height={46} />
      </g>
      <g transform="translate(52 88)">
        <Fort />
      </g>
      <g transform="translate(268 88) scale(-1 1)">
        <Fort />
      </g>
      {/* A little stock of snowballs by each fort. */}
      {[
        [92, 86, 3.6],
        [99, 86.5, 3.2],
        [95.5, 81, 3],
        [224, 86, 3.4],
        [230.5, 86.5, 3],
      ].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill={`url(#${ball})`} />
      ))}
      {flight("ball")}
      <g transform={mirror}>{flight("ball-back", half)}</g>
      {puff("puff")}
      <g transform={mirror}>{puff("puff-back", half)}</g>
    </svg>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

type FlakeKind = "crystal" | "tuft" | "network" | "logo"

/**
 * A soft flake: a crystal, a round tuft of snow, or one of PoliNetwork's: its network as a six-pointed
 * frost crystal (six nodes, like a snowflake's six arms), or the whole logo, like a little badge.
 */
function SceneFlake({ size, kind }: { size: number; kind: FlakeKind }) {
  if (kind === "logo")
    return (
      <svg viewBox="-10.5 -10.5 21 21" width={size} height={size} aria-hidden>
        <circle r="10.4" fill="white" opacity="0.55" />
        <PnLogo />
      </svg>
    )
  if (kind === "network")
    return (
      <svg viewBox="-10 -10 20 20" width={size} height={size} aria-hidden overflow="visible">
        {/* A halo of frost, then the network in ice blue with white hearts in its nodes. */}
        <circle r="8.6" fill="white" opacity="0.45" />
        <PnNetwork color="currentColor" nodeScale={1.25} />
        {/* Only the nodes this time: the links are drawn but see-through. */}
        <PnNetwork color="white" nodeScale={0.55} dotted={false} strokeOpacity="0" />
      </svg>
    )
  return kind === "crystal" ? (
    <svg viewBox="-10 -10 20 20" width={size} height={size} aria-hidden>
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none">
        {[0, 60, 120].map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d="M0 -8.5 V8.5" />
            <path d="M-2.6 -6.4 L0 -4 L2.6 -6.4 M-2.6 6.4 L0 4 L2.6 6.4" />
          </g>
        ))}
      </g>
    </svg>
  ) : (
    <span
      className="block rounded-full"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 35%, white 0 30%, ${mix(ICE.glacier, "white", 55)} 75%, ${mix(ICE.glacier, "transparent", 40)})`,
      }}
    />
  )
}

/**
 * Every `network`-th flake is PoliNetwork's network (counting from 4), every `logo`-th its logo
 * (counting from 2).
 */
function flakes(count: number, salt: number, fall: string, pn: { network: number; logo: number }) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    const kind: FlakeKind =
      i % pn.logo === 2
        ? "logo"
        : i % pn.network === 4
          ? "network"
          : scatter(i, salt + 1) > 0.4
            ? "crystal"
            : "tuft"
    const ours = kind === "logo" || kind === "network"
    return {
      left: scatter(i, salt) * 100,
      kind,
      size: ours
        ? ([15, 18, 22][layer] as number)
        : kind === "crystal"
          ? ([8, 11, 15][layer] as number)
          : ([4, 5.5, 7][layer] as number),
      opacity: ours ? ([0.75, 0.85, 0.95][layer] as number) : ([0.5, 0.7, 0.9][layer] as number),
      duration: ([26, 19, 14][layer] as number) + scatter(i, salt + 2) * 6,
      delay: -scatter(i, salt + 3) * 30,
      drift: (scatter(i, salt + 4) - 0.5) * 80,
      // PoliNetwork's flakes only sway, so the logo is never seen upside down.
      spin: ours ? (scatter(i, salt + 5) - 0.5) * 50 : (scatter(i, salt + 5) - 0.5) * 360,
      fall,
    }
  })
}

const SCENE_FLAKES = flakes(20, 11, "calc(100svh + 2rem)", { network: 6, logo: 7 })
const BOX_FLAKES = flakes(12, 23, "17rem", { network: 5, logo: 8 })

function Snowfall({ items }: { items: ReturnType<typeof flakes> }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ color: ICE.glacier }}
    >
      {items.map((flake, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          className="winter-fall absolute -top-5 block"
          style={
            {
              left: `${flake.left}%`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              "--drift": `${flake.drift}px`,
              "--spin": `${flake.spin}deg`,
              "--fall": flake.fall,
            } as CSSProperties
          }
        >
          <SceneFlake size={flake.size} kind={flake.kind} />
        </span>
      ))}
    </div>
  )
}

/** Distant icy peaks, 1800 × 170, snow on their lit faces. */
const PEAKS = (() => {
  const points: { x: number; y: number }[] = []
  for (let i = 0, x = -20; x < 1840; i++) {
    points.push({ x, y: 120 + scatter(i, 41) * 30 })
    x += 55 + scatter(i, 42) * 50
    points.push({ x, y: 22 + scatter(i, 43) * 70 })
    x += 55 + scatter(i, 44) * 55
  }
  const ridge = `M-20 170 ${points.map((p) => `L${r1(p.x)} ${r1(p.y)}`).join(" ")} L1840 170 Z`
  const shades: string[] = []
  const caps: string[] = []
  for (let i = 1; i < points.length - 1; i += 2) {
    const peak = points[i] as { x: number; y: number }
    const left = points[i - 1] as { x: number; y: number }
    const right = points[i + 1] as { x: number; y: number }
    shades.push(
      `M${r1(peak.x)} ${r1(peak.y)} L${r1(right.x)} ${r1(right.y)} L${r1(right.x)} 170 L${r1(peak.x + 6)} 170 Z`,
    )
    const at = (from: typeof peak, t: number) =>
      `${r1(peak.x + (from.x - peak.x) * t)} ${r1(peak.y + (from.y - peak.y) * t)}`
    caps.push(
      `M${r1(peak.x)} ${r1(peak.y)} L${at(right, 0.42)} L${r1(peak.x + 4)} ${r1(peak.y + (right.y - peak.y) * 0.3)} L${r1(peak.x + 1)} ${r1(peak.y + (right.y - peak.y) * 0.5)} L${r1(peak.x - 4)} ${r1(peak.y + (left.y - peak.y) * 0.34)} L${at(left, 0.5)} Z`,
    )
  }
  return { ridge, shade: shades.join(" "), caps: caps.join(" ") }
})()

function Mountains() {
  const face = useSvgId("peaks")
  return (
    <svg
      aria-hidden
      viewBox="0 0 1800 170"
      className="absolute bottom-0 left-1/2 h-[170px] w-[1800px] -translate-x-1/2"
    >
      <defs>
        <linearGradient id={face} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(87% 0.04 243)" />
          <stop offset="1" stopColor="oklch(91% 0.03 238)" />
        </linearGradient>
      </defs>
      <path d={PEAKS.ridge} fill={`url(#${face})`} />
      <path d={PEAKS.shade} fill={ICE.steelDeep} opacity="0.07" />
      <path d={PEAKS.caps} fill="white" opacity="0.85" />
    </svg>
  )
}

/** Where the spruces stand: side, distance from the edge (px), height up the hills (%), size, fade. */
const SPRUCES = [
  { side: "left", at: -18, bottom: 56, width: 54, far: 45 },
  { side: "left", at: 22, bottom: 60, width: 38, far: 45 },
  { side: "right", at: 70, bottom: 63, width: 34, far: 45 },
  { side: "right", at: 30, bottom: 58, width: 48, far: 45 },
  { side: "left", at: -26, bottom: 18, width: 104, far: 0 },
  { side: "left", at: 52, bottom: 26, width: 62, far: 0 },
  { side: "right", at: -20, bottom: 22, width: 92, far: 0 },
] as const

const GLINTS = [
  { left: "14%", bottom: "9%", size: 11, delay: 0 },
  { left: "58%", bottom: "16%", size: 9, delay: 1300 },
  { left: "83%", bottom: "6%", size: 12, delay: 2200 },
  { left: "36%", bottom: "30%", size: 8, delay: 700 },
]

function Hills() {
  const back = useSvgId("hill-back")
  const middle = useSvgId("hill-middle")
  const front = useSvgId("hill-front")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[44svh] min-h-52">
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={back} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(95% 0.02 232)" />
            <stop offset="0.35" stopColor="oklch(90% 0.035 234)" />
          </linearGradient>
          <linearGradient id={middle} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" />
            <stop offset="0.4" stopColor="oklch(94% 0.025 232)" />
          </linearGradient>
        </defs>
        <path d="M0 110 C220 50 450 60 720 110 S1300 40 1600 90 V400 H0 Z" fill={`url(#${back})`} />
        <path
          d="M0 215 C300 150 600 168 880 210 S1400 146 1600 186 V400 H0 Z"
          fill={ICE.steel}
          opacity="0.05"
          transform="translate(0 -6)"
        />
        <path d="M0 215 C300 150 600 168 880 210 S1400 146 1600 186 V400 H0 Z" fill={`url(#${middle})`} />
      </svg>
      {SPRUCES.filter((tree) => tree.far).map((tree) => (
        <SpruceAt key={`${tree.side}${tree.at}`} {...tree} />
      ))}
      {/* A small igloo on the far hill. */}
      <svg
        aria-hidden
        viewBox="0 0 140 96"
        className="absolute h-[52px] w-[76px]"
        style={{ right: "18%", bottom: "54%" }}
        overflow="visible"
      >
        <Igloo glow={false} />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" />
            <stop offset="0.5" stopColor={ICE.snow} />
            <stop offset="1" stopColor="oklch(96% 0.015 232)" />
          </linearGradient>
        </defs>
        <path
          d="M0 300 C300 236 640 252 940 288 S1420 238 1600 262 V400 H0 Z"
          fill={ICE.steel}
          opacity="0.06"
          transform="translate(0 -7)"
        />
        <path d="M0 300 C300 236 640 252 940 288 S1420 238 1600 262 V400 H0 Z" fill={`url(#${front})`} />
      </svg>
      {SPRUCES.filter((tree) => !tree.far).map((tree) => (
        <SpruceAt key={`${tree.side}${tree.at}`} {...tree} />
      ))}
      {/* In front, below the card on a phone: the snowball fight. */}
      <div className="absolute bottom-0 left-1/2 w-[min(100%,400px)] -translate-x-1/2">
        <SnowballFight />
      </div>
      {GLINTS.map((glint) => (
        <svg
          aria-hidden
          key={glint.left}
          viewBox="0 0 20 20"
          className="absolute"
          style={{ left: glint.left, bottom: glint.bottom, width: glint.size }}
        >
          <path
            d={SPARKLE_PATH}
            fill={ICE.glacier}
            className="winter-twinkle"
            style={{ animationDelay: `${glint.delay}ms` }}
          />
        </svg>
      ))}
    </div>
  )
}

function SpruceAt({
  side,
  at,
  bottom,
  width,
  far,
}: {
  side: "left" | "right"
  at: number
  bottom: number
  width: number
  far: number
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 60 100"
      className="absolute"
      style={{ [side]: at, bottom: `${bottom}%`, width, height: (width * 100) / 60 }}
    >
      <Spruce far={far} />
    </svg>
  )
}

function Scene() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-white">
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(38rem 22rem at 18% 30%, oklch(100% 0 0 / 0.75), transparent 70%), linear-gradient(to bottom, ${ICE.sky} 0%, oklch(93% 0.03 230) 40%, ${ICE.snow} 75%)`,
        }}
      >
        <div className="absolute inset-x-0 bottom-[max(26svh,7rem)]">
          <Mountains />
        </div>
        <Hills />
        <Snowfall items={SCENE_FLAKES} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

const HERO_FLAKES = [
  { x: 70, y: -8, r: 2.2, drift: 14, duration: 9, delay: -1 },
  { x: 118, y: -30, r: 1.6, drift: -10, duration: 11, delay: -6 },
  { x: 160, y: -12, r: 2.6, drift: 12, duration: 8, delay: -3.5 },
  { x: 196, y: -40, r: 1.8, drift: -14, duration: 10, delay: -8 },
  { x: 92, y: -50, r: 1.4, drift: 8, duration: 12, delay: -4 },
  { x: 142, y: -24, r: 2, drift: -8, duration: 9.5, delay: -0.5 },
]

const HERO_SPARKLES = [
  { x: 64, y: 70, size: 9, delay: 0 },
  { x: 182, y: 40, size: 11, delay: 1100 },
  { x: 214, y: 96, size: 7, delay: 2100 },
]

function Hero() {
  const sky = useSvgId("hero-sky")
  const sun = useSvgId("hero-sun")
  const ground = useSvgId("hero-ground")
  const plinth = useSvgId("hero-plinth")
  const disk = useSvgId("hero-disk")
  const ball = useSvgId("hero-ball")
  const puff = useSvgId("hero-puff")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 206" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(80% 0.075 236)" />
            <stop offset="0.6" stopColor="oklch(90% 0.045 230)" />
            <stop offset="1" stopColor="oklch(96% 0.02 228)" />
          </linearGradient>
          <radialGradient id={sun}>
            <stop offset="0" stopColor="white" />
            <stop offset="0.25" stopColor="white" stopOpacity="0.9" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" />
            <stop offset="0.55" stopColor={ICE.snow} />
            <stop offset="1" stopColor={ICE.frost} />
          </linearGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={ICE.navy} stopOpacity="0.22" />
            <stop offset="1" stopColor={ICE.navy} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={ball} cx="0.35" cy="0.3" r="0.75">
            <stop offset="0" stopColor="white" />
            <stop offset="0.6" stopColor={ICE.snow} />
            <stop offset="1" stopColor={ICE.shade} />
          </radialGradient>
          <radialGradient id={puff}>
            <stop offset="0" stopColor="white" />
            <stop offset="0.5" stopColor="white" stopOpacity="0.8" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <clipPath id={disk}>
            <circle cx="130" cy="100" r="94" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="198" rx="118" ry="9" fill={`url(#${plinth})`} />
        {/* A round window on a winter day: sky, low sun, far peaks, drifts and spruces. */}
        <g clipPath={`url(#${disk})`}>
          <rect x="30" y="0" width="200" height="200" fill={`url(#${sky})`} />
          <circle cx="78" cy="58" r="34" fill={`url(#${sun})`} />
          <path
            d="M30 132 L58 104 L70 112 L92 86 L110 104 L120 98 L146 120 L172 92 L190 106 L204 96 L232 124 V160 H30 Z"
            fill="oklch(86% 0.045 242)"
          />
          <path
            d="M92 86 L99 94 L96 95 L101 100 L88 92 Z M172 92 L180 101 L176 101 L183 106 L168 98 Z M58 104 L63 109 L54 108 Z"
            fill="white"
            opacity="0.85"
          />
          <path
            d="M30 146 C62 128 104 136 138 132 C170 128 204 134 232 144 V200 H30 Z"
            fill="oklch(94% 0.024 232)"
          />
          <g transform="translate(40 92) scale(0.5)">
            <Spruce far={40} />
          </g>
          <g transform="translate(58 104) scale(0.36)">
            <Spruce far={50} />
          </g>
          <g transform="translate(150 106) scale(0.34)">
            <Spruce far={50} />
          </g>
          <g transform="translate(206 86) scale(0.56)">
            <Spruce far={30} />
          </g>
          {HERO_FLAKES.map((flake) => (
            <circle
              key={flake.x}
              cx={flake.x}
              cy={flake.y}
              r={flake.r}
              fill="white"
              className="winter-flake"
              style={
                {
                  animationDuration: `${flake.duration}s`,
                  animationDelay: `${flake.delay}s`,
                  "--drift": `${flake.drift}px`,
                } as CSSProperties
              }
            />
          ))}
        </g>
        <circle cx="130" cy="100" r="94" fill="none" stroke="white" strokeWidth="3" opacity="0.9" />
        {/* The snowy ground, wider than the window, like the base of a snow globe. */}
        <path
          d="M14 172 C26 156 62 148 98 150 C116 151 126 146 142 146 C180 146 224 152 246 172 C248 188 212 199 130 199 C48 199 12 188 14 172 Z"
          fill={`url(#${ground})`}
        />
        <path
          d="M20 170 C34 158 66 152 98 153"
          stroke="white"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        {/* Steam from the igloo's vent. */}
        {[0, 1600, 3200].map((delay, i) => (
          <ellipse
            key={delay}
            cx={105 + i * 1.5}
            cy={94}
            rx={5.5 - i * 0.5}
            ry={4.5 - i * 0.4}
            fill={`url(#${puff})`}
            className="winter-steam"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
        <g transform="translate(26 70)">
          <Igloo />
        </g>
        {/* PoliNetwork's flag, planted on top of the igloo. */}
        <g transform="translate(77 104)">
          <PnFlag height={36} />
        </g>
        <g transform="translate(162 60) scale(0.92)">
          <g className="winter-sway">
            <Snowman />
          </g>
        </g>
        {/* A little pile of snowballs. */}
        <ellipse cx="38" cy="176" rx="17" ry="3" fill={ICE.shade} opacity="0.6" />
        <circle cx="30" cy="171" r="6" fill={`url(#${ball})`} />
        <circle cx="43" cy="171.5" r="5.5" fill={`url(#${ball})`} />
        <circle cx="36.5" cy="163" r="5.2" fill={`url(#${ball})`} />
        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill="white"
              className="winter-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** The beanie, for the piggy bank and friends. */
function Topper() {
  return <Beanie />
}

function Particles() {
  return <Snowfall items={BOX_FLAKES} />
}

const frosted = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`

export const winterLook: Look = {
  id: "winter",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: SNOWFLAKE,
  colors: {
    light: ICE.glacier,
    main: ICE.steel,
    deep: ICE.steelDeep,
    accent: ICE.silver,
    accentDeep: ICE.silverDeep,
    accentInk: ICE.navy,
    ink: "oklch(36% 0.085 252)",
  },
  snowy: true,
  wheel: {
    segments: [
      { fill: PN.blue, text: "white" },
      { fill: "oklch(94% 0.025 230)", text: ICE.navy },
      { fill: ICE.steel, text: "white" },
      { fill: ICE.glacier, text: ICE.navy },
    ],
    mine: { fill: ICE.aqua, text: ICE.navy },
    rim: ICE.navy,
    seam: "white",
    bulbs: ["white", ICE.glacier, PN.blue, ICE.aqua],
  },
  confetti: [PN.blue, ICE.glacier, PN.white, ICE.silver, PN.navy, ICE.aqua, ICE.steel],
  bars: {
    mine: frosted(ICE.steel, "oklch(63% 0.095 240)"),
    other: frosted("oklch(84% 0.06 228)", "oklch(90% 0.04 228)"),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: `linear-gradient(165deg, oklch(64% 0.1 240), ${ICE.steelDeep})`, text: "white" },
    weak: { fill: "linear-gradient(165deg, oklch(97% 0.015 228), oklch(86% 0.05 228))", text: ICE.navy },
    mine: { fill: `linear-gradient(165deg, oklch(90% 0.06 205), ${ICE.aqua})`, text: ICE.navy },
    cap: null,
  },
  podium: [
    { fill: `linear-gradient(180deg, oklch(64% 0.1 240), ${ICE.steelDeep})`, text: "white" },
    { fill: `linear-gradient(180deg, oklch(88% 0.05 228), ${ICE.glacier})`, text: ICE.navy },
    { fill: `linear-gradient(180deg, oklch(96% 0.008 245), ${ICE.silver})`, text: ICE.navy },
  ],
  Hero,
  Topper,
  Particles,
}
