import { useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./against-violence.css"

/**
 * Giornata internazionale per l'eliminazione della violenza contro le donne (25 November): a day
 * of awareness, not a feast. Late-autumn afternoon in a Milanese piazza, warm stone lit low and
 * orange (the UN's "Orange the World"), and the two Italian symbols drawn with restraint: a red
 * bench under the portico, and a row of empty red shoes standing on the pink granite of the
 * pavement. Red is kept for those two things; everything else is warm and quiet.
 *
 * PoliNetwork takes part the way an association does: a small enamel plaque on its own post
 * beside the bench (as real red benches have), carrying the logo, with an orange ribbon tied round
 * the post; and, at the end of the row of shoes, a posy of orange roses laid on the stones, its
 * ribbon pinned with the small logo. Never on the bench or the shoes themselves.
 * No hat on the piggy bank, nothing falling, no confetti or sparks on a win (`quiet`).
 */

const AV = {
  linen: "oklch(97.6% 0.007 70)",
  sand: "oklch(94% 0.013 66)",
  dusk: "oklch(90% 0.018 60)",
  stucco: "oklch(91% 0.034 74)",
  stuccoShade: "oklch(85% 0.04 66)",
  stuccoDeep: "oklch(70% 0.04 56)",
  granite: "oklch(86% 0.02 38)",
  graniteDeep: "oklch(74% 0.024 34)",
  joint: "oklch(56% 0.02 40)",
  ink: "oklch(28% 0.026 32)",
  red: "oklch(52% 0.185 25)",
  redLight: "oklch(64% 0.18 27)",
  redGloss: "oklch(80% 0.09 30)",
  redDeep: "oklch(38% 0.14 23)",
  redDark: "oklch(29% 0.09 22)",
  orange: "oklch(76% 0.135 55)",
  orangeLight: "oklch(88% 0.08 65)",
  orangeDeep: "oklch(62% 0.15 45)",
  glow: "oklch(86% 0.1 62)",
  iron: "oklch(27% 0.012 40)",
  ironLight: "oklch(48% 0.014 45)",
  enamel: "oklch(97% 0.012 85)",
  leaf: "oklch(72% 0.12 72)",
  leafDeep: "oklch(60% 0.11 55)",
  leafRust: "oklch(55% 0.11 45)",
  paper: "oklch(94% 0.02 80)",
  paperShade: "oklch(84% 0.03 72)",
  stem: "oklch(46% 0.07 135)",
}

/**
 * The theme's symbol, in a 0 0 20 20 box: the looped awareness ribbon. Its loop is cut out, and
 * every outer piece winds the same way so the crossing stays solid.
 */
const RIBBON =
  "M10 1 C6.2 1 5.4 5.4 7.4 8.6 L10 11.6 L12.6 8.6 C14.6 5.4 13.8 1 10 1 Z " +
  "M10 3.4 C11.8 3.4 12.2 5.6 11 7.6 L10 8.9 L9 7.6 C7.8 5.6 8.2 3.4 10 3.4 Z " +
  "M3.6 17.2 L5.8 18.5 L14.2 9.4 L12.4 8.2 Z " +
  "M7.6 8.2 L5.8 9.4 L14.2 18.5 L16.4 17.2 Z"

/** Deterministic pseudo-random numbers, so things look laid by hand but never move. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}
const r1 = (value: number) => Math.round(value * 10) / 10

// ---- red shoes -----------------------------------------------------------------------------

/**
 * Four kinds of shoe seen from the side, the toe to the left, the sole on y = 0 and about 30 long:
 * the body, the opening seen from a little above, and the sole's edge.
 */
const SHOES = {
  pump: {
    body: "M-15 0 C-15.6 -3.2 -13 -5.2 -9 -5.6 L-3 -6.4 C1 -6.2 6 -9 10.6 -12.4 C13.4 -13.6 14.6 -12.8 14.4 -11.4 L14 -7.6 L13.5 0 L12.4 0 C12.2 -3 11.6 -5.6 9.6 -7 C5 -6 1 -2.2 -3 -0.6 L-13 -0.2 Z",
    opening: "M-3.6 -6.4 C0 -8.6 8 -12.4 13 -13.3 C13.8 -13.1 13.6 -12.5 13 -12.2 C7 -9.8 1 -6.8 -3.6 -6.4 Z",
    sole: "M-15 0 L-13 -0.2 L-3 -0.6 C1 -2.2 5 -6 9.6 -7",
    gloss: "M-13.4 -3.4 C-11.6 -4.8 -8.6 -5.1 -5.4 -5.6",
  },
  block: {
    body: "M-15 0 C-15.6 -3.2 -13 -5.2 -9 -5.6 L-3 -6.4 C1 -6.2 6 -8.2 10.8 -10.4 C13.2 -10.8 14.4 -10.2 14.4 -9 L14 -5.6 L13.8 0 L10.6 0 L10.2 -4.6 C6 -4.6 1 -1.6 -3 -0.6 L-13 -0.2 Z",
    opening:
      "M-3.6 -6.4 C0 -8.2 7 -10.6 12.6 -11 C13.4 -10.8 13.2 -10.3 12.6 -10.2 C7 -9.2 1 -6.6 -3.6 -6.4 Z",
    sole: "M-15 0 L-13 -0.2 L-3 -0.6 C1 -1.6 6 -4.6 10.2 -4.6",
    gloss: "M-13.4 -3.4 C-11.6 -4.8 -8.6 -5.1 -5.4 -5.6",
  },
  flat: {
    body: "M-14.4 0 C-15 -3 -12.4 -4.6 -8.4 -4.8 L-2.4 -5.2 C2 -4.6 7 -5.6 11.4 -6.4 C13.6 -6.6 14.6 -5 14.2 -2.4 L13.8 0 Z",
    opening: "M-2.8 -5.2 C2 -6.2 8 -7 12 -7 C13 -6.8 12.8 -6.4 12 -6.2 C7 -5.8 2 -5 -2.8 -5.2 Z",
    sole: "M-14.4 0 H13.8",
    gloss: "M-12.8 -3 C-11 -4.2 -8 -4.5 -5 -4.8",
  },
  boot: {
    body: "M-15 0 C-15.6 -3.2 -13 -5.4 -9 -6 C-5 -6.6 -2 -8 -0.6 -12 L0.2 -19 L12.8 -19.6 C13.6 -14 14.2 -9 14.2 -6 L13.8 0 L10.6 0 L10.4 -4 C6 -3.8 1 -1.4 -3 -0.6 L-13 -0.2 Z",
    opening: "M0.2 -19 C3 -20.8 10 -21.2 12.8 -19.6 C10 -18.4 3 -18 0.2 -19 Z",
    sole: "M-15 0 L-13 -0.2 L-3 -0.6 C1 -1.4 6 -3.8 10.4 -4",
    gloss: "M-13.4 -3.6 C-11.4 -5 -8 -5.6 -4.6 -7",
  },
} as const
type ShoeKind = keyof typeof SHOES

function useShoePaint() {
  return { body: useSvgId("shoe"), far: useSvgId("shoe-far") }
}

function ShoeDefs({ ids }: { ids: ReturnType<typeof useShoePaint> }) {
  return (
    <>
      {/* Patent red, lit from above and the left. */}
      <linearGradient id={ids.body} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor={AV.redLight} />
        <stop offset="0.55" stopColor={AV.red} />
        <stop offset="1" stopColor={AV.redDeep} />
      </linearGradient>
      <linearGradient id={ids.far} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor={AV.red} />
        <stop offset="1" stopColor={AV.redDark} />
      </linearGradient>
    </>
  )
}

function Shoe({ kind, paint, far }: { kind: ShoeKind; paint: string; far?: boolean }) {
  const shoe = SHOES[kind]
  return (
    <g>
      <path d={shoe.body} fill={`url(#${paint})`} />
      <path d={shoe.opening} fill={AV.redDark} />
      <path d={shoe.sole} stroke={AV.redDark} strokeWidth="0.9" fill="none" strokeLinecap="round" />
      {!far && (
        <path
          d={shoe.gloss}
          stroke={AV.redGloss}
          strokeOpacity="0.75"
          strokeWidth="0.8"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {kind === "flat" && <ellipse cx="-3" cy="-5.1" rx="1.6" ry="0.8" fill={AV.redDark} />}
    </g>
  )
}

/** A pair, standing side by side at (x, y), the far shoe a little behind; its shadow falls right. */
function Pair({
  ids,
  kind,
  x,
  y,
  scale,
}: {
  ids: ReturnType<typeof useShoePaint>
  kind: ShoeKind
  x: number
  y: number
  scale: number
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M-14 0.6 C-6 -1.2 14 -1.6 24 -1 C26 0.6 20 3.2 8 3.4 C-2 3.4 -14 2.6 -14 0.6 Z"
        fill={AV.joint}
        opacity="0.32"
      />
      <g transform="translate(6.4 -3.4)">
        <Shoe kind={kind} paint={ids.far} far />
      </g>
      <Shoe kind={kind} paint={ids.body} />
    </g>
  )
}

// ---- small things: a fallen plane leaf, PoliNetwork's posy -----------------------------------

/** A plane-tree leaf, five pointed lobes, about 11 across, its stalk at the bottom. */
const PLANE_LEAF =
  "M0 5 L0.4 2.4 C2 3 3.6 2.4 4.2 1.6 C3.2 1.2 2.6 0.6 2.8 -0.2 C4.2 0 5.4 -0.8 5.6 -2 C4.2 -2 3.2 -2.4 2.8 -3.2 C2.2 -4.2 1.4 -5 0 -5.6 C-1.4 -5 -2.2 -4.2 -2.8 -3.2 C-3.2 -2.4 -4.2 -2 -5.6 -2 C-5.4 -0.8 -4.2 0 -2.8 -0.2 C-2.6 0.6 -3.2 1.2 -4.2 1.6 C-3.6 2.4 -2 3 -0.4 2.4 Z"

function Leaf({
  x,
  y,
  angle,
  scale,
  ink,
}: {
  x: number
  y: number
  angle: number
  scale: number
  ink: string
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale} ${r1(scale * 0.55)})`}>
      <path d={PLANE_LEAF} fill={ink} />
      <path
        d="M0 4.6 V-4.4 M0 1 L3.6 -1.4 M0 1 L-3.6 -1.4"
        stroke={AV.leafDeep}
        strokeWidth="0.35"
        strokeOpacity="0.7"
        fill="none"
      />
    </g>
  )
}

/**
 * An orange rosebud lying on its side, its head to the left of (0, 0) and its sepals at (0, 0):
 * the cup of outer petals, the furled ones inside, and the edges catching the light. About 8 long.
 */
function OrangeBud({ x, y, angle = 0, scale = 1 }: { x: number; y: number; angle?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path
        d="M-7.6 -0.4 C-8 -2.6 -6.4 -4 -4.4 -3.8 L-3.4 0 L-4.4 3.6 C-6.4 3.6 -7.8 2 -7.6 -0.4 Z"
        fill={AV.orangeDeep}
      />
      <path
        d="M-0.6 0 C-0.6 -3.2 -2.6 -4.6 -5 -4.4 C-7 -4.2 -7.4 -2.4 -6.2 -1.2 C-7.4 0.4 -6.8 3.2 -4.8 3.8 C-2.4 4.4 -0.6 3 -0.6 0 Z"
        fill={AV.orange}
      />
      <path
        d="M-6.2 -1.2 C-4.6 -2.2 -3 -1.6 -2.4 0.2 M-5.2 2.6 C-4 1.4 -2.8 1.4 -1.8 2.2"
        stroke={AV.redDeep}
        strokeOpacity="0.6"
        strokeWidth="0.55"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-4.8 -4.2 C-6.6 -4 -7.2 -2.8 -6.6 -1.8"
        stroke={AV.orangeLight}
        strokeWidth="0.6"
        strokeLinecap="round"
        fill="none"
      />
      {/* Sepals and the start of the stem. */}
      <path d="M0.4 0 L-2.4 -3 L-0.8 -0.6 L-2.6 2.6 Z" fill={AV.stem} />
      <path d="M0 0 H3" stroke={AV.stem} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/**
 * The posy PoliNetwork lays at the end of the row: three orange rosebuds in cream paper, lying
 * with the flowers to the left, tied with a navy ribbon pinned by the small logo. About 36 long.
 */
function Posy({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="3" cy="1.2" rx="20" ry="2.6" fill={AV.joint} opacity="0.3" />
      {/* Stems out of the narrow end, the back of the paper, the buds, then the front of the paper. */}
      <path
        d="M10 -2 L22 -1.2 M10 -3.2 L21 -4.4 M10 -0.8 L20.4 1"
        stroke={AV.stem}
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path d="M-11 -10.6 C-9 -9 -12 -7 -10.6 -5.6 L12 -3.6 L12 -0.4 L-10 1.4 Z" fill={AV.paperShade} />
      <path d="M-4 -6 C-8 -10 -12 -10.4 -14.6 -9 C-12 -7.4 -8 -6.6 -4 -6 Z" fill={AV.stem} />
      <path d="M-4 -1 C-8 2.6 -11 4 -13.6 3.6 C-11.6 1.6 -8 -0.4 -4 -1 Z" fill="oklch(56% 0.07 135)" />
      <OrangeBud x={-6} y={-6.6} angle={-12} scale={1.1} />
      <OrangeBud x={-7.4} y={-1.6} angle={4} scale={1.15} />
      <OrangeBud x={-3} y={-3.6} angle={-4} />
      <path
        d="M-6 -6.4 C-7.6 -4.4 -5.6 -2.6 -7.4 -0.4 C-6.2 0.4 -7.4 1.4 -6.6 2.2 L12 -1.4 L12 -3.6 Z"
        fill={AV.paper}
      />
      <path d="M-6 -6.4 L12 -3.6" stroke="white" strokeOpacity="0.85" strokeWidth="0.5" />
      <path d="M-2 0.6 L12 -1.4" stroke={AV.paperShade} strokeWidth="0.5" />
      {/* The ribbon round the neck, its tails, and the pin. */}
      <path d="M7.6 -4.2 L9.6 -3.9 L9.6 -1.2 L7.6 -0.8 Z" fill={PN.navy} />
      <path d="M8.6 -1.6 C10 1 12 3 14.6 3.8 L13.6 2.2 L15.6 1.8 C13 1 11 -0.2 9.4 -2 Z" fill={PN.blue} />
      <PnLogo x={8.6} y={-2.4} size={6} rim={PN.navy} dotted={false} />
    </g>
  )
}

// ---- the scene -----------------------------------------------------------------------------

/**
 * Milan's pavement of pink granite slabs, row by row, the rows growing towards the viewer and
 * their joints running away to a point far behind the page; on it, a row of empty red shoes of
 * every kind, and the posy at its end.
 */
const WIDTH = 460
const ROW_HEIGHTS = [12, 15, 19, 24, 31]
const ROW_TOPS = ROW_HEIGHTS.map((_, row) => ROW_HEIGHTS.slice(0, row).reduce((a, b) => a + b, 0))
const HEIGHT = ROW_HEIGHTS.reduce((a, b) => a + b, 0)
const VANISH = { x: 230, y: -150 }
/** Where a joint that meets the bottom edge at `xb` crosses height y. */
const along = (xb: number, y: number) =>
  r1(VANISH.x + ((xb - VANISH.x) * (y - VANISH.y)) / (HEIGHT - VANISH.y))
const SLAB = 64
const SLABS = ROW_HEIGHTS.flatMap((size, row) => {
  const top = (ROW_TOPS[row] as number) + 0.7
  const bottom = (ROW_TOPS[row] as number) + size - 0.7
  const shift = row % 2 ? SLAB / 2 : 0
  return Array.from({ length: 13 }, (_, col) => {
    const n = row * 100 + col
    const a = VANISH.x + (col - 6) * SLAB + shift + 1
    const b = a + SLAB - 2
    return {
      id: `${row}-${col}`,
      d: `M${along(a, top)} ${r1(top)} L${along(b, top)} ${r1(top)} L${along(b, bottom)} ${r1(bottom)} L${along(a, bottom)} ${r1(bottom)} Z`,
      edge: `M${along(a, top) + 0.6} ${r1(top + 0.5)} H${along(b, top) - 0.6}`,
      shade: r1(scatter(n, 6) * 0.18),
    }
  })
})
const ROW_KINDS: ShoeKind[] = ["pump", "flat", "boot", "block", "pump", "flat", "block"]
const SCENE_PAIRS = ROW_KINDS.map((kind, i) => ({
  kind,
  x: 108 + i * 32 + r1((scatter(i, 8) - 0.5) * 3),
  y: r1(44 + (scatter(i, 9) - 0.5) * 2),
}))

function Pavement() {
  const face = useSvgId("slab")
  const fade = useSvgId("fade")
  const warm = useSvgId("warm")
  const shoe = useShoePaint()
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className="block h-full w-full"
      overflow="visible"
    >
      <defs>
        <linearGradient id={face} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor={AV.granite} />
          <stop offset="1" stopColor={AV.graniteDeep} />
        </linearGradient>
        {/* The pavement melts into the page at the top, so it reads as ground, not a strip. */}
        <linearGradient id={fade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={AV.dusk} />
          <stop offset="0.4" stopColor={AV.dusk} stopOpacity="0" />
        </linearGradient>
        {/* The low orange sun warming the stones round the shoes. */}
        <radialGradient id={warm}>
          <stop offset="0" stopColor={AV.glow} stopOpacity="0.5" />
          <stop offset="1" stopColor={AV.glow} stopOpacity="0" />
        </radialGradient>
        <ShoeDefs ids={shoe} />
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill={AV.joint} />
      {SLABS.map((slab) => (
        <g key={slab.id}>
          <path d={slab.d} fill={`url(#${face})`} />
          {slab.shade > 0.02 && <path d={slab.d} fill={AV.joint} opacity={slab.shade} />}
          <path d={slab.edge} stroke="white" strokeOpacity="0.4" strokeWidth="0.5" />
        </g>
      ))}
      <rect width={WIDTH} height={HEIGHT} fill={`url(#${fade})`} />
      <ellipse className="av-glow" cx="230" cy="42" rx="160" ry="26" fill={`url(#${warm})`} />
      {SCENE_PAIRS.map((pair) => (
        <Pair key={pair.x} ids={shoe} kind={pair.kind} x={pair.x} y={pair.y} scale={0.78} />
      ))}
      <Posy x={338} y={46} scale={1.2} />
    </svg>
  )
}

