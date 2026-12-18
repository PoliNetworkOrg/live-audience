import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./st-patrick.css"

/**
 * St Patrick's Day, 17 March: a fresh spring morning over green Irish hills criss-crossed by dry
 * stone walls, a round tower, a whitewashed cottage with a thatched roof, a few sheep and a big
 * rainbow. Emerald green with gold. PoliNetwork's touches: at the end of the rainbow the pot of gold
 * is crowned by a gold coin struck with the logo, which now and then hops and spins; a lucky
 * four-leaf clover in the grass has the network drawn across its leaves; the cottage door is
 * PoliNetwork blue.
 */

const P = {
  skyTop: "oklch(80% 0.07 232)",
  sky: "oklch(88% 0.045 215)",
  skyLow: "oklch(95% 0.035 140)",
  cloud: "oklch(99% 0.005 220)",
  cloudShade: "oklch(88% 0.02 230)",
  emeraldLight: "oklch(70% 0.16 148)",
  emerald: "oklch(54% 0.15 152)",
  emeraldDeep: "oklch(38% 0.1 158)",
  forest: "oklch(28% 0.07 162)",
  shamrock: "oklch(76% 0.18 140)",
  clover: "oklch(88% 0.13 128)",
  hillFar: "oklch(78% 0.09 150)",
  hillMid: "oklch(68% 0.13 146)",
  hillNear: "oklch(60% 0.15 145)",
  hillFront: "oklch(52% 0.15 148)",
  gold: "oklch(83% 0.15 86)",
  goldLight: "oklch(94% 0.09 96)",
  goldDeep: "oklch(63% 0.13 70)",
  bronze: "oklch(50% 0.1 60)",
  cream: "oklch(97.5% 0.02 95)",
  stone: "oklch(82% 0.012 95)",
  stoneDeep: "oklch(62% 0.018 85)",
  thatch: "oklch(76% 0.11 80)",
  thatchDeep: "oklch(58% 0.1 68)",
  iron: "oklch(28% 0.01 250)",
  ironLight: "oklch(48% 0.015 250)",
  ink: "oklch(31% 0.08 160)",
  orange: "oklch(73% 0.16 58)",
  wool: "oklch(97% 0.01 90)",
  woolShade: "oklch(84% 0.02 85)",
  face: "oklch(26% 0.02 60)",
  white: "oklch(99.5% 0.003 100)",
}

/** The rainbow's bands, outside in. */
const RAINBOW = [
  "oklch(64% 0.2 28)",
  "oklch(76% 0.16 60)",
  "oklch(90% 0.15 98)",
  "oklch(72% 0.17 145)",
  "oklch(66% 0.13 240)",
  "oklch(56% 0.15 295)",
]

type Pt = [number, number]

/** A heart-shaped leaf, its point at the origin, pointing up, 8 long: four cubic curves. */
const LEAF: Pt[] = [
  [0, 0],
  [-4.6, -2.4],
  [-5.4, -7.6],
  [-2.5, -8],
  [-1.1, -8.2],
  [-0.2, -7.3],
  [0, -6.3],
  [0.2, -7.3],
  [1.1, -8.2],
  [2.5, -8],
  [5.4, -7.6],
  [4.6, -2.4],
  [0, 0],
]

const r2 = (value: number) => Math.round(value * 100) / 100

/** The leaf turned by `angle` degrees round its point, scaled, its point moved to (x, y). */
function leaf(angle: number, scale: number, x: number, y: number) {
  const a = (angle * Math.PI) / 180
  const [cos, sin] = [Math.cos(a), Math.sin(a)]
  const p = LEAF.map(
    ([px, py]) => `${r2(x + (px * cos - py * sin) * scale)} ${r2(y + (px * sin + py * cos) * scale)}`,
  )
  return `M${p[0]} C${p[1]} ${p[2]} ${p[3]} C${p[4]} ${p[5]} ${p[6]} C${p[7]} ${p[8]} ${p[9]} C${p[10]} ${p[11]} ${p[12]} Z`
}

/** A shamrock in a 0 0 20 20 box: three heart leaves and a curved stem. The theme's symbol. */
const SHAMROCK = `${[0, 120, -120].map((angle) => leaf(angle, 1.08, 10, 9.4)).join(" ")} M9.6 9.6 C10 13.2 10.9 16.2 12.7 19.3 L13.8 18.7 C12 15.8 11.1 12.8 10.7 9.4 Z`

/** The same leaves, for drawings: centred on (0, 0), the leaves 8 long. */
const TREFOIL = [0, 120, -120].map((angle) => leaf(angle, 1, 0, 0))
const QUATREFOIL = [45, 135, 225, 315].map((angle) => leaf(angle, 1, 0, 0))

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

// ---- shamrocks and clover -----------------------------------------------------------------------

