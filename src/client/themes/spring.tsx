import type { CSSProperties } from "react"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./spring.css"

/**
 * Spring, everything in bloom: a fresh morning sky over rolling green hills dotted with blossoming
 * trees, cherry branches reaching in, petals drifting down and brimstone butterflies; on the waiting
 * screen a bed of tulips under a flowering branch. Fresh greens, blossom pink as the precious accent,
 * with butter yellow and lilac in support. PoliNetwork blooms too: its flowers, white and blue petals
 * round the logo, open one petal at a time on the waiting screen and in the meadow, blue daisies
 * grow among the white ones and a PoliNetwork-blue butterfly flutters by.
 */

const SP = {
  // The sky and the light…
  sky: "oklch(91% 0.04 220)",
  haze: "oklch(96% 0.025 175)",
  sun: "oklch(98% 0.045 95)",
  // …the blossom, from the white edge of a petal to its deep heart…
  petal: "oklch(97% 0.018 355)",
  blush: "oklch(91% 0.05 355)",
  pink: "oklch(84% 0.085 357)",
  rose: "oklch(72% 0.14 358)",
  cerise: "oklch(57% 0.17 360)",
  // …the greens of new leaves and grass…
  sprout: "oklch(88% 0.13 128)",
  leaf: "oklch(78% 0.16 135)",
  green: "oklch(64% 0.15 142)",
  greenDeep: "oklch(48% 0.12 150)",
  forest: "oklch(32% 0.075 155)",
  mint: "oklch(94% 0.045 160)",
  // …and the flowers and wood around them.
  butter: "oklch(92% 0.11 96)",
  gold: "oklch(81% 0.15 84)",
  lilac: "oklch(82% 0.075 302)",
  lilacDeep: "oklch(56% 0.14 302)",
  bark: "oklch(46% 0.055 45)",
  barkDeep: "oklch(31% 0.04 38)",
  white: "oklch(100% 0 0)",
}

/** One cherry petal pointing up from (0, 0), about 9.5 long, its tip notched. */
const PETAL =
  "M0 0 C-2.7 -1.3 -4.5 -4.7 -3.5 -7.7 C-2.9 -9.3 -1.2 -9.7 0 -8.5 C1.2 -9.7 2.9 -9.3 3.5 -7.7 C4.5 -4.7 2.7 -1.3 0 0 Z"

const r1 = (value: number) => Math.round(value * 10) / 10

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** The petal's control points, so the motif can be one path built from five turned copies. */
const PETAL_POINTS: [number, number][][] = [
  [
    [-2.7, -1.3],
    [-4.5, -4.7],
    [-3.5, -7.7],
  ],
  [
    [-2.9, -9.3],
    [-1.2, -9.7],
    [0, -8.5],
  ],
  [
    [1.2, -9.7],
    [2.9, -9.3],
    [3.5, -7.7],
  ],
  [
    [4.5, -4.7],
    [2.7, -1.3],
    [0, 0],
  ],
]

/** A five-petal cherry blossom in the 0 0 20 20 box. */
const BLOSSOM = Array.from({ length: 5 }, (_, k) => {
  const a = (k * 72 * Math.PI) / 180
  const at = ([x, y]: [number, number]) =>
    `${r1(10 + (x * Math.cos(a) - y * Math.sin(a)) * 1.04)} ${r1(10.4 + (x * Math.sin(a) + y * Math.cos(a)) * 1.04)}`
  return `M10 10.4 ${PETAL_POINTS.map((curve) => `C${curve.map(at).join(" ")}`).join(" ")} Z`
}).join(" ")

// ---- blossoms, buds and leaves -----------------------------------------------------------------