/** Bare plane-tree branches, their shadow thrown faintly on the page by the low sun. */
function BranchShadow() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 160"
      className="absolute -top-4 -right-6 w-[min(70vw,22rem)]"
      fill="none"
    >
      <g stroke={AV.stuccoDeep} strokeLinecap="round" opacity="0.09">
        <path d="M210 6 C170 22 140 30 96 60 C70 78 52 92 30 124" strokeWidth="5" />
        <path d="M150 28 C140 50 136 70 140 96" strokeWidth="3" />
        <path d="M118 46 C100 40 84 30 70 12" strokeWidth="2.6" />
        <path d="M78 74 C62 70 46 74 28 86" strokeWidth="2.2" />
        <path d="M58 98 C56 112 60 128 70 146" strokeWidth="1.8" />
        <path d="M140 72 C152 82 168 86 186 84" strokeWidth="1.6" />
        <path d="M86 30 C80 20 82 10 90 2" strokeWidth="1.4" />
        <path d="M44 106 C34 108 24 116 18 126" strokeWidth="1.2" />
      </g>
    </svg>
  )
}

function Scene() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-white">
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: [
            // The low November sun from the upper left, orange at its heart.
            "radial-gradient(38rem 26rem at 8% 6%, oklch(90% 0.075 62 / 0.62), transparent 68%)",
            "linear-gradient(118deg, transparent 22%, oklch(100% 0 0 / 0.45) 32%, transparent 42%)",
            "radial-gradient(44rem 28rem at 55% 26%, oklch(100% 0 0 / 0.75), transparent 70%)",
            // Warmth gathering near the ground, where the shoes stand.
            "radial-gradient(36rem 18rem at 50% 100%, oklch(88% 0.06 55 / 0.5), transparent 70%)",
            `linear-gradient(to bottom, ${AV.linen} 0%, ${AV.sand} 62%, ${AV.dusk} 100%)`,
          ].join(", "),
        }}
      >
        <BranchShadow />
        <div className="absolute inset-x-0 bottom-0 h-[max(16svh,6.5rem)]">
          <Pavement />
        </div>
      </div>
    </div>
  )
}