/** A shamrock with a stem, centred on its leaves at (0, 0), leaves 8 long; lit from the top left. */
function Shamrock({ tone = "mid" }: { tone?: "light" | "mid" | "deep" }) {
  const id = useSvgId("pat-leaf")
  const [light, mid, deep] =
    tone === "light"
      ? [P.clover, P.shamrock, P.emerald]
      : tone === "mid"
        ? [P.shamrock, P.emerald, P.emeraldDeep]
        : [P.emeraldLight, P.emeraldDeep, P.forest]
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={deep} />
        </radialGradient>
      </defs>
      <path
        d="M0 0.6 C0.6 5 1.8 8.6 4 12"
        stroke={deep}
        strokeWidth="1.1"
        fill="none"
        strokeLinecap="round"
      />
      {TREFOIL.map((d) => (
        <path key={d} d={d} fill={`url(#${id})`} />
      ))}
      {[0, 120, -120].map((angle) => (
        <path
          key={angle}
          d="M0 -0.6 V-5.6"
          transform={`rotate(${angle})`}
          stroke={light}
          strokeWidth="0.45"
          strokeLinecap="round"
          opacity="0.75"
        />
      ))}
    </g>
  )
}

/**
 * A lucky four-leaf clover, PoliNetwork's: its four leaves carry the network, drawn across them in
 * pale veins, the nodes like dew. Centred on (0, 0), leaves 8 long.
 */
function PnClover() {
  const id = useSvgId("pat-clover")
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.32" cy="0.28" r="0.85">
          <stop offset="0" stopColor={P.clover} />
          <stop offset="0.5" stopColor={P.emeraldLight} />
          <stop offset="1" stopColor={P.emeraldDeep} />
        </radialGradient>
      </defs>
      <path
        d="M0.4 1 C1 6 0 10 -3 14"
        stroke={P.emeraldDeep}
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      {QUATREFOIL.map((d) => (
        <path key={d} d={d} fill={`url(#${id})`} stroke={P.emeraldDeep} strokeWidth="0.25" />
      ))}
      <PnNetwork color={P.white} nodeScale={1.15} transform="scale(0.78)" opacity="0.92" />
      <ellipse
        cx="-4"
        cy="-4.6"
        rx="1.6"
        ry="0.8"
        fill="white"
        opacity="0.5"
        transform="rotate(-40 -4 -4.6)"
      />
    </g>
  )
}

// ---- gold ---------------------------------------------------------------------------------------

/** PoliNetwork's logo struck as a gold coin: the network embossed in deep gold. Centred on (0, 0). */
function PnCoin({ size }: { size: number }) {
  const face = useSvgId("pat-coin")
  return (
    <g>
      <defs>
        <radialGradient id={face} cx="0.34" cy="0.3" r="0.85">
          <stop offset="0" stopColor="white" />
          <stop offset="0.3" stopColor={P.goldLight} />
          <stop offset="0.7" stopColor={P.gold} />
          <stop offset="1" stopColor={P.goldDeep} />
        </radialGradient>
      </defs>
      <PnLogo
        size={size}
        disc={`url(#${face})`}
        ring={P.goldLight}
        rim={P.bronze}
        ink={P.goldDeep}
        dotted={size >= 14}
      />
      <ellipse
        cx={-size * 0.2}
        cy={-size * 0.24}
        rx={size * 0.14}
        ry={size * 0.07}
        fill="white"
        opacity="0.75"
        transform={`rotate(-40 ${r2(-size * 0.2)} ${r2(-size * 0.24)})`}
      />
    </g>
  )
}

/** A plain gold coin seen from above at an angle, centred on (0, 0). */
function Coin({ r }: { r: number }) {
  return (
    <g>
      <ellipse cx="0" cy={r * 0.18} rx={r} ry={r * 0.55} fill={P.goldDeep} />
      <ellipse cx="0" cy="0" rx={r} ry={r * 0.55} fill={P.gold} />
      <ellipse
        cx="0"
        cy="0"
        rx={r * 0.7}
        ry={r * 0.36}
        fill="none"
        stroke={P.goldDeep}
        strokeWidth={r * 0.12}
      />
      <ellipse cx={-r * 0.35} cy={-r * 0.18} rx={r * 0.3} ry={r * 0.12} fill="white" opacity="0.6" />
    </g>
  )
}

const HEAP = [
  [-14, -2, 4.2],
  [-6, -6, 4.4],
  [3, -7, 4.6],
  [12, -3, 4.2],
  [-10, 2, 4],
  [0, -1, 4.4],
  [9, 2, 4],
  [17, 1, 3.6],
  [-18, 3, 3.4],
] as const

/**
 * A black iron pot brimming with gold at the end of the rainbow, the PoliNetwork coin standing on
 * top, glowing; now and then it hops up and spins. Its base sits at (0, 0), about 50 wide.
 */