/** Gradients a branch's blossoms share, defined once per drawing in its own coordinates. */
function BlossomDefs({ id }: { id: string }) {
  return (
    <defs>
      {/* Deep pink at the heart, nearly white at the edge, as cherry petals are. */}
      <radialGradient id={`${id}-p`} cx="0" cy="0" r="10" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={SP.cerise} />
        <stop offset="0.28" stopColor={SP.rose} />
        <stop offset="0.6" stopColor={SP.pink} />
        <stop offset="1" stopColor={SP.petal} />
      </radialGradient>
      <radialGradient id={`${id}-w`} cx="0" cy="0" r="10" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={SP.rose} />
        <stop offset="0.3" stopColor={SP.blush} />
        <stop offset="1" stopColor={SP.white} />
      </radialGradient>
      <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={SP.pink} />
        <stop offset="0.55" stopColor={SP.rose} />
        <stop offset="1" stopColor={SP.cerise} />
      </linearGradient>
      <linearGradient id={`${id}-l`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={SP.sprout} />
        <stop offset="0.6" stopColor={SP.leaf} />
        <stop offset="1" stopColor={SP.green} />
      </linearGradient>
      <linearGradient id={`${id}-k`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mix(SP.bark, "white", 80)} />
        <stop offset="0.5" stopColor={SP.bark} />
        <stop offset="1" stopColor={SP.barkDeep} />
      </linearGradient>
    </defs>
  )
}

/**
 * An open blossom centred on (x, y): five petals with a soft shadow under them, a ring of stamens.
 * `tilt` squashes it, as if seen from the side; `pale` is a whiter variety.
 */
function Blossom({
  id,
  x,
  y,
  s,
  rot = 0,
  tilt = 1,
  pale = false,
}: {
  id: string
  x: number
  y: number
  s: number
  rot?: number
  tilt?: number
  pale?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${r1(s * tilt * 100) / 100})`}>
      <g fill={SP.cerise} opacity="0.18" transform="translate(0.6 1.2)">
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={PETAL} transform={`rotate(${a})`} />
        ))}
      </g>
      <g fill={`url(#${id}-${pale ? "w" : "p"})`} stroke={pale ? SP.blush : SP.pink} strokeWidth="0.35">
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={PETAL} transform={`rotate(${a})`} />
        ))}
      </g>
      {/* A fold of light down each petal. */}
      <g stroke="white" strokeWidth="0.6" strokeLinecap="round" opacity="0.7">
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d="M0 -2.6 L0 -6.4" transform={`rotate(${a + 8})`} />
        ))}
      </g>
      <g stroke={SP.cerise} strokeWidth="0.45" strokeLinecap="round">
        {[18, 54, 90, 126, 162, 198, 234, 270, 306, 342].map((a) => (
          <path key={a} d="M0 0 L0 -3.6" transform={`rotate(${a})`} />
        ))}
      </g>
      <g fill={SP.gold}>
        {[18, 54, 90, 126, 162, 198, 234, 270, 306, 342].map((a) => (
          <circle key={a} cx="0" cy="-3.8" r="0.65" transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r="1.3" fill={SP.cerise} />
    </g>
  )
}

/** A closed bud on a short stalk, pointing along `rot` from (x, y). */
function Bud({ id, x, y, s, rot }: { id: string; x: number; y: number; s: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 L0 -3" stroke={SP.greenDeep} strokeWidth="0.8" strokeLinecap="round" />
      <path d="M0 -10 C-3 -8 -3.2 -4.4 0 -3 C3.2 -4.4 3 -8 0 -10 Z" fill={`url(#${id}-b)`} />
      <path
        d="M-0.6 -8.6 C-1.8 -7.4 -1.9 -5.6 -1 -4.4"
        stroke="white"
        strokeWidth="0.6"
        opacity="0.6"
        fill="none"
      />
      <path d="M0 -2.6 C-2.4 -3.2 -2.8 -5 -2.2 -6 C-1 -5 0 -4 0 -2.6 Z" fill={SP.green} />
      <path d="M0 -2.6 C2.4 -3.2 2.8 -5 2.2 -6 C1 -5 0 -4 0 -2.6 Z" fill={SP.greenDeep} />
    </g>
  )
}

/** A young leaf from (x, y), pointing along `rot`, its midrib lit. */
function Leaf({ id, x, y, s, rot }: { id: string; x: number; y: number; s: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C-4 -3 -4.6 -9 0 -14 C4.6 -9 4 -3 0 0 Z" fill={`url(#${id}-l)`} />
      <path
        d="M0 -0.5 C0.2 -5 0.1 -9 0 -12.8"
        stroke={SP.greenDeep}
        strokeWidth="0.5"
        opacity="0.6"
        fill="none"
      />
      <path
        d="M-1.4 -3 C-2.4 -5.6 -2.2 -8.4 -0.8 -10.6"
        stroke="white"
        strokeWidth="0.5"
        opacity="0.45"
        fill="none"
      />
    </g>
  )
}

// ---- a flowering cherry branch -----------------------------------------------------------------

/** The limbs, thick to thin: a trunk-end from the right edge, forking and thinning to the left. */
const LIMBS = [
  { d: "M252 14 C222 18 192 28 164 42", w: 9 },
  { d: "M164 42 C134 56 106 72 76 84", w: 6.4 },
  { d: "M76 84 C58 90 42 96 22 99", w: 3.6 },
  { d: "M196 27 C186 12 172 4 156 0", w: 3.6 },
  { d: "M128 59 C124 76 118 92 106 106", w: 3.4 },
  { d: "M98 75 C88 64 76 58 62 57", w: 2.4 },
  { d: "M164 42 C160 52 158 62 160 72", w: 2.4 },
]

const BRANCH_BLOSSOMS = [
  { x: 152, y: 2, s: 1.05, rot: 10, tilt: 0.85 },
  { x: 170, y: 12, s: 0.85, rot: -20, tilt: 1 },
  { x: 140, y: 52, s: 1.1, rot: 30, tilt: 0.8 },
  { x: 118, y: 72, s: 0.95, rot: 0, tilt: 1 },
  { x: 106, y: 108, s: 1.15, rot: 20, tilt: 0.9 },
  { x: 120, y: 96, s: 0.8, rot: -14, tilt: 0.7, pale: true },
  { x: 160, y: 74, s: 0.95, rot: 40, tilt: 0.85 },
  { x: 86, y: 76, s: 0.8, rot: -10, tilt: 0.75, pale: true },
  { x: 60, y: 56, s: 0.95, rot: 14, tilt: 1 },
  { x: 48, y: 96, s: 0.85, rot: -30, tilt: 0.8 },
  { x: 22, y: 99, s: 0.75, rot: 0, tilt: 1 },
  { x: 186, y: 36, s: 0.8, rot: 60, tilt: 0.7, pale: true },
]
const BRANCH_BUDS = [
  { x: 74, y: 60, s: 0.9, rot: -60 },
  { x: 34, y: 98, s: 0.8, rot: -110 },
  { x: 138, y: 6, s: 0.8, rot: -80 },
  { x: 112, y: 112, s: 0.9, rot: 170 },
  { x: 160, y: 84, s: 0.8, rot: 160 },
]
const BRANCH_LEAVES = [
  { x: 178, y: 32, s: 0.9, rot: -30 },
  { x: 130, y: 62, s: 0.8, rot: 140 },
  { x: 96, y: 80, s: 0.75, rot: 200 },
  { x: 66, y: 88, s: 0.7, rot: 150 },
  { x: 150, y: 8, s: 0.7, rot: -120 },
]

/** viewBox 0 0 250 120: a cherry branch coming in from the right edge, in full bloom. */
function Branch() {
  const id = useSvgId("cherry")
  return (
    <g>
      <BlossomDefs id={id} />
      <g fill="none" strokeLinecap="round">
        {LIMBS.map((limb) => (
          <path key={limb.d} d={limb.d} stroke={`url(#${id}-k)`} strokeWidth={limb.w} />
        ))}
        {/* Light along the top of the bark. */}
        {LIMBS.slice(0, 3).map((limb) => (
          <path
            key={limb.d}
            d={limb.d}
            stroke="white"
            strokeWidth={limb.w * 0.22}
            opacity="0.35"
            transform={`translate(0 ${-limb.w * 0.25})`}
          />
        ))}
      </g>
      {BRANCH_LEAVES.map((leaf) => (
        <Leaf key={`${leaf.x}-${leaf.y}`} id={id} {...leaf} />
      ))}
      {BRANCH_BUDS.map((bud) => (
        <Bud key={`${bud.x}-${bud.y}`} id={id} {...bud} />
      ))}
      {BRANCH_BLOSSOMS.map((blossom) => (
        <Blossom key={`${blossom.x}-${blossom.y}`} id={id} {...blossom} />
      ))}
    </g>
  )
}

// ---- a blossoming tree, for the hills ----------------------------------------------------------

/** The crown's clouds of blossom (viewBox 0 0 80 90), back to front. */
const CROWN = [
  { x: 15, y: 46, r: 12 },
  { x: 65, y: 46, r: 12 },
  { x: 27, y: 22, r: 13 },
  { x: 54, y: 22, r: 13 },
  { x: 40, y: 12, r: 12 },
  { x: 23, y: 35, r: 14 },
  { x: 57, y: 35, r: 14 },
  { x: 40, y: 27, r: 16 },
  { x: 29, y: 48, r: 13 },
  { x: 51, y: 48, r: 13 },
  { x: 40, y: 44, r: 12 },
]
/** Little flowers on the lit side of each cloud. */
const CROWN_FLECKS = Array.from({ length: 18 }, (_, i) => {
  const cloud = CROWN[i % CROWN.length] as (typeof CROWN)[number]
  const a = Math.PI * (1.05 + scatter(i, 3) * 0.75)
  const d = cloud.r * (0.35 + scatter(i, 4) * 0.45)
  return {
    x: r1(cloud.x + Math.cos(a) * d),
    y: r1(cloud.y + Math.sin(a) * d),
    s: r1(0.11 + scatter(i, 5) * 0.08),
    rot: Math.round(scatter(i, 6) * 72),
  }
})

/** viewBox 0 0 80 90, standing at (40, 90); `far` fades it into the haze, `leafy` is in new leaf. */
function BloomTree({ far = 0, leafy = false }: { far?: number; leafy?: boolean }) {
  const id = useSvgId("bloom-tree")
  const fade = (color: string) => (far ? mix(color, SP.haze, 100 - far) : color)
  const [top, middle, bottom, rim] = leafy
    ? [SP.sprout, SP.leaf, SP.green, mix(SP.green, SP.greenDeep, 50)]
    : [SP.petal, SP.blush, SP.pink, mix(SP.pink, SP.rose, 55)]
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-c`} cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" stopColor={fade(top)} />
          <stop offset="0.6" stopColor={fade(middle)} />
          <stop offset="1" stopColor={fade(bottom)} />
        </radialGradient>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={fade(SP.bark)} />
          <stop offset="1" stopColor={fade(SP.barkDeep)} />
        </linearGradient>
      </defs>
      <path
        d="M37 90 L38 62 C34 56 28 52 20 50 C28 50 34 53 38.6 57 L39 40 L41 40 L41.4 56 C45 52 51 49 59 48 C52 52 46 56 42.2 62 L43 90 Z"
        fill={`url(#${id}-t)`}
      />
      {/* Each cloud: its shaded body, then its lit face, smaller and towards the light. */}
      {CROWN.map((cloud) => (
        <g key={`${cloud.x}-${cloud.y}`}>
          <circle cx={cloud.x} cy={cloud.y} r={cloud.r} fill={fade(rim)} />
          <circle
            cx={r1(cloud.x - cloud.r * 0.07)}
            cy={r1(cloud.y - cloud.r * 0.08)}
            r={r1(cloud.r * 0.9)}
            fill={`url(#${id}-c)`}
          />
        </g>
      ))}
      {/* The shade under the crown, and flowers catching the light. */}
      <path
        d="M4 48 C8 62 28 66 40 60 C52 66 72 62 76 48 C70 58 54 60 40 55 C26 60 10 58 4 48 Z"
        fill={fade(leafy ? SP.forest : SP.cerise)}
        opacity="0.2"
      />
      {!far &&
        CROWN_FLECKS.map((fleck) => (
          <path
            key={`${fleck.x}-${fleck.y}`}
            d={BLOSSOM}
            transform={`translate(${fleck.x} ${fleck.y}) rotate(${fleck.rot}) scale(${fleck.s}) translate(-10 -10)`}
            fill={leafy ? mix(SP.sprout, "white", 40) : "white"}
            opacity={leafy ? 0.5 : 0.8}
          />
        ))}
    </g>
  )
}

// ---- a butterfly -------------------------------------------------------------------------------

const FOREWING = "M0 -1 C3 -9 12 -13 15.5 -8.5 C17.4 -5.6 13 0.4 0.6 0.8 Z"
const HINDWING = "M0.4 0.6 C8 0.6 12.4 4.6 10.6 8.8 C9 12 3.6 9.6 0 3 Z"

/** A brimstone, seen from above, centred on (0, 0) and about 34 wide; its wings beat. */
type Wing = "butter" | "lilac" | "pn"
const WINGS: Record<Wing, [string, string]> = {
  butter: [SP.butter, SP.gold],
  lilac: [SP.lilac, SP.lilacDeep],
  pn: [mix(PN.blue, "white", 55), PN.blue],
}

function Butterfly({ wing = "butter" }: { wing?: Wing }) {
  const id = useSvgId("butterfly")
  const [light, deep] = WINGS[wing]
  const spots = wing === "butter" ? "oklch(70% 0.16 50)" : SP.white
  const wings = (
    <>
      <path d={HINDWING} fill={`url(#${id})`} />
      <path d={FOREWING} fill={`url(#${id})`} />
      <path d="M2 -1.4 C6 -6 10 -8.4 13.6 -8.2" stroke={deep} strokeWidth="0.5" opacity="0.6" fill="none" />
      <circle cx="9" cy="-4.4" r="1.2" fill={spots} opacity="0.85" />
      <circle cx="6.6" cy="5.4" r="0.9" fill={spots} opacity="0.7" />
      {wing === "pn" && (
        <g fill={SP.white} opacity="0.9">
          <circle cx="12.4" cy="-8.2" r="0.7" />
          <circle cx="5.6" cy="-6.6" r="0.55" />
          <circle cx="9.4" cy="3.6" r="0.6" />
        </g>
      )}
    </>
  )
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0" cy="0" r="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={deep} />
          <stop offset="0.45" stopColor={light} />
          <stop offset="1" stopColor={mix(light, "white", wing === "pn" ? 85 : 60)} />
        </radialGradient>
      </defs>
      <g className="spring-flap">
        {wings}
        <g transform="scale(-1 1)">{wings}</g>
      </g>
      <ellipse cx="0" cy="1" rx="1.3" ry="6" fill={SP.forest} />
      <path
        d="M-0.5 -4.6 C-1.5 -8 -3 -9.6 -4.4 -10 M0.5 -4.6 C1.5 -8 3 -9.6 4.4 -10"
        stroke={SP.forest}
        strokeWidth="0.6"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

// ---- a tulip -----------------------------------------------------------------------------------

type Tone = "pink" | "butter" | "lilac" | "white"
const TULIP_TONES: Record<Tone, [string, string, string]> = {
  pink: [SP.blush, SP.rose, SP.cerise],
  butter: [mix(SP.butter, "white", 50), SP.butter, SP.gold],
  lilac: [mix(SP.lilac, "white", 50), SP.lilac, SP.lilacDeep],
  white: [SP.white, SP.petal, SP.blush],
}

/** A tulip whose cup sits at (0, 0), its stem curving down to (bend, height). */
function Tulip({ tone, height, bend }: { tone: Tone; height: number; bend: number }) {
  const id = useSvgId("tulip")
  const [light, main, deep] = TULIP_TONES[tone]
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={main} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={SP.leaf} />
          <stop offset="1" stopColor={SP.greenDeep} />
        </linearGradient>
      </defs>
      <path
        d={`M0 2 C${bend * 0.1} ${height * 0.4} ${bend * 0.8} ${height * 0.7} ${bend} ${height}`}
        stroke={SP.green}
        strokeWidth="2.2"
        fill="none"
      />
      <path
        d={`M${bend} ${height} C${bend - 14} ${height - 10} ${bend - 16} ${height - 30} ${bend - 10} ${height - 44} C${bend - 8} ${height - 28} ${bend - 4} ${height - 14} ${bend + 1} ${height - 2} Z`}
        fill={`url(#${id}-l)`}
      />
      {/* The petals behind, a side petal each way, the petal in front. */}
      <path
        d="M-8.4 -2 C-9.6 -12 -5.6 -18.6 0 -20.6 C5.6 -18.6 9.6 -12 8.4 -2 C6.6 4.4 -6.6 4.4 -8.4 -2 Z"
        fill={deep}
      />
      <path
        d="M-8.6 -3.4 C-9.6 -12 -5.4 -17.4 -1.4 -18.8 C-2.4 -11.6 -2 -4 0 3.6 C-4.6 3.8 -7.8 1.2 -8.6 -3.4 Z"
        fill={`url(#${id}-f)`}
      />
      <path
        d="M8.6 -3.4 C9.6 -12 5.4 -17.4 1.4 -18.8 C2.4 -11.6 2 -4 0 3.6 C4.6 3.8 7.8 1.2 8.6 -3.4 Z"
        fill={main}
      />
      <path
        d="M-5 -2.6 C-5.8 -11 -3 -17 0 -19.4 C3 -17 5.8 -11 5 -2.6 C4 3.2 -4 3.2 -5 -2.6 Z"
        fill={`url(#${id}-f)`}
      />
      <path
        d="M-2.6 -4 C-3 -9 -1.8 -13.4 -0.4 -15.6"
        stroke="white"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.55"
        fill="none"
      />
    </g>
  )
}

type Bloom = "white" | "lilac" | "blue"
const DAISY_TONES: Record<Bloom, [string, string]> = {
  white: [SP.white, SP.blush],
  lilac: [SP.lilac, SP.lilacDeep],
  blue: [mix(PN.blue, "white", 78), PN.navy],
}

/** A daisy centred on (0, 0), about 10 wide; the blue ones are PoliNetwork's. */
function Daisy({ tone = "white" }: { tone?: Bloom }) {
  const [fill, edge] = DAISY_TONES[tone]
  return (
    <g>
      <g fill={fill} stroke={edge} strokeWidth="0.3">
        {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
          <ellipse key={a} cx="0" cy="-3.2" rx="1.25" ry="2.8" transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r="1.8" fill={tone === "blue" ? SP.white : SP.gold} />
      <circle cx="-0.5" cy="-0.5" r="0.7" fill={tone === "blue" ? SP.gold : SP.butter} />
    </g>
  )
}

// ---- PoliNetwork's flower ----------------------------------------------------------------------

/** One petal of PoliNetwork's flower, pointing up, its base (0, -3) hidden under the heart. */
const PN_PETAL =
  "M0 -3 C-5.8 -6.4 -7.4 -15.4 -2.8 -20.6 C-1.3 -21.9 1.3 -21.9 2.8 -20.6 C7.4 -15.4 5.8 -6.4 0 -3 Z"
/** Petals open one after another, not round the clock: a little more natural. */
const PN_ORDER = [0, 3, 1, 4, 2, 5]

/**
 * PoliNetwork's flower, centred on (0, 0) and about 44 wide: six white petals in front of six
 * blue ones, round the logo as its heart. With `bloom`, the petals open one after another, starting
 * after `delay` seconds; with reduced motion it is simply open.
 */
function PnFlower({ bloom = false, delay = 0 }: { bloom?: boolean; delay?: number }) {
  const id = useSvgId("pn-flower")
  const petal = (ring: "back" | "front", k: number) => {
    const angle = k * 60 + (ring === "back" ? 30 : 0)
    const step = PN_ORDER.indexOf(k) + (ring === "back" ? 0 : 6)
    return (
      <g key={`${ring}${k}`} transform={`rotate(${angle})${ring === "back" ? " scale(0.86)" : ""}`}>
        <g
          className={bloom ? "spring-bloom" : undefined}
          style={bloom ? { animationDelay: `${r1(delay + step * 0.16)}s` } : undefined}
        >
          <path d={PN_PETAL} fill={PN.navy} opacity="0.16" transform="translate(0.8 1.2)" />
          <path
            d={PN_PETAL}
            fill={`url(#${id}-${ring})`}
            stroke={ring === "back" ? PN.blue : mix(PN.blue, "white", 30)}
            strokeWidth="0.4"
          />
          <path
            d="M0 -6 C-0.4 -10 -0.3 -14 0 -18"
            stroke={ring === "back" ? "white" : mix(PN.blue, "white", 35)}
            strokeWidth="0.6"
            strokeLinecap="round"
            opacity="0.55"
            fill="none"
          />
        </g>
      </g>
    )
  }
  return (
    <g>
      <defs>
        {/* Each petal pales from the heart to its tip: blue ones to sky, white ones from a blue blush. */}
        <radialGradient id={`${id}-back`} cx="0" cy="0" r="22" gradientUnits="userSpaceOnUse">
          <stop offset="0.2" stopColor={PN.navy} />
          <stop offset="0.55" stopColor={PN.blue} />
          <stop offset="1" stopColor={mix(PN.blue, "white", 55)} />
        </radialGradient>
        <radialGradient id={`${id}-front`} cx="0" cy="0" r="22" gradientUnits="userSpaceOnUse">
          <stop offset="0.25" stopColor={mix(PN.blue, "white", 40)} />
          <stop offset="0.6" stopColor={mix(PN.blue, "white", 8)} />
          <stop offset="1" stopColor={SP.white} />
        </radialGradient>
      </defs>
      {[0, 1, 2, 3, 4, 5].map((k) => petal("back", k))}
      {[0, 1, 2, 3, 4, 5].map((k) => petal("front", k))}
      <circle r="9.2" fill={PN.navy} opacity="0.22" transform="translate(0.6 1.2)" />
      <g
        className={bloom ? "spring-heart" : undefined}
        style={bloom ? { animationDelay: `${delay}s` } : undefined}
      >
        <PnLogo size={17.6} />
        <path
          d="M-5.6 -5.4 A7.8 7.8 0 0 1 2.4 -7.4"
          stroke="white"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.35"
          fill="none"
        />
      </g>
    </g>
  )
}

/** PoliNetwork's flower on a stem with two leaves, the stem's foot at (0, 0) and the flower `tall` above. */
function PnStem({
  tall,
  bend,
  bloom,
  delay,
  head = 1,
}: {
  tall: number
  bend: number
  bloom: boolean
  delay: number
  head?: number
}) {
  const id = useSvgId("pn-stem")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={SP.leaf} />
          <stop offset="1" stopColor={SP.greenDeep} />
        </linearGradient>
      </defs>
      <path
        d={`M0 0 C${bend * 0.2} ${-tall * 0.4} ${bend} ${-tall * 0.6} ${bend} ${-tall}`}
        stroke={SP.green}
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M${r1(bend * 0.1)} ${r1(-tall * 0.2)} C-14 ${r1(-tall * 0.3)} -16 ${r1(-tall * 0.55)} -12 ${r1(-tall * 0.62)} C-8 ${r1(-tall * 0.5)} -2 ${r1(-tall * 0.36)} ${r1(bend * 0.1 + 1)} ${r1(-tall * 0.22)} Z`}
        fill={`url(#${id})`}
      />
      <path
        d={`M${r1(bend * 0.3)} ${r1(-tall * 0.38)} C14 ${r1(-tall * 0.46)} 16 ${r1(-tall * 0.68)} 12 ${r1(-tall * 0.76)} C9 ${r1(-tall * 0.62)} 4 ${r1(-tall * 0.5)} ${r1(bend * 0.3 - 1)} ${r1(-tall * 0.4)} Z`}
        fill={`url(#${id})`}
      />
      <g transform={`translate(${bend} ${-tall}) scale(${head})`}>
        <PnFlower bloom={bloom} delay={delay} />
      </g>
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** A falling petal, softly shaded, `size` px long. */
function FallingPetal({ size, pale }: { size: number; pale: boolean }) {
  return (
    <svg viewBox="-5 -10 10 11" width={size} height={size} aria-hidden overflow="visible">
      <path d={PETAL} fill={pale ? SP.petal : SP.pink} stroke={pale ? SP.blush : SP.rose} strokeWidth="0.4" />
      <path
        d="M0 -0.6 C-0.6 -3 -0.4 -5.4 0 -7"
        stroke={pale ? SP.pink : SP.rose}
        strokeWidth="0.7"
        opacity="0.7"
        fill="none"
      />
    </svg>
  )
}

function petals(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      left: r1(scatter(i, salt) * 100),
      pale: scatter(i, salt + 1) > 0.55,
      size: ([9, 12, 15][layer] as number) + Math.round(scatter(i, salt + 2) * 3),
      opacity: [0.6, 0.8, 0.95][layer] as number,
      duration: r1(([24, 18, 14][layer] as number) + scatter(i, salt + 3) * 6),
      delay: r1(-scatter(i, salt + 4) * 30),
      drift: Math.round((scatter(i, salt + 5) - 0.3) * 120),
      spin: Math.round(180 + scatter(i, salt + 6) * 360),
      fall,
    }
  })
}

const SCENE_PETALS = petals(14, 7, "calc(100svh + 2rem)")
const BOX_PETALS = petals(10, 31, "17rem")

function PetalFall({ items }: { items: ReturnType<typeof petals> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((petal, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          className="spring-fall absolute -top-5 block"
          style={
            {
              left: `${petal.left}%`,
              opacity: petal.opacity,
              animationDuration: `${petal.duration}s`,
              animationDelay: `${petal.delay}s`,
              "--drift": `${petal.drift}px`,
              "--spin": `${petal.spin}deg`,
              "--fall": petal.fall,
            } as CSSProperties
          }
        >
          <FallingPetal size={petal.size} pale={petal.pale} />
        </span>
      ))}
    </div>
  )
}