// ---- the waiting picture -------------------------------------------------------------------

/** One red slat of the bench, from x0 to x1, its top at y, `h` thick, with its lit top edge. */
function Slat({
  ids,
  x0,
  x1,
  y,
  h,
}: {
  ids: { slat: string }
  x0: number
  x1: number
  y: number
  h: number
}) {
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={h} rx="0.8" fill={`url(#${ids.slat})`} />
      <path
        d={`M${x0 + 1} ${y + 0.5} H${x1 - 1}`}
        stroke={AV.redGloss}
        strokeOpacity="0.6"
        strokeWidth="0.7"
      />
      <path
        d={`M${x0 + 1} ${y + h - 0.4} H${x1 - 1}`}
        stroke={AV.redDark}
        strokeOpacity="0.5"
        strokeWidth="0.6"
      />
    </g>
  )
}

/**
 * One cast-iron side of the bench at x, mirrored for the right one: the back part (the upright
 * holding the backrest, and the far leg) sits behind the slats, the front part (front leg and the
 * armrest curling into a scroll) before them.
 */
function BenchSide({ x, flip, part }: { x: number; flip: boolean; part: "back" | "front" }) {
  const s = flip ? -1 : 1
  return (
    <g
      transform={`translate(${x} 0) scale(${s} 1)`}
      stroke={AV.iron}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      {part === "back" ? (
        <>
          <path d="M5 140 L7 176" strokeWidth="3" stroke={AV.ironLight} />
          <path d="M3 96 C4 112 4.4 128 5 141" strokeWidth="3" />
        </>
      ) : (
        <>
          <path d="M1 150 C0 162 -0.6 174 -1.2 185 L-4.4 186.4" strokeWidth="3.4" />
          <path d="M3.4 118 C1 120 -1.8 124 -2 130 C-2.2 136 0 142 1 150" strokeWidth="2.6" />
          <path d="M-2 130 C-6 130 -7 126 -5 124 C-3.4 122.6 -1.4 124 -2.4 125.8" strokeWidth="1.6" />
          <path d="M2 124 C1 128 1 132 1.6 136" stroke={AV.ironLight} strokeWidth="0.7" />
        </>
      )}
    </g>
  )
}