function PotOfGold() {
  const iron = useSvgId("pat-iron")
  const glow = useSvgId("pat-glow")
  const heap = useSvgId("pat-heap")
  return (
    <g>
      <defs>
        <radialGradient id={iron} cx="0.3" cy="0.3" r="0.9">
          <stop offset="0" stopColor={P.ironLight} />
          <stop offset="0.5" stopColor={P.iron} />
          <stop offset="1" stopColor="oklch(16% 0.01 250)" />
        </radialGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={P.goldLight} stopOpacity="0.95" />
          <stop offset="0.45" stopColor={P.gold} stopOpacity="0.4" />
          <stop offset="1" stopColor={P.gold} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={heap} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={P.goldLight} />
          <stop offset="0.5" stopColor={P.gold} />
          <stop offset="1" stopColor={P.goldDeep} />
        </linearGradient>
      </defs>
      <circle cx="0" cy="-34" r="30" fill={`url(#${glow})`} className="pat-glow" />
      <ellipse cx="2" cy="0" rx="26" ry="4" fill={P.forest} opacity="0.3" />
      {/* Three stubby feet, the round belly, the thick rim. */}
      <path d="M-15 -4 L-17 1 H-11 Z M15 -4 L17 1 H11 Z M-2 -2 L-2 1.6 H3 L3 -2 Z" fill={P.iron} />
      <path d="M-22 -24 C-27 -12 -20 -2 0 -2 C20 -2 27 -12 22 -24 Z" fill={`url(#${iron})`} />
      <path
        d="M-17 -18 C-18 -12 -15 -8 -10 -6.4"
        stroke="white"
        strokeWidth="1.4"
        opacity="0.22"
        fill="none"
        strokeLinecap="round"
      />
      {/* Gold heaped over the rim. */}
      <path
        d="M-22 -25 C-22 -31 -16 -33 -12 -32 C-10 -37 -2 -38 1 -34 C5 -38 13 -36 14 -32 C19 -33 23 -29 22 -25 Z"
        fill={`url(#${heap})`}
      />
      {HEAP.map(([x, y, r]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y - 28})`}>
          <Coin r={r} />
        </g>
      ))}
      <rect x="-24.5" y="-27" width="49" height="5" rx="2.5" fill={P.iron} />
      <rect x="-22" y="-26.4" width="20" height="1.2" rx="0.6" fill={P.ironLight} opacity="0.8" />
      {/* Two coins spilled on the grass. */}
      <g transform="translate(-27 -1) rotate(-8)">
        <Coin r={3.4} />
      </g>
      <g transform="translate(24 0) rotate(10)">
        <Coin r={3} />
      </g>
      {/* PoliNetwork's coin standing on the heap. */}
      <g transform="translate(1 -44)">
        <g className="pat-hop">
          <g className="pat-spin">
            <PnCoin size={20} />
          </g>
        </g>
      </g>
    </g>
  )
}

/** The leprechaun's green top hat, lying tilted on the grass, its base centred on (0, 0), about 38 wide. */
function LeprechaunHat() {
  const felt = useSvgId("pat-felt")
  return (
    <g>
      <defs>
        <linearGradient id={felt} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={P.emeraldLight} />
          <stop offset="0.45" stopColor={P.emerald} />
          <stop offset="1" stopColor={P.forest} />
        </linearGradient>
      </defs>
      <ellipse cx="1" cy="1.5" rx="20" ry="3.4" fill={P.forest} opacity="0.3" />
      <g transform="rotate(-10)">
        <ellipse cx="0" cy="-1" rx="19" ry="5" fill={P.emeraldDeep} />
        <ellipse cx="0" cy="-2" rx="18" ry="4.4" fill={P.emerald} />
        <path d="M-10 -3 L-12 -27 H12 L10 -3 Z" fill={`url(#${felt})`} />
        <ellipse cx="0" cy="-27" rx="12" ry="2.8" fill={P.emeraldLight} />
        <path
          d="M-10.6 -9.5 L-10.2 -4 C-4 -2.4 4 -2.4 10.2 -4 L10.6 -9.5 C4 -8 -4 -8 -10.6 -9.5 Z"
          fill={P.forest}
        />
        {/* The gold buckle. */}
        <rect x="-4" y="-10.4" width="8" height="7" rx="0.8" fill={P.gold} />
        <rect x="-2.4" y="-9" width="4.8" height="4.2" fill={P.forest} />
        <rect x="-4" y="-10.4" width="3" height="1.2" fill={P.goldLight} />
        <path d="M-8 -24 V-12" stroke="white" strokeWidth="1.4" opacity="0.25" strokeLinecap="round" />
        {/* A shamrock tucked in the band. */}
        <g transform="translate(8.6 -11) rotate(20) scale(0.62)">
          <Shamrock tone="light" />
        </g>
      </g>
    </g>
  )
}

// ---- the countryside ----------------------------------------------------------------------------

/** viewBox 0 0 20 70, standing on (10, 70): an Irish round tower with its conical stone cap. */
function RoundTower() {
  const id = useSvgId("pat-tower")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={mix(P.stone, "white", 60)} />
          <stop offset="0.5" stopColor={P.stone} />
          <stop offset="1" stopColor={P.stoneDeep} />
        </linearGradient>
      </defs>
      <path d="M5 70 L6 18 H14 L15 70 Z" fill={`url(#${id})`} />
      <path d="M5.4 17.6 L10 2 L14.6 17.6 Z" fill={P.stoneDeep} />
      <path d="M5.4 17.6 L10 2 L9 17.6 Z" fill={P.stone} />
      <path d="M5.8 40 H14.2 M5.5 55 H14.5 M6 27 H14" stroke={P.stoneDeep} strokeWidth="0.4" opacity="0.6" />
      <rect x="8.8" y="22" width="2.4" height="4" rx="1.2" fill={P.forest} />
      <rect x="8.6" y="44" width="2.8" height="6" rx="1.4" fill={P.forest} />
    </g>
  )
}

/**
 * viewBox 0 0 100 70, standing on y 68: a whitewashed cottage under a rounded thatched roof, its door
 * painted PoliNetwork blue, two small windows with geraniums and a chimney breathing smoke.
 */
function Cottage() {
  const wall = useSvgId("pat-wall")
  const roof = useSvgId("pat-roof")
  return (
    <g>
      <defs>
        <linearGradient id={wall} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={P.cream} />
          <stop offset="1" stopColor={P.stone} />
        </linearGradient>
        <linearGradient id={roof} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(P.thatch, "white", 70)} />
          <stop offset="0.5" stopColor={P.thatch} />
          <stop offset="1" stopColor={P.thatchDeep} />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((puff) => (
        <circle
          key={puff}
          cx="74"
          cy="10"
          r={3 + puff}
          fill={P.cloud}
          className="pat-smoke"
          style={{ animationDelay: `${puff * -1.4}s` }}
        />
      ))}
      <ellipse cx="50" cy="68" rx="48" ry="3" fill={P.forest} opacity="0.25" />
      <rect x="70" y="12" width="8" height="14" fill={P.stone} />
      <rect x="69" y="10.6" width="10" height="2.6" fill={P.stoneDeep} />
      <rect x="8" y="34" width="84" height="34" fill={`url(#${wall})`} />
      <path d="M4 38 C6 22 16 16 30 16 H72 C86 16 95 24 96 38 C70 41 30 41 4 38 Z" fill={`url(#${roof})`} />
      <path
        d="M10 30 C30 32 70 32 92 30 M16 23 C36 25 66 25 86 23"
        stroke={P.thatchDeep}
        strokeWidth="0.6"
        opacity="0.55"
        fill="none"
      />
      <path d="M4 38 C30 41 70 41 96 38" stroke={P.thatchDeep} strokeWidth="1.6" fill="none" />
      {/* The door in PoliNetwork's blue, with a white knocker. */}
      <path d="M44 68 V50 Q50 45 56 50 V68 Z" fill={PN.blue} />
      <path d="M44 58 H56" stroke={PN.navy} strokeWidth="0.8" />
      <circle cx="53.4" cy="56" r="0.9" fill={P.white} />
      <rect x="42.5" y="48" width="15" height="2" rx="1" fill={P.stone} opacity="0.7" />
      {[20, 72].map((x) => (
        <g key={x}>
          <rect x={x} y="47" width="10" height="9" fill={P.ink} />
          <rect x={x + 0.8} y="47.8" width="8.4" height="7.4" fill={mix(P.sky, P.white, 40)} />
          <path d={`M${x + 5} 47.8 V55.2 M${x + 0.8} 51.5 H${x + 9.2}`} stroke={P.white} strokeWidth="0.9" />
          <rect x={x - 1} y="56" width="12" height="1.6" fill={P.stone} />
          <circle cx={x + 2} cy="56" r="1.4" fill={RAINBOW[0]} />
          <circle cx={x + 5} cy="55.6" r="1.4" fill={RAINBOW[2]} />
          <circle cx={x + 8} cy="56" r="1.4" fill={RAINBOW[0]} />
        </g>
      ))}
    </g>
  )
}