/** Where the blossoming trees stand: side, distance from the edge (px), height up the hills (%), size. */
const TREES = [
  { side: "left", at: 6, bottom: 60, width: 46, far: 50, leafy: false },
  { side: "left", at: 70, bottom: 64, width: 30, far: 55, leafy: true },
  { side: "right", at: 14, bottom: 62, width: 40, far: 50, leafy: true },
  { side: "right", at: 86, bottom: 66, width: 26, far: 55, leafy: false },
  { side: "left", at: -30, bottom: 26, width: 80, far: 0, leafy: false },
  { side: "right", at: -34, bottom: 22, width: 88, far: 0, leafy: false },
] as const

/** Flowers in the front meadow: across (%), up (%), size (px), kind. */
const MEADOW = Array.from({ length: 16 }, (_, i) => ({
  left: r1(4 + scatter(i, 61) * 92),
  bottom: r1(3 + scatter(i, 62) * 15),
  size: Math.round(9 + scatter(i, 63) * 7),
  tone: (scatter(i, 64) > 0.7 ? "lilac" : scatter(i, 64) < 0.3 ? "blue" : "white") as Bloom,
}))

/** PoliNetwork's flowers in the front meadow, swaying on their stems: across (%), up (%), width (px). */
const PN_MEADOW = [
  { left: "3%", bottom: "2%", width: 58, tall: 52, bend: 4, delay: 0.6, sway: 6.5 },
  { left: "calc(100% - 3.6rem)", bottom: "7%", width: 46, tall: 44, bend: -3, delay: 1.4, sway: 8 },
]