/**
 * The piazza at the end of the afternoon: a portico fading into the page, a red bench on the
 * granite, a pair of red shoes before it, and PoliNetwork's plaque on its post beside it.
 */
function Hero() {
  const wall = useSvgId("wall")
  const arch = useSvgId("arch")
  const fadeFill = useSvgId("fade-fill")
  const fadeMask = useSvgId("fade-mask")
  const ground = useSvgId("ground")
  const groundMask = useSvgId("ground-mask")
  const groundFill = useSvgId("ground-fill")
  const sun = useSvgId("sun")
  const slat = useSvgId("slat")
  const shadow = useSvgId("shadow")
  const shoe = useShoePaint()
  const arches = [40, 150, 260]
  // Joints of the slabs converging towards a point far behind the bench.
  const rays = [-60, -10, 40, 90, 140, 190, 240, 290, 340, 390]
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-72 max-w-full">
      <svg aria-hidden viewBox="0 0 300 212" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={wall} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AV.stucco} />
            <stop offset="1" stopColor={AV.stuccoShade} />
          </linearGradient>
          <linearGradient id={arch} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(62% 0.04 52)" />
            <stop offset="0.6" stopColor={AV.stuccoDeep} />
            <stop offset="1" stopColor={AV.stuccoShade} />
          </linearGradient>
          {/* The portico dissolves into the page at its top and sides. */}
          <radialGradient
            id={fadeFill}
            gradientUnits="userSpaceOnUse"
            cx="150"
            cy="160"
            r="170"
            gradientTransform="translate(150 160) scale(1 0.95) translate(-150 -160)"
          >
            <stop offset="0.45" stopColor="white" />
            <stop offset="0.97" stopColor="black" />
          </radialGradient>
          <mask id={fadeMask} maskContentUnits="userSpaceOnUse">
            <rect x="-20" y="-10" width="340" height="170" fill={`url(#${fadeFill})`} />
          </mask>
          <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AV.granite} />
            <stop offset="1" stopColor={AV.graniteDeep} />
          </linearGradient>
          <radialGradient
            id={groundFill}
            gradientUnits="userSpaceOnUse"
            cx="150"
            cy="168"
            r="168"
            gradientTransform="translate(150 168) scale(1 0.32) translate(-150 -168)"
          >
            <stop offset="0.5" stopColor="white" />
            <stop offset="0.97" stopColor="black" />
          </radialGradient>
          <mask id={groundMask} maskContentUnits="userSpaceOnUse">
            <rect x="-20" y="150" width="340" height="64" fill={`url(#${groundFill})`} />
          </mask>
          <radialGradient id={sun}>
            <stop offset="0" stopColor={AV.glow} stopOpacity="0.75" />
            <stop offset="0.45" stopColor={AV.glow} stopOpacity="0.25" />
            <stop offset="1" stopColor={AV.glow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={slat} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AV.redLight} />
            <stop offset="0.5" stopColor={AV.red} />
            <stop offset="1" stopColor={AV.redDeep} />
          </linearGradient>
          <linearGradient id={shadow} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0" stopColor={AV.joint} stopOpacity="0.4" />
            <stop offset="1" stopColor={AV.joint} stopOpacity="0" />
          </linearGradient>
          <ShoeDefs ids={shoe} />
        </defs>

        {/* The portico behind: a wall of warm stucco opened by three round arches. */}
        <g mask={`url(#${fadeMask})`}>
          <rect x="-20" y="-10" width="340" height="164" fill={`url(#${wall})`} />
          {arches.map((cx) => (
            <g key={cx}>
              <path d={`M${cx - 36} 154 V62 A36 36 0 0 1 ${cx + 36} 62 V154 Z`} fill={`url(#${arch})`} />
              {/* The vault's shadow inside the arch, and the impost blocks it springs from. */}
              <path
                d={`M${cx - 36} 62 A36 36 0 0 1 ${cx + 36} 62 V70 A36 30 0 0 0 ${cx - 36} 70 Z`}
                fill="oklch(52% 0.04 50)"
                opacity="0.35"
              />
              <rect x={cx - 41} y="58" width="9" height="4" fill={AV.stucco} />
              <rect x={cx + 32} y="58" width="9" height="4" fill={AV.stucco} />
              <path
                d={`M${cx - 3} 24.6 H${cx + 3} L${cx + 2.2} 32 H${cx - 2.2} Z`}
                fill={AV.stucco}
                stroke={AV.stuccoDeep}
                strokeOpacity="0.4"
                strokeWidth="0.5"
              />
              <path
                d={`M${cx - 36} 62 A36 36 0 0 1 ${cx + 36} 62`}
                stroke="white"
                strokeOpacity="0.6"
                strokeWidth="1.2"
                fill="none"
              />
              <path
                d={`M${cx - 40} 62 A40 40 0 0 1 ${cx + 40} 62`}
                stroke={AV.stuccoDeep}
                strokeOpacity="0.35"
                strokeWidth="0.8"
                fill="none"
              />
              {/* The light through the arch, falling inside on its right. */}
              <path
                d={`M${cx + 6} 154 L${cx + 36} 154 V70 C${cx + 26} 96 ${cx + 14} 124 ${cx + 6} 154 Z`}
                fill={AV.orangeLight}
                opacity="0.35"
              />
            </g>
          ))}
          <path d="M-20 18 H320" stroke={AV.stuccoDeep} strokeOpacity="0.35" strokeWidth="1" />
          <path d="M-20 20 H320" stroke="white" strokeOpacity="0.6" strokeWidth="0.8" />
        </g>
        {/* The low sun from the upper left. */}
        <ellipse className="av-glow" cx="70" cy="70" rx="150" ry="110" fill={`url(#${sun})`} />

        {/* The pavement: pink granite slabs whose joints run away towards the portico. */}
        <g mask={`url(#${groundMask})`}>
          <rect x="-20" y="152" width="340" height="62" fill={`url(#${ground})`} />
          <g stroke={AV.joint} strokeOpacity="0.45" strokeWidth="0.6">
            {[158, 167, 179, 195].map((y) => (
              <path key={y} d={`M-20 ${y} H320`} />
            ))}
            {rays.map((xb) => (
              <path key={xb} d={`M${r1(150 + (xb - 150) * 0.55)} 152 L${xb} 214`} />
            ))}
          </g>
          <path d="M-20 152.6 H320" stroke="white" strokeOpacity="0.5" strokeWidth="0.8" />
        </g>

        {/* The bench's long shadow, thrown right by the low sun. */}
        <path d="M74 186 L190 186 L252 202 L132 204 Z" fill={`url(#${shadow})`} />
        <path d="M70 177 L192 177 L200 186 L72 186 Z" fill={AV.joint} opacity="0.12" />

        {/* The red bench: backrest slats, iron sides, then the seat slats in front. */}
        <BenchSide x={72} flip={false} part="back" />
        <BenchSide x={190} flip part="back" />
        <Slat ids={{ slat }} x0={66} x1={196} y={100} h={8} />
        <Slat ids={{ slat }} x0={66} x1={196} y={111} h={8} />
        <Slat ids={{ slat }} x0={66} x1={196} y={122} h={8} />
        <path d="M130 150 L130 182 M126 183 H134" stroke={AV.iron} strokeWidth="2.6" strokeLinecap="round" />
        <BenchSide x={72} flip={false} part="front" />
        <BenchSide x={190} flip part="front" />
        <path d="M64 140 H198 L199.6 142.4 H62.4 Z" fill={AV.redDeep} />
        <path d="M63 142.6 H199 L200.4 145.4 H61.6 Z" fill={AV.red} />
        <path d="M61.6 145.8 H200.4 L201.4 149.4 H60.6 Z" fill={AV.redLight} />
        <rect x="60.6" y="149.4" width="140.8" height="3.4" rx="0.6" fill={AV.redDeep} />
        <path d="M62 146.2 H200" stroke={AV.redGloss} strokeOpacity="0.7" strokeWidth="0.6" />

        {/* A plane leaf fallen on the seat, and others on the stones. */}
        <Leaf x={164} y={145} angle={24} scale={0.9} ink={AV.leaf} />
        <Leaf x={44} y={196} angle={-30} scale={1.1} ink={AV.leafDeep} />
        <Leaf x={182} y={204} angle={60} scale={1} ink={AV.leaf} />
        <Leaf x={276} y={188} angle={-10} scale={0.9} ink={AV.leafRust} />

        {/* A pair of red shoes left before the bench. */}
        <Pair ids={shoe} kind="pump" x={100} y={199} scale={1.45} />

        {/* PoliNetwork's plaque on its own post beside the bench, an orange ribbon tied round it. */}
        <ellipse cx="244" cy="197" rx="9" ry="2" fill={AV.joint} opacity="0.3" />
        <path
          d="M244 196 L268 202"
          stroke={AV.joint}
          strokeOpacity="0.25"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <rect x="242.6" y="124" width="2.8" height="72" rx="1" fill={AV.iron} />
        <path d="M243.4 126 V194" stroke={AV.ironLight} strokeWidth="0.6" />
        <rect x="226" y="108" width="36" height="24" rx="2.4" fill={PN.navy} />
        <rect x="227.2" y="109.2" width="33.6" height="21.6" rx="1.6" fill={AV.enamel} />
        <path d="M228 110.6 H260" stroke="white" strokeWidth="0.8" />
        <PnLogo x={236} y={120} size={13} rim={PN.navy} />
        {[115, 119, 123, 127].map((y, index) => (
          <rect
            key={y}
            x="246"
            y={y - 0.5}
            width={index === 0 ? 11 : 12 - (index % 2) * 3.5}
            height="1"
            rx="0.5"
            fill={PN.navy}
            opacity={index === 0 ? 0.7 : 0.35}
          />
        ))}
        <g transform="translate(244 146)">
          <g className="av-tail">
            <path d="M0 0 C-2 6 -5 12 -6 19 L-3.4 17 L-2 20.6 C-1 14 0.4 7 1.4 1 Z" fill={AV.orangeDeep} />
          </g>
          <g className="av-tail av-tail-late">
            <path d="M0.6 0.4 C3 6 5 11 8 16 L8.6 13 L11.6 14 C8 9 5 5 2 -0.2 Z" fill={AV.orange} />
          </g>
          <path d="M-1.8 -1.6 C-6 -6.4 -10.6 -3.6 -8.4 -0.4 C-6.6 1.8 -3.6 0.6 -1.4 0.6 Z" fill={AV.orange} />
          <path d="M1.8 -1.6 C6 -6.4 10.6 -3.6 8.4 -0.4 C6.6 1.8 3.6 0.6 1.4 0.6 Z" fill={AV.orangeDeep} />
          <rect x="-2.2" y="-2" width="4.4" height="3.6" rx="1.2" fill={AV.orange} />
          <path
            d="M-7.6 -2.4 C-6 -4 -4 -3.6 -2.6 -1.8"
            stroke={AV.orangeLight}
            strokeWidth="0.6"
            fill="none"
          />
        </g>
      </svg>
    </div>
  )
}