/** A sheep grazing, facing left, standing on (0, 0), about 20 wide. */
function Sheep() {
  return (
    <g>
      <ellipse cx="1" cy="0.4" rx="10" ry="1.6" fill={P.forest} opacity="0.25" />
      <path
        d="M-5 -4 V0 M-2 -4 V0 M4 -4 V0 M7 -4 V0"
        stroke={P.face}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {[
        [-5, -8, 4],
        [0, -9.4, 4.6],
        [5, -8.6, 4.2],
        [-1, -5.8, 4.4],
        [5, -5.6, 4],
      ].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={P.woolShade} />
      ))}
      {[
        [-5.4, -8.6, 3.4],
        [-0.4, -10, 4],
        [4.4, -9.2, 3.6],
        [-1.4, -6.6, 3.6],
      ].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={P.wool} />
      ))}
      <ellipse cx="-10" cy="-4.6" rx="2.4" ry="3.4" fill={P.face} transform="rotate(30 -10 -4.6)" />
      <ellipse cx="-8.6" cy="-7.2" rx="1.6" ry="0.7" fill={P.face} transform="rotate(-20 -8.6 -7.2)" />
    </g>
  )
}

/** Dry stone walls running over the fields, in the stretched hills' units (0 0 1600 300). */
const WALLS = [
  "M0 214 C200 200 380 206 560 222",
  "M620 196 C760 188 900 200 1040 214",
  "M1060 230 C1220 214 1400 212 1600 222",
  "M300 260 C420 238 520 230 640 236",
  "M980 268 C1100 248 1200 244 1320 250",
]