function Hills() {
  const back = useSvgId("spring-back")
  const middle = useSvgId("spring-middle")
  const front = useSvgId("spring-front")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[42svh] min-h-52">
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={back} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(90% 0.06 150)" />
            <stop offset="0.4" stopColor="oklch(88% 0.07 145)" />
          </linearGradient>
          <linearGradient id={middle} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(88% 0.12 130)" />
            <stop offset="0.45" stopColor="oklch(83% 0.13 135)" />
          </linearGradient>
        </defs>
        <path d="M0 100 C240 44 480 60 760 104 S1320 40 1600 86 V400 H0 Z" fill={`url(#${back})`} />
        <path
          d="M0 210 C280 146 620 166 900 206 S1420 144 1600 180 V400 H0 Z"
          fill={SP.greenDeep}
          opacity="0.08"
          transform="translate(0 -6)"
        />
        <path d="M0 210 C280 146 620 166 900 206 S1420 144 1600 180 V400 H0 Z" fill={`url(#${middle})`} />
      </svg>
      {TREES.filter((tree) => tree.far).map((tree) => (
        <TreeAt key={`${tree.side}${tree.at}`} {...tree} />
      ))}
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(86% 0.15 128)" />
            <stop offset="0.5" stopColor="oklch(80% 0.15 134)" />
            <stop offset="1" stopColor="oklch(74% 0.14 140)" />
          </linearGradient>
        </defs>
        <path
          d="M0 296 C300 232 660 250 960 286 S1420 236 1600 258 V400 H0 Z"
          fill={SP.greenDeep}
          opacity="0.1"
          transform="translate(0 -7)"
        />
        <path d="M0 296 C300 232 660 250 960 286 S1420 236 1600 258 V400 H0 Z" fill={`url(#${front})`} />
      </svg>
      {TREES.filter((tree) => !tree.far).map((tree) => (
        <TreeAt key={`${tree.side}${tree.at}`} {...tree} />
      ))}
      {MEADOW.map((flower) => (
        <svg
          aria-hidden
          key={`${flower.left}-${flower.bottom}`}
          viewBox="-6 -6 12 12"
          className="absolute"
          style={{ left: `${flower.left}%`, bottom: `${flower.bottom}%`, width: flower.size }}
        >
          <Daisy tone={flower.tone} />
        </svg>
      ))}
      {PN_MEADOW.map((flower) => (
        <svg
          aria-hidden
          key={flower.left}
          viewBox="-26 -80 52 82"
          className="absolute"
          style={{ left: flower.left, bottom: flower.bottom, width: flower.width }}
          overflow="visible"
        >
          <g className="spring-nod" style={{ animationDuration: `${flower.sway}s` }}>
            <PnStem tall={flower.tall} bend={flower.bend} bloom delay={flower.delay} />
          </g>
        </svg>
      ))}
    </div>
  )
}