// ---- the look ------------------------------------------------------------------------------

export const againstViolenceLook: Look = {
  id: "against-violence",
  Scene,
  strip: false,
  night: false,
  cards: false,
  motif: RIBBON,
  quiet: true,
  colors: {
    // Warm taupe, like the stones: red stays for the bench, the shoes and the person's own choice.
    light: "oklch(80% 0.022 45)",
    main: "oklch(52% 0.03 38)",
    deep: "oklch(34% 0.026 32)",
    accent: AV.orange,
    accentDeep: AV.orangeDeep,
    accentInk: "oklch(27% 0.05 45)",
    ink: AV.ink,
  },
  snowy: false,
  wheel: {
    // Warm stone tones round the wheel; red only for the person's own name.
    segments: [
      { fill: "oklch(36% 0.022 35)", text: "#ffffff" },
      { fill: "oklch(90% 0.016 64)", text: AV.ink },
      { fill: "oklch(58% 0.03 42)", text: "#ffffff" },
      { fill: "oklch(96% 0.009 72)", text: AV.ink },
    ],
    mine: { fill: AV.red, text: "#ffffff" },
    rim: AV.linen,
    seam: AV.linen,
    // One colour, and `quiet` keeps them from blinking.
    bulbs: [AV.orangeLight],
  },
  // `quiet` keeps confetti away; these only colour what is still drawn with them.
  confetti: [AV.red, AV.orange, AV.stuccoDeep, AV.sand, AV.redDeep],
  bars: { mine: AV.red, other: "oklch(76% 0.02 50 / 0.55)", moving: false },
  words: {
    kind: "free",
    inks: [AV.ink, AV.redDeep, "oklch(44% 0.03 40)", "oklch(50% 0.11 42)", "oklch(36% 0.04 28)"],
    highlight: "oklch(76% 0.135 55 / 0.38)",
  },
  podium: [
    { fill: `linear-gradient(180deg, ${AV.orangeLight}, ${AV.orange})`, text: "oklch(26% 0.05 45)" },
    { fill: `linear-gradient(180deg, oklch(95% 0.01 70), ${AV.granite})`, text: AV.ink },
    { fill: `linear-gradient(180deg, ${AV.granite}, ${AV.graniteDeep})`, text: AV.ink },
  ],
  Hero,
  Topper: null,
  Particles: null,
}