/** Shamrocks drifting down. */
function drift(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => ({
    left: scatter(i, salt) * 100,
    size: 10 + scatter(i, salt + 1) * 10,
    tone: (["light", "mid", "deep"] as const)[Math.floor(scatter(i, salt + 2) * 3)],
    sparkle: scatter(i, salt + 7) > 0.72,
    duration: 15 + scatter(i, salt + 3) * 11,
    delay: -scatter(i, salt + 4) * 26,
    drift: (scatter(i, salt + 5) - 0.5) * 80,
    spin: (scatter(i, salt + 6) - 0.5) * 420,
    fall,
  }))
}

const SCENE_DRIFT = drift(11, 13, "calc(100svh + 2rem)")
const BOX_DRIFT = drift(10, 29, "17rem")

function Drift({ items }: { items: ReturnType<typeof drift> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((piece, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          className="pat-fall absolute -top-6 block"
          style={
            {
              left: `${piece.left}%`,
              animationDuration: `${piece.duration}s`,
              animationDelay: `${piece.delay}s`,
              "--drift": `${piece.drift}px`,
              "--spin": `${piece.spin}deg`,
              "--fall": piece.fall,
            } as CSSProperties
          }
        >
          {piece.sparkle ? (
            <svg viewBox="0 0 20 20" width={piece.size * 0.7} height={piece.size * 0.7} aria-hidden>
              <path d={SPARKLE_PATH} fill={P.gold} />
            </svg>
          ) : (
            <svg viewBox="-10 -10 20 22" width={piece.size} height={piece.size} aria-hidden>
              <Shamrock tone={piece.tone} />
            </svg>
          )}
        </span>
      ))}
    </div>
  )
}

/** Six bands as concentric arcs in a 0 0 200 100 box, the outer band touching its edges. */
function Rainbow({ width = 9 }: { width?: number }) {
  return (
    <g fill="none">
      {RAINBOW.map((color, i) => {
        const r = 100 - width / 2 - i * width
        return (
          <path
            key={color}
            d={`M${100 - r} 100 A${r} ${r} 0 0 1 ${100 + r} 100`}
            stroke={color}
            strokeWidth={width + 0.4}
          />
        )
      })}
    </g>
  )
}