function TreeAt({
  side,
  at,
  bottom,
  width,
  far,
  leafy,
}: {
  side: "left" | "right"
  at: number
  bottom: number
  width: number
  far: number
  leafy: boolean
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 80 90"
      className="absolute"
      style={{ [side]: at, bottom: `${bottom}%`, width, height: (width * 90) / 80 }}
    >
      <BloomTree far={far} leafy={leafy} />
    </svg>
  )
}

const FLIGHTS = [
  { left: "12%", top: "30%", width: 30, wing: "butter", delay: 0, duration: 22 },
  { left: "8%", top: "max(5rem, 12%)", width: 30, wing: "pn", delay: -9, duration: 26 },
] as const

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: SP.haze }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(34rem 22rem at 84% 6%, ${SP.sun}, transparent 70%), radial-gradient(30rem 18rem at 10% 40%, oklch(100% 0 0 / 0.6), transparent 70%), linear-gradient(to bottom, ${SP.sky} 0%, oklch(94% 0.03 200) 40%, ${SP.haze} 70%)`,
        }}
      >
        <Hills />
        {/* A cherry branch reaching in from the side, below the header. */}
        <svg
          aria-hidden
          viewBox="0 0 250 120"
          className="spring-sway absolute right-0 w-[min(62vw,300px)]"
          style={{ top: "max(4.5rem, 9svh)" }}
          overflow="visible"
        >
          <Branch />
        </svg>
        {FLIGHTS.map((flight) => (
          <div
            key={flight.left}
            className="spring-flutter absolute"
            style={{
              left: flight.left,
              top: flight.top,
              width: flight.width,
              animationDuration: `${flight.duration}s`,
              animationDelay: `${flight.delay}s`,
            }}
          >
            <svg aria-hidden viewBox="-18 -14 36 28" className="block w-full" overflow="visible">
              <Butterfly wing={flight.wing} />
            </svg>
          </div>
        ))}
        <PetalFall items={SCENE_PETALS} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

const HERO_PETALS = [
  { x: 92, y: 60, drift: 30, duration: 9, delay: -1, rot: 20 },
  { x: 130, y: 50, drift: 22, duration: 11, delay: -6, rot: -40 },
  { x: 170, y: 40, drift: 26, duration: 8.5, delay: -3.5, rot: 80 },
  { x: 60, y: 92, drift: 14, duration: 10, delay: -8, rot: 140 },
  { x: 150, y: 70, drift: 34, duration: 12, delay: -4, rot: -100 },
]

const HERO_TULIPS = [
  { x: 76, y: 118, tone: "lilac", height: 52, bend: 6, rot: -10 },
  { x: 160, y: 102, tone: "butter", height: 66, bend: -6, rot: 8 },
  { x: 92, y: 104, tone: "pink", height: 64, bend: 2, rot: -8 },
  { x: 184, y: 124, tone: "pink", height: 46, bend: -8, rot: 14 },
  { x: 142, y: 130, tone: "white", height: 38, bend: 4, rot: 6 },
] as const

const HERO_DAISIES: { x: number; y: number; s: number; tone?: Bloom }[] = [
  { x: 46, y: 172, s: 1.1 },
  { x: 62, y: 182, s: 0.9, tone: "blue" },
  { x: 204, y: 176, s: 1, tone: "blue" },
  { x: 218, y: 166, s: 0.8, tone: "lilac" },
  { x: 76, y: 164, s: 0.8, tone: "lilac" },
  { x: 188, y: 186, s: 0.9 },
  { x: 150, y: 188, s: 0.75, tone: "blue" },
]

function Hero() {
  const sky = useSvgId("hero-sky")
  const disk = useSvgId("hero-disk")
  const halo = useSvgId("hero-halo")
  const ground = useSvgId("hero-ground")
  const plinth = useSvgId("hero-plinth")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 206" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(84% 0.065 225)" />
            <stop offset="0.55" stopColor="oklch(92% 0.04 205)" />
            <stop offset="1" stopColor="oklch(96% 0.03 160)" />
          </linearGradient>
          <radialGradient id={halo}>
            <stop offset="0" stopColor="white" />
            <stop offset="0.3" stopColor={SP.sun} stopOpacity="0.9" />
            <stop offset="1" stopColor={SP.sun} stopOpacity="0" />
          </radialGradient>
          <clipPath id={disk}>
            <circle cx="130" cy="100" r="94" />
          </clipPath>
          <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(88% 0.15 128)" />
            <stop offset="0.5" stopColor="oklch(79% 0.16 135)" />
            <stop offset="1" stopColor="oklch(66% 0.15 142)" />
          </linearGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={SP.forest} stopOpacity="0.25" />
            <stop offset="1" stopColor={SP.forest} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="130" cy="198" rx="116" ry="8" fill={`url(#${plinth})`} />
        {/* A round window on a spring morning: sky, far hills with trees in flower, a cherry branch. */}
        <g clipPath={`url(#${disk})`}>
          <rect x="30" y="0" width="200" height="200" fill={`url(#${sky})`} />
          <circle cx="176" cy="54" r="40" fill={`url(#${halo})`} />
          <path
            d="M30 128 C66 108 104 112 136 122 C168 110 204 106 232 118 V200 H30 Z"
            fill="oklch(89% 0.07 148)"
          />
          <g transform="translate(46 98) scale(0.38)">
            <BloomTree far={45} />
          </g>
          <g transform="translate(70 104) scale(0.28)">
            <BloomTree leafy far={50} />
          </g>
          <g transform="translate(186 90) scale(0.42)">
            <BloomTree far={40} />
          </g>
          <g transform="translate(166 102) scale(0.26)">
            <BloomTree leafy far={55} />
          </g>
          <path
            d="M30 144 C70 130 110 136 144 140 C180 134 210 136 232 144 V200 H30 Z"
            fill="oklch(85% 0.11 135)"
          />
          <g transform="translate(0 6) scale(0.92)">
            <g className="spring-sway">
              <Branch />
            </g>
          </g>
        </g>
        <circle cx="130" cy="100" r="94" fill="none" stroke="white" strokeWidth="3" opacity="0.9" />
        {/* The bed of earth and grass the tulips grow from, wider than the window. */}
        <path
          d="M14 174 C26 156 70 148 130 148 C190 148 234 156 246 174 C248 189 206 199 130 199 C54 199 12 189 14 174 Z"
          fill={`url(#${ground})`}
        />
        <path
          d="M20 170 C36 158 72 153 104 152"
          stroke="white"
          strokeWidth="2"
          opacity="0.5"
          fill="none"
          strokeLinecap="round"
        />
        {HERO_TULIPS.map((tulip) => (
          <g key={tulip.x} transform={`translate(${tulip.x} ${tulip.y}) rotate(${tulip.rot})`}>
            <Tulip tone={tulip.tone} height={tulip.height} bend={tulip.bend} />
          </g>
        ))}
        {/* PoliNetwork's flower, tallest of the bed, opening petal by petal. */}
        <g transform="translate(124 170)">
          <g className="spring-nod" style={{ animationDuration: "7s" }}>
            <PnStem tall={92} bend={-4} bloom delay={0.3} head={1.4} />
          </g>
        </g>
        {/* Grass blades in front of the stems. */}
        <g stroke={SP.green} strokeWidth="1.6" strokeLinecap="round" fill="none">
          {[70, 82, 96, 108, 122, 136, 150, 162, 176, 190].map((x, i) => (
            <path key={x} d={`M${x} 166 q${i % 2 ? 3 : -3} -8 ${i % 2 ? 1 : -2} -${12 + (i % 3) * 3}`} />
          ))}
        </g>
        <g stroke={SP.sprout} strokeWidth="1.2" strokeLinecap="round" fill="none">
          {[76, 102, 130, 156, 184].map((x, i) => (
            <path key={x} d={`M${x} 168 q${i % 2 ? -2 : 2} -6 ${i % 2 ? -1 : 2} -10`} />
          ))}
        </g>
        {HERO_DAISIES.map((daisy) => (
          <g key={daisy.x} transform={`translate(${daisy.x} ${daisy.y}) scale(${daisy.s})`}>
            <Daisy tone={daisy.tone} />
          </g>
        ))}
        <g transform="translate(222 120)">
          <g className="spring-hover">
            <g transform="rotate(-18) scale(0.9)">
              <Butterfly />
            </g>
          </g>
        </g>
        {HERO_PETALS.map((petal) => (
          <g key={petal.x} transform={`translate(${petal.x} ${petal.y})`}>
            <g
              className="spring-petal"
              style={
                {
                  animationDuration: `${petal.duration}s`,
                  animationDelay: `${petal.delay}s`,
                  "--drift": `${petal.drift}px`,
                } as CSSProperties
              }
            >
              <path
                d={PETAL}
                transform={`rotate(${petal.rot}) scale(0.6)`}
                fill={SP.pink}
                stroke={SP.rose}
                strokeWidth="0.5"
              />
            </g>
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A little crown of blossoms and leaves, for the piggy bank and friends. */
function Topper() {
  const id = useSvgId("spring-crown")
  return (
    <g>
      <BlossomDefs id={id} />
      <path
        d="M-13 1 C-8 -4 8 -4 13 1"
        stroke={SP.greenDeep}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <Leaf id={id} x={-12} y={0} s={0.7} rot={-70} />
      <Leaf id={id} x={12} y={0} s={0.7} rot={70} />
      <Leaf id={id} x={-4} y={-3} s={0.6} rot={-20} />
      <Leaf id={id} x={4} y={-3} s={0.6} rot={20} />
      <Bud id={id} x={-13} y={-2} s={0.7} rot={-40} />
      <Bud id={id} x={13} y={-2} s={0.7} rot={40} />
      <Blossom id={id} x={-8} y={-5.5} s={0.78} rot={-10} tilt={0.9} pale />
      <Blossom id={id} x={8} y={-5.5} s={0.78} rot={20} tilt={0.9} pale />
      <g transform="translate(0 -10) scale(0.36)">
        <PnFlower />
      </g>
    </g>
  )
}

function Particles() {
  return <PetalFall items={BOX_PETALS} />
}

/** Diagonal stripes, 22.6px along the bar so the sliding loops. */
const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px)`
const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const springLook: Look = {
  id: "spring",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: BLOSSOM,
  colors: {
    light: SP.leaf,
    main: SP.green,
    deep: SP.greenDeep,
    accent: SP.pink,
    accentDeep: SP.rose,
    accentInk: SP.forest,
    ink: "oklch(38% 0.09 152)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: SP.greenDeep, text: SP.white },
      { fill: SP.blush, text: SP.forest },
      // A shade deeper than `green`, so the small white names read well (4.5:1).
      { fill: "oklch(52% 0.14 145)", text: SP.white },
      { fill: SP.butter, text: SP.forest },
      { fill: PN.blue, text: SP.white },
      { fill: SP.mint, text: SP.forest },
    ],
    mine: { fill: SP.pink, text: SP.forest },
    rim: SP.forest,
    seam: SP.white,
    bulbs: [SP.white, SP.pink, SP.butter, SP.sprout],
  },
  confetti: [SP.pink, SP.rose, SP.leaf, SP.butter, PN.blue, SP.white, SP.petal],
  bars: {
    mine: stripes(SP.green, "oklch(70% 0.15 138)"),
    other: stripes(SP.blush, mix(SP.blush, SP.pink, 50)),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen("oklch(55% 0.14 140)", SP.greenDeep), text: SP.white },
    weak: { fill: sheen(SP.petal, SP.blush), text: SP.forest },
    mine: { fill: sheen(mix(SP.butter, "white", 40), SP.butter), text: SP.forest },
    cap: null,
  },
  podium: [
    { fill: sheen("oklch(55% 0.14 140)", SP.greenDeep), text: SP.white },
    { fill: sheen(SP.blush, SP.pink), text: SP.forest },
    { fill: sheen(mix(SP.butter, "white", 40), SP.butter), text: SP.forest },
  ],
  Hero,
  Topper,
  Particles,
}