function Countryside() {
  const far = useSvgId("pat-far")
  const mid = useSvgId("pat-mid")
  const near = useSvgId("pat-near")
  const front = useSvgId("pat-front")
  const sun = useSvgId("pat-sun")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[max(11rem,27svh)]">
      <svg
        aria-hidden
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={far} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.hillFar} />
            <stop offset="1" stopColor={P.hillMid} />
          </linearGradient>
          <linearGradient id={mid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix(P.hillMid, P.shamrock, 60)} />
            <stop offset="1" stopColor={P.hillNear} />
          </linearGradient>
          <linearGradient id={near} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix(P.hillNear, P.clover, 75)} />
            <stop offset="1" stopColor={P.hillFront} />
          </linearGradient>
          <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.hillNear} />
            <stop offset="1" stopColor={P.emeraldDeep} />
          </linearGradient>
          <radialGradient id={sun} cx="0.2" cy="0" r="0.8">
            <stop offset="0" stopColor={P.goldLight} stopOpacity="0.4" />
            <stop offset="1" stopColor={P.goldLight} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M0 96 C220 50 420 70 640 92 C860 112 1080 40 1320 58 C1450 68 1540 84 1600 92 V300 H0 Z"
          fill={`url(#${far})`}
        />
        <path
          d="M0 150 C260 110 520 120 760 150 C1000 178 1240 120 1600 136 V300 H0 Z"
          fill={`url(#${mid})`}
        />
        <path
          d="M0 150 C260 110 520 120 760 150 C1000 178 1240 120 1600 136"
          stroke={P.clover}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          opacity="0.6"
          fill="none"
        />
        <path
          d="M0 212 C240 186 520 190 800 214 C1060 236 1320 196 1600 206 V300 H0 Z"
          fill={`url(#${near})`}
        />
        {WALLS.map((d) => (
          <g key={d} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke">
            <path d={d} stroke={P.stoneDeep} strokeWidth="5" vectorEffect="non-scaling-stroke" />
            <path
              d={d}
              stroke={P.stone}
              strokeWidth="3"
              strokeDasharray="3.5 1.6"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
        <path
          d="M0 262 C300 240 620 246 900 262 C1160 278 1400 250 1600 256 V300 H0 Z"
          fill={`url(#${front})`}
        />
        <rect x="0" y="0" width="1600" height="300" fill={`url(#${sun})`} />
      </svg>
      {/* The round tower on the far hill, the cottage on the right, sheep in the fields. */}
      <svg
        aria-hidden
        viewBox="0 0 20 70"
        className="absolute bottom-[63%] left-[15%] h-[clamp(3.4rem,9svh,5rem)]"
        overflow="visible"
      >
        <RoundTower />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 100 70"
        className="absolute right-[-0.5rem] bottom-[24%] w-[clamp(6.5rem,28vw,9rem)]"
        overflow="visible"
      >
        <Cottage />
      </svg>
      {[
        { left: "40%", bottom: "50%", size: 1.4, flip: false },
        { left: "54%", bottom: "47%", size: 1.1, flip: true },
        { left: "28%", bottom: "30%", size: 1.7, flip: false },
      ].map((sheep) => (
        <svg
          aria-hidden
          key={sheep.left}
          viewBox="-13 -16 26 18"
          className="absolute"
          style={{
            left: sheep.left,
            bottom: sheep.bottom,
            width: `${sheep.size * 1.6}rem`,
            transform: sheep.flip ? "scaleX(-1)" : undefined,
          }}
          overflow="visible"
        >
          <Sheep />
        </svg>
      ))}
      {/* Shamrocks in the grass along the bottom, and the lucky clover. */}
      <svg
        aria-hidden
        viewBox="0 0 400 60"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[3.75rem] w-full"
        overflow="visible"
      >
        {Array.from({ length: 16 }, (_, i) => {
          const x = 12 + i * 25 + scatter(i, 3) * 12
          const y = 44 + scatter(i, 4) * 12
          const size = 0.65 + scatter(i, 5) * 0.4
          return (
            <g key={x} transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${size.toFixed(2)})`}>
              <g className="pat-sway" style={{ animationDelay: `${-scatter(i, 6) * 4}s` }}>
                <Shamrock tone={i % 3 === 0 ? "light" : i % 3 === 1 ? "mid" : "deep"} />
              </g>
            </g>
          )
        })}
      </svg>
      <svg
        aria-hidden
        viewBox="-12 -12 24 28"
        className="absolute bottom-[-0.5rem] left-[0.25rem] w-[clamp(4rem,17vw,5.5rem)]"
        overflow="visible"
      >
        <g className="pat-sway">
          <PnClover />
        </g>
      </svg>
    </div>
  )
}

/** Soft clouds in the sky: where, how wide (rem), how long their slow drift takes. */
const CLOUDS = [
  { left: "-6%", top: "9%", w: 9, duration: 70, delay: -10 },
  { left: "58%", top: "5%", w: 11, duration: 90, delay: -40 },
  { left: "70%", top: "30%", w: 7, duration: 80, delay: -25 },
  { left: "6%", top: "42%", w: 8, duration: 85, delay: -60 },
]

/** A soft cumulus in a 0 0 100 40 box, lit from above left. */
function Cloud() {
  return (
    <g>
      <ellipse cx="50" cy="32" rx="46" ry="8" fill={P.cloudShade} />
      <circle cx="30" cy="24" r="13" fill={P.cloud} />
      <circle cx="52" cy="17" r="17" fill={P.cloud} />
      <circle cx="73" cy="24" r="12" fill={P.cloud} />
      <ellipse cx="50" cy="29" rx="44" ry="7" fill={P.cloud} />
      <path d="M12 33 C30 38 70 38 90 32" stroke={P.cloudShade} strokeWidth="2" fill="none" opacity="0.7" />
    </g>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: P.skyLow }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(30rem 20rem at 12% 0%, ${mix(P.goldLight, "transparent", 55)}, transparent 70%), linear-gradient(to bottom, ${P.skyTop}, ${P.sky} 40%, ${P.skyLow} 78%)`,
        }}
      >
        {CLOUDS.map((cloud) => (
          <svg
            aria-hidden
            key={cloud.left}
            viewBox="0 0 100 40"
            className="pat-cloud absolute"
            style={{
              left: cloud.left,
              top: cloud.top,
              width: `${cloud.w}rem`,
              animationDuration: `${cloud.duration}s`,
              animationDelay: `${cloud.delay}s`,
            }}
          >
            <Cloud />
          </svg>
        ))}
        {/* A big rainbow, its feet in the far hills, shimmering. */}
        <svg
          aria-hidden
          viewBox="0 0 200 100"
          className="pat-shimmer absolute bottom-[max(6rem,15svh)] left-1/2 w-[150%] max-w-[64rem] -translate-x-1/2"
        >
          <Rainbow width={5} />
        </svg>
        <Countryside />
        <Drift items={SCENE_DRIFT} />
      </div>
    </div>
  )
}

// ---- the waiting picture: the pot of gold at the end of the rainbow ------------------------------

const HERO_SPARKLES = [
  { x: 206, y: 120, size: 9, delay: 0 },
  { x: 170, y: 132, size: 7, delay: -1.2 },
  { x: 222, y: 152, size: 6, delay: -2.1 },
  { x: 52, y: 52, size: 8, delay: -0.6 },
]

const HERO_SHAMROCKS = [
  { x: 24, y: 192, s: 0.9, tone: "mid" },
  { x: 100, y: 196, s: 0.7, tone: "light" },
  { x: 140, y: 198, s: 0.85, tone: "deep" },
  { x: 236, y: 190, s: 0.8, tone: "mid" },
  { x: 120, y: 188, s: 0.55, tone: "mid" },
  { x: 250, y: 178, s: 0.6, tone: "light" },
] as const

function Hero() {
  const sky = useSvgId("hero-sky")
  const hillFar = useSvgId("hero-far")
  const hillNear = useSvgId("hero-near")
  const mound = useSvgId("hero-mound")
  const rim = useSvgId("hero-rim")
  const shadow = useSvgId("hero-shadow")
  const disk = useSvgId("hero-disk")
  const sun = useSvgId("hero-sun")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 212" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.skyTop} />
            <stop offset="0.6" stopColor={P.sky} />
            <stop offset="1" stopColor={P.skyLow} />
          </linearGradient>
          <linearGradient id={hillFar} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.hillFar} />
            <stop offset="1" stopColor={P.hillMid} />
          </linearGradient>
          <linearGradient id={hillNear} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix(P.hillNear, P.clover, 70)} />
            <stop offset="1" stopColor={P.hillFront} />
          </linearGradient>
          <linearGradient id={mound} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.shamrock} />
            <stop offset="0.5" stopColor={P.emerald} />
            <stop offset="1" stopColor={P.emeraldDeep} />
          </linearGradient>
          <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={P.goldLight} />
            <stop offset="0.5" stopColor={P.gold} />
            <stop offset="1" stopColor={P.goldDeep} />
          </linearGradient>
          <radialGradient id={shadow}>
            <stop offset="0" stopColor={P.forest} stopOpacity="0.3" />
            <stop offset="1" stopColor={P.forest} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={sun}>
            <stop offset="0" stopColor={P.goldLight} stopOpacity="0.8" />
            <stop offset="1" stopColor={P.goldLight} stopOpacity="0" />
          </radialGradient>
          <clipPath id={disk}>
            <circle cx="130" cy="100" r="92" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="203" rx="122" ry="9" fill={`url(#${shadow})`} />

        {/* A round view of the hills on a spring morning, the rainbow coming down to the pot. */}
        <g clipPath={`url(#${disk})`}>
          <rect x="30" y="0" width="200" height="200" fill={`url(#${sky})`} />
          <circle cx="56" cy="30" r="56" fill={`url(#${sun})`} />
          <g className="pat-cloud" style={{ animationDuration: "40s" }}>
            <svg x="128" y="22" width="56" height="22" viewBox="0 0 100 40" aria-hidden>
              <Cloud />
            </svg>
          </g>
          <svg x="34" y="56" width="40" height="16" viewBox="0 0 100 40" aria-hidden>
            <Cloud />
          </svg>
          <path
            d="M30 132 C60 112 92 116 122 126 C150 136 180 108 232 118 V200 H30 Z"
            fill={`url(#${hillFar})`}
          />
          <path
            d="M30 158 C64 144 104 146 140 154 C172 160 200 146 232 148 V200 H30 Z"
            fill={`url(#${hillNear})`}
          />
          {/* The rainbow, its right foot coming down into the pot of gold. */}
          <g className="pat-shimmer">
            <svg x="30" y="80" width="190" height="95" viewBox="0 0 200 100" aria-hidden>
              <Rainbow />
            </svg>
          </g>
          <path
            d="M30 166 C60 156 92 156 120 162 M150 160 C176 154 200 152 232 156"
            stroke={P.stoneDeep}
            strokeWidth="3.4"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M30 166 C60 156 92 156 120 162 M150 160 C176 154 200 152 232 156"
            stroke={P.stone}
            strokeWidth="2.4"
            strokeDasharray="3 1.6"
            fill="none"
            strokeLinecap="round"
          />
          <g transform="translate(96 150) scale(0.7)">
            <Sheep />
          </g>
          <g transform="translate(178 146) scale(0.55) scale(-1 1)">
            <Sheep />
          </g>
        </g>
        <circle cx="130" cy="100" r="92" fill="none" stroke={`url(#${rim})`} strokeWidth="3.5" />

        {/* A grassy mound in front, wider than the window, like a base. */}
        <path
          d="M8 186 C18 170 60 164 100 168 C130 171 150 164 180 164 C216 164 248 172 252 186 C254 198 214 204 130 204 C46 204 4 198 8 186 Z"
          fill={`url(#${mound})`}
        />
        <path
          d="M14 180 C32 168 66 165 100 168 C130 171 150 164 180 164"
          stroke={P.clover}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          opacity="0.7"
        />
        <g transform="translate(64 186)">
          <LeprechaunHat />
        </g>
        <g transform="translate(197 186)">
          <PotOfGold />
        </g>
        {HERO_SHAMROCKS.map((leafy, i) => (
          <g key={leafy.x} transform={`translate(${leafy.x} ${leafy.y}) scale(${leafy.s})`}>
            <g className="pat-sway" style={{ animationDelay: `${i * -0.7}s` }}>
              <Shamrock tone={leafy.tone} />
            </g>
          </g>
        ))}
        <g transform="translate(34 170) scale(1.5)">
          <g className="pat-sway" style={{ animationDelay: "-1.6s" }}>
            <PnClover />
          </g>
        </g>
        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={sparkle.x > 150 ? P.gold : "white"}
              className="pat-twinkle"
              style={{ animationDelay: `${sparkle.delay}s` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** The leprechaun's green top hat with its black band and gold buckle, a shamrock in the band. */
function Topper() {
  const felt = useSvgId("pat-top-felt")
  return (
    <g transform="rotate(-8)">
      <defs>
        <linearGradient id={felt} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={P.emeraldLight} />
          <stop offset="0.45" stopColor={P.emerald} />
          <stop offset="1" stopColor={P.forest} />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="-0.6" rx="15" ry="4" fill={P.emeraldDeep} />
      <ellipse cx="0" cy="-1.4" rx="14" ry="3.3" fill={P.emerald} />
      <path d="M-8.5 -2.6 L-10 -23 H10 L8.5 -2.6 Z" fill={`url(#${felt})`} />
      <ellipse cx="0" cy="-23" rx="10" ry="2.3" fill={P.emeraldLight} />
      <path
        d="M-9 -8.4 L-8.7 -3.6 C-3 -2.4 3 -2.4 8.7 -3.6 L9 -8.4 C3 -7.2 -3 -7.2 -9 -8.4 Z"
        fill={P.forest}
      />
      <rect x="-3.4" y="-9.2" width="6.8" height="6" rx="0.7" fill={P.gold} />
      <rect x="-2" y="-8" width="4" height="3.6" fill={P.forest} />
      <path d="M-6.6 -20 V-10" stroke="white" strokeWidth="1.2" opacity="0.28" strokeLinecap="round" />
      <g transform="translate(7.6 -9.6) rotate(24) scale(0.55)">
        <Shamrock tone="light" />
      </g>
    </g>
  )
}

function Particles() {
  return <Drift items={BOX_DRIFT} />
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`
const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const stPatrickLook: Look = {
  id: "st-patrick",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: SHAMROCK,
  colors: {
    light: P.emeraldLight,
    main: P.emerald,
    deep: P.emeraldDeep,
    accent: P.gold,
    accentDeep: P.goldDeep,
    accentInk: P.forest,
    ink: P.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: P.emerald, text: P.white },
      { fill: P.gold, text: P.forest },
      { fill: P.cream, text: P.emeraldDeep },
      { fill: P.emeraldDeep, text: P.goldLight },
      { fill: P.orange, text: P.forest },
      { fill: PN.blue, text: P.white },
    ],
    mine: { fill: P.clover, text: P.forest },
    rim: P.emeraldDeep,
    seam: P.goldLight,
    bulbs: [P.goldLight, P.white, P.gold, P.clover],
  },
  confetti: [P.emerald, P.shamrock, P.gold, P.goldLight, P.white, P.orange, PN.blue, P.clover],
  bars: {
    mine: stripes(P.emerald, mix(P.emerald, P.shamrock, 55)),
    other: stripes(mix(P.gold, "white", 55), mix(P.gold, "white", 35)),
    moving: true,
  },
  words: {
    kind: "free",
    inks: [P.emeraldDeep, P.emerald, P.goldDeep, PN.blue, P.forest, "oklch(55% 0.14 60)"],
    highlight: mix(P.gold, "transparent", 60),
  },
  podium: [
    { fill: sheen(P.goldLight, P.goldDeep), text: P.forest },
    { fill: sheen(P.emeraldLight, P.emeraldDeep), text: P.white },
    { fill: sheen(P.clover, P.shamrock), text: P.forest },
  ],
  Hero,
  Topper,
  Particles,
}
