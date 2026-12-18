import { useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./remembrance.css"

/**
 * Giornata della Memoria (27 January): a day of remembrance, not a feast. Quiet on purpose, but
 * made with care: warm limestone lit by candles, white roses laid on a memorial ledge, and at the
 * foot of the page a Milanese pavement with two brass pietre d'inciampo, the stones set before the
 * homes of the deported, with a candle and a rose left beside them as people do on this day (the
 * stones carry no names: they would be real people's).
 *
 * PoliNetwork takes part the way institutions do: a laurel wreath on a stand beside the memorial,
 * its ribbon in PoliNetwork blue knotted round the small logo. Never on the memorial itself.
 * No hat on the piggy bank, nothing falling, no confetti or sparks on a win (`quiet`).
 */

const STONE = {
  paper: "oklch(97.2% 0.005 80)",
  mist: "oklch(93.5% 0.008 78)",
  dusk: "oklch(89% 0.011 74)",
  stone: "oklch(86% 0.012 76)",
  stoneDeep: "oklch(72% 0.014 70)",
  joint: "oklch(58% 0.012 68)",
  slate: "oklch(45% 0.025 255)",
  slateDeep: "oklch(32% 0.028 258)",
  ink: "oklch(27% 0.02 258)",
  brass: "oklch(76% 0.085 82)",
  brassLight: "oklch(89% 0.07 88)",
  brassDeep: "oklch(54% 0.075 72)",
  wax: "oklch(96.5% 0.014 88)",
  waxShade: "oklch(83% 0.025 78)",
  glass: "oklch(90% 0.012 230)",
  flame: "oklch(86% 0.13 82)",
  flameCore: "oklch(98% 0.05 95)",
  flameEdge: "oklch(68% 0.16 52)",
  glow: "oklch(84% 0.11 75)",
  petal: "oklch(99% 0.004 95)",
  petalShade: "oklch(88% 0.016 92)",
  petalDeep: "oklch(74% 0.022 95)",
  leaf: "oklch(43% 0.065 145)",
  leafLight: "oklch(56% 0.075 140)",
  leafDeep: "oklch(33% 0.05 150)",
  iron: "oklch(33% 0.012 260)",
}

/**
 * The theme's symbol, in a 0 0 20 20 box: a small square plaque with a bevelled edge, like the
 * brass stones. Not the candle's flame, which would spin and fall wherever symbols do.
 */
const PLAQUE =
  "M4 3 H16 A1 1 0 0 1 17 4 V16 A1 1 0 0 1 16 17 H4 A1 1 0 0 1 3 16 V4 A1 1 0 0 1 4 3 Z M5.5 5.5 V14.5 H14.5 V5.5 Z"

/** Deterministic pseudo-random numbers, so things look laid by hand but never move. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}
const r1 = (value: number) => Math.round(value * 10) / 10
const r2 = (value: number) => Math.round(value * 100) / 100

// ---- shared pieces: a flame, a white rose, a laurel wreath -------------------------------------

/** The gradients a flame and a rose need, once per SVG. */
function useFlamePaint() {
  return { flame: useSvgId("flame"), core: useSvgId("core"), halo: useSvgId("halo") }
}

function FlameDefs({ ids }: { ids: ReturnType<typeof useFlamePaint> }) {
  return (
    <>
      <linearGradient id={ids.flame} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={STONE.flame} />
        <stop offset="0.68" stopColor={STONE.flameEdge} />
        <stop offset="1" stopColor="oklch(55% 0.12 250)" stopOpacity="0.55" />
      </linearGradient>
      <radialGradient id={ids.core} cx="0.5" cy="0.68">
        <stop offset="0" stopColor="white" />
        <stop offset="1" stopColor={STONE.flameCore} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={ids.halo}>
        <stop offset="0" stopColor={STONE.flameCore} stopOpacity="0.9" />
        <stop offset="0.25" stopColor={STONE.flame} stopOpacity="0.4" />
        <stop offset="1" stopColor={STONE.glow} stopOpacity="0" />
      </radialGradient>
    </>
  )
}

/** A flame standing on its wick at (0, 0), about 12 tall, with a small bright halo. */
function Flame({ ids, delay = 0 }: { ids: ReturnType<typeof useFlamePaint>; delay?: number }) {
  return (
    <>
      <circle cy="-5" r="11" fill={`url(#${ids.halo})`} className="remembrance-glow" />
      <g className="remembrance-flame" style={{ animationDelay: `${delay}s` }}>
        <path
          d="M0 -13 C1.6 -9.6 3.6 -6.6 3.6 -3.2 C3.6 -0.4 2 1.2 0 1.2 C-2 1.2 -3.6 -0.4 -3.6 -3.2 C-3.6 -6.6 -1.6 -9.6 0 -13 Z"
          fill={`url(#${ids.flame})`}
        />
        <path
          d="M0 -8 C0.9 -5.8 1.9 -4.2 1.9 -2.2 C1.9 -0.4 1 0.5 0 0.5 C-1 0.5 -1.9 -0.4 -1.9 -2.2 C-1.9 -4.2 -0.9 -5.8 0 -8 Z"
          fill={`url(#${ids.core})`}
        />
      </g>
    </>
  )
}

function useRosePaint() {
  return { back: useSvgId("petal-back"), front: useSvgId("petal-front") }
}

function RoseDefs({ ids }: { ids: ReturnType<typeof useRosePaint> }) {
  return (
    <>
      <linearGradient id={ids.back} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={STONE.petal} />
        <stop offset="0.7" stopColor={STONE.petalShade} />
        <stop offset="1" stopColor={STONE.petalDeep} />
      </linearGradient>
      <linearGradient id={ids.front} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="white" />
        <stop offset="0.55" stopColor={STONE.petal} />
        <stop offset="1" stopColor={STONE.petalShade} />
      </linearGradient>
    </>
  )
}

/**
 * A long-stemmed white rose, the bloom at (x, y) opening towards `angle` (0 = up, -90 = lying
 * with the bloom to the left and the stem to the right), `stem` long.
 */
function Rose({
  ids,
  x,
  y,
  angle,
  scale = 1,
  stem = 56,
}: {
  ids: ReturnType<typeof useRosePaint>
  x: number
  y: number
  angle: number
  scale?: number
  stem?: number
}) {
  const edge = { stroke: STONE.petalDeep, strokeWidth: 0.35, strokeOpacity: 0.8 }
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path
        d={`M0 6 C1.2 ${r1(stem * 0.35)} -0.8 ${r1(stem * 0.7)} 0.6 ${stem}`}
        stroke={STONE.leafDeep}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Two leaves on the stem and a thorn. */}
      <path
        d={`M0.6 ${r1(stem * 0.36)} C5 ${r1(stem * 0.3)} 8.5 ${r1(stem * 0.33)} 10 ${r1(stem * 0.42)} C6 ${r1(stem * 0.46)} 3 ${r1(stem * 0.44)} 0.6 ${r1(stem * 0.36)} Z`}
        fill={STONE.leaf}
      />
      <path
        d={`M0.6 ${r1(stem * 0.36)} C4 ${r1(stem * 0.35)} 7 ${r1(stem * 0.38)} 10 ${r1(stem * 0.42)}`}
        stroke={STONE.leafLight}
        strokeWidth="0.4"
        fill="none"
      />
      <path
        d={`M0 ${r1(stem * 0.55)} C-4 ${r1(stem * 0.5)} -7 ${r1(stem * 0.52)} -8.5 ${r1(stem * 0.6)} C-5 ${r1(stem * 0.63)} -2 ${r1(stem * 0.62)} 0 ${r1(stem * 0.55)} Z`}
        fill={STONE.leafLight}
      />
      <path d={`M0.5 ${r1(stem * 0.78)} l1.8 -1.2 l-1.5 2.4 Z`} fill={STONE.leafDeep} />
      {/*
        The bloom, from the back: sepals, the tall back petal, the cup of inner petals with their
        spiral, two outer petals curling open at the sides, and the low front petal.
      */}
      <path d="M0 8.4 L-6 5 L-1.8 6.4 L0 3.6 L1.8 6.4 L6 5 Z" fill={STONE.leafDeep} />
      <path
        d="M-6.4 -1 C-7.6 -7.6 -2.6 -10.6 0 -9.6 C2.6 -10.6 7.6 -7.6 6.4 -1 Z"
        fill={`url(#${ids.back})`}
        {...edge}
      />
      <path
        d="M-5.2 2.4 C-6.2 -3.6 -3.2 -7.6 0 -7 C3.2 -7.6 6.2 -3.6 5.2 2.4 C3.6 5.4 -3.6 5.4 -5.2 2.4 Z"
        fill={STONE.petalShade}
        {...edge}
      />
      <path
        d="M-2.8 -3.2 C-2.6 -6 2.4 -6.2 2.8 -3.4 C3 -1.4 0.4 -0.6 -0.8 -1.8 M-3.6 0.6 C-3.4 -1.4 -1.6 -2.6 0.2 -2.2"
        stroke={STONE.petalDeep}
        strokeWidth="0.55"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-0.6 7.6 C-6.8 6.8 -10.8 1.6 -10.6 -3.4 C-10.4 -5.6 -8.8 -6.8 -7.8 -5.4 C-7.6 -4 -8.4 -3.6 -7.8 -2 C-6.4 1.2 -3.8 2.6 -0.6 3.2 Z"
        fill={`url(#${ids.front})`}
        {...edge}
      />
      <path
        d="M0.6 7.6 C6.8 6.8 10.8 1.6 10.6 -3.4 C10.4 -5.6 8.8 -6.8 7.8 -5.4 C7.6 -4 8.4 -3.6 7.8 -2 C6.4 1.2 3.8 2.6 0.6 3.2 Z"
        fill={`url(#${ids.back})`}
        {...edge}
      />
      <path
        d="M-7.4 1 C-5.6 8.2 5.6 8.2 7.4 1 C4.2 3.6 -4.2 3.6 -7.4 1 Z"
        fill={`url(#${ids.front})`}
        {...edge}
      />
    </g>
  )
}

/** A laurel leaf, its stalk at (0, 0) and its tip 12.5 up. */
const LEAF = "M0 0 C2.4 -2.4 2.6 -7.4 0 -12.5 C-2.6 -7.4 -2.4 -2.4 0 0 Z"
const LEAF_INKS = [STONE.leaf, STONE.leafLight, STONE.leafDeep, "oklch(49% 0.07 140)", "oklch(38% 0.06 150)"]

/** The leaves of a wreath of radius 1, in three rows all lying the same way round, as bound by hand. */
const WREATH_LEAVES = [0, 1, 2].flatMap((row) => {
  const count = 30
  return Array.from({ length: count }, (_, i) => {
    const n = row * 100 + i
    const turn = (i + row * 0.33) / count
    const theta = turn * Math.PI * 2
    const radius = [1.12, 0.98, 0.84][row] as number
    // Leaves on the upper left catch the light; the others sit in the wreath's own shade.
    const lit = Math.cos(theta + Math.PI * 0.75)
    const ink =
      lit > 0.45
        ? scatter(n, 1) > 0.4
          ? 1
          : 3
        : lit < -0.4
          ? scatter(n, 1) > 0.4
            ? 2
            : 4
          : scatter(n, 1) > 0.5
            ? 0
            : 3
    return {
      id: n,
      x: r2(Math.cos(theta) * radius),
      y: r2(Math.sin(theta) * radius),
      angle: r1((theta * 180) / Math.PI + 180 + ([34, 8, -34][row] as number) + (scatter(n, 2) - 0.5) * 22),
      scale: r2(0.8 + scatter(n, 3) * 0.35),
      ink: LEAF_INKS[ink] as string,
    }
  })
})
const BERRIES = [0.14, 0.47, 0.81].map((turn) => ({
  x: r2(Math.cos(turn * Math.PI * 2)),
  y: r2(Math.sin(turn * Math.PI * 2)),
}))

/**
 * A laurel wreath of radius `r` centred on (x, y), standing on a slender iron stand whose feet
 * reach `ground`, with a ribbon in PoliNetwork blue knotted at the bottom round the small logo.
 */
function Wreath({ x, y, r, ground }: { x: number; y: number; r: number; ground: number }) {
  const ribbon = useSvgId("ribbon")
  const leafSize = r / 21
  const knotY = y + r + 1
  return (
    <g>
      <defs>
        <linearGradient id={ribbon} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={PN.navy} />
          <stop offset="0.45" stopColor={PN.blue} />
          <stop offset="1" stopColor={PN.navy} />
        </linearGradient>
      </defs>
      {/* The stand: three thin legs from behind the wreath to the floor. */}
      <ellipse cx={x} cy={ground + 1} rx={r * 0.9} ry="3" fill={STONE.joint} opacity="0.22" />
      <path
        d={`M${x - r * 0.2} ${y + r * 0.8} L${x - r * 0.62} ${ground} M${x + r * 0.2} ${y + r * 0.8} L${x + r * 0.62} ${ground} M${x} ${y + r * 0.8} L${x + 1.5} ${ground + 1.5}`}
        stroke={STONE.iron}
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
      {/* The ring of the frame, then the leaves bound onto it. */}
      <circle cx={x} cy={y} r={r} fill="none" stroke={STONE.leafDeep} strokeWidth={r * 0.3} />
      {WREATH_LEAVES.map((leaf) => (
        <g
          key={leaf.id}
          transform={`translate(${r2(x + leaf.x * r)} ${r2(y + leaf.y * r)}) rotate(${leaf.angle}) scale(${r2(leaf.scale * leafSize)})`}
        >
          <path d={LEAF} fill={leaf.ink} />
          <path d="M0 -1 V-9.6" stroke="oklch(72% 0.06 130)" strokeOpacity="0.55" strokeWidth="0.45" />
        </g>
      ))}
      {BERRIES.map((berry) => (
        <circle
          key={`${berry.x}`}
          cx={r2(x + berry.x * r * 1.02)}
          cy={r2(y + berry.y * r * 1.02)}
          r={leafSize * 0.95}
          fill="oklch(30% 0.05 285)"
        />
      ))}
      {/* The ribbon: two tails with swallowtail ends, two loops, and the logo as the knot. */}
      <g transform={`translate(${x} ${knotY}) scale(${r2(r / 33)})`}>
        <path d="M-3 0 C-7 14 -12 28 -15 44 L-10.5 40 L-7 46 C-5 32 -1 16 3 1 Z" fill={`url(#${ribbon})`} />
        <path d="M1 1 C5 13 9 26 11 38 L15 34.5 L17.5 40 C15 27 10 13 5 0 Z" fill={PN.navy} />
        <path d="M0 0 C-7 -11 -19 -8 -15 1 C-12 7 -5 4 0 0 Z" fill={`url(#${ribbon})`} />
        <path d="M0 0 C7 -11 19 -8 15 1 C12 7 5 4 0 0 Z" fill={PN.navy} />
        <path
          d="M-2 -1 C-6 -6 -12 -5 -12 -1"
          stroke="white"
          strokeOpacity="0.3"
          strokeWidth="0.8"
          fill="none"
        />
        <PnLogo size={13} rim={PN.navy} />
      </g>
    </g>
  )
}

// ---- the scene -----------------------------------------------------------------------------

/**
 * The pavement, row by row: stones a little uneven in size and tone, offset like laid stone, rows
 * growing towards the viewer. Two brass stones take the place of two cobbles in the second row.
 */
const WIDTH = 460
const ROW_HEIGHTS = [16, 19, 22, 26, 30]
const ROW_TOPS = ROW_HEIGHTS.map((_, row) => ROW_HEIGHTS.slice(0, row).reduce((a, b) => a + b, 0))
const HEIGHT = ROW_HEIGHTS.reduce((a, b) => a + b, 0)
const BRASS_ROW = 1
const BRASS_COLS = [8, 9]
const STONES = ROW_HEIGHTS.flatMap((size, row) => {
  const count = Math.ceil(WIDTH / size) + 1
  const shift = row % 2 ? size / 2 : 0
  return Array.from({ length: count }, (_, col) => {
    const n = row * 100 + col
    const brass = row === BRASS_ROW && BRASS_COLS.includes(col)
    const jitter = brass ? 0 : 1.4
    return {
      id: `${row}-${col}`,
      brass,
      x: r1(col * size - shift + 1.2 + (scatter(n, 1) - 0.5) * jitter),
      y: r1((ROW_TOPS[row] as number) + 1.2 + (scatter(n, 2) - 0.5) * jitter * 0.6),
      w: r1(size - 2.4 - scatter(n, 3) * jitter),
      h: r1(size - 2.4 - scatter(n, 4) * jitter * 0.6),
      rx: brass ? 1.6 : r1(size * (0.18 + scatter(n, 5) * 0.12)),
      shade: r1(scatter(n, 6) * 0.22),
    }
  })
})

/** A small votive in clear glass, standing on the stones at (x, y). */
function Votive({
  ids,
  x,
  y,
  delay,
}: {
  ids: ReturnType<typeof useFlamePaint>
  x: number
  y: number
  delay: number
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="0.4" rx="5.6" ry="1.4" fill={STONE.joint} opacity="0.4" />
      <path d="M-4.2 -8 L-3.8 0 C-3.8 0.8 3.8 0.8 3.8 0 L4.2 -8 Z" fill={STONE.wax} />
      <ellipse cy="-8" rx="4.2" ry="1" fill={STONE.flame} opacity="0.55" />
      <path
        d="M-4.6 -9.6 L-4.1 0.2 C-4.1 1.2 4.1 1.2 4.1 0.2 L4.6 -9.6"
        fill={STONE.glass}
        fillOpacity="0.28"
        stroke="white"
        strokeOpacity="0.8"
        strokeWidth="0.45"
      />
      <path
        d="M-3.3 -8.4 V-1.4"
        stroke="white"
        strokeOpacity="0.85"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path d="M0 -8 V-10" stroke={STONE.ink} strokeWidth="0.5" />
      <g transform="translate(0 -10) scale(0.62)">
        <Flame ids={ids} delay={delay} />
      </g>
    </g>
  )
}

function Pavement() {
  const face = useSvgId("cobble")
  const brass = useSvgId("brass")
  const sheen = useSvgId("sheen")
  const fade = useSvgId("fade")
  const clip = useSvgId("plaque")
  const warm = useSvgId("warm")
  const flame = useFlamePaint()
  const rose = useRosePaint()
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className="block h-full w-full"
      overflow="visible"
    >
      <defs>
        <linearGradient id={face} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="oklch(91% 0.008 78)" />
          <stop offset="1" stopColor={STONE.stoneDeep} />
        </linearGradient>
        <linearGradient id={brass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={STONE.brassLight} />
          <stop offset="0.45" stopColor={STONE.brass} />
          <stop offset="1" stopColor={STONE.brassDeep} />
        </linearGradient>
        <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.5" stopColor="white" stopOpacity="0.7" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        {/* The pavement melts into the page at the top, so it reads as ground, not a strip. */}
        <linearGradient id={fade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={STONE.dusk} />
          <stop offset="0.42" stopColor={STONE.dusk} stopOpacity="0" />
        </linearGradient>
        {/* The candles' warm light pooled on the stones round the brass. */}
        <radialGradient id={warm}>
          <stop offset="0" stopColor={STONE.glow} stopOpacity="0.55" />
          <stop offset="0.5" stopColor={STONE.glow} stopOpacity="0.18" />
          <stop offset="1" stopColor={STONE.glow} stopOpacity="0" />
        </radialGradient>
        <FlameDefs ids={flame} />
        <RoseDefs ids={rose} />
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill={STONE.joint} />
      {STONES.filter((stone) => !stone.brass).map((stone) => (
        <g key={stone.id}>
          <rect
            x={stone.x}
            y={stone.y}
            width={stone.w}
            height={stone.h}
            rx={stone.rx}
            fill={`url(#${face})`}
          />
          {stone.shade > 0.02 && (
            <rect
              x={stone.x}
              y={stone.y}
              width={stone.w}
              height={stone.h}
              rx={stone.rx}
              fill="oklch(45% 0.012 70)"
              opacity={stone.shade}
            />
          )}
        </g>
      ))}
      {STONES.filter((stone) => stone.brass).map(({ id, x, y, w: side }) => (
        <g key={id}>
          <rect x={x} y={y} width={side} height={side} rx="1.6" fill={`url(#${brass})`} />
          <rect
            x={x + 0.5}
            y={y + 0.5}
            width={side - 1}
            height={side - 1}
            rx="1.3"
            fill="none"
            stroke={STONE.brassDeep}
            strokeOpacity="0.5"
            strokeWidth="0.6"
          />
          {/* Engraved lines where the plaques carry a name: deliberately unreadable. */}
          {[0.22, 0.38, 0.52, 0.66, 0.8].map((line, index) => (
            <rect
              key={line}
              x={x + side * (index === 0 ? 0.28 : 0.18)}
              y={y + side * line}
              width={side * (index === 0 ? 0.44 : 0.64 - (index % 2) * 0.16)}
              height="0.8"
              rx="0.4"
              fill={STONE.brassDeep}
              opacity="0.55"
            />
          ))}
          <clipPath id={`${clip}-${id}`}>
            <rect x={x} y={y} width={side} height={side} rx="1.6" />
          </clipPath>
          <g clipPath={`url(#${clip}-${id})`}>
            <rect
              className="remembrance-glint"
              x={x - 4}
              y={y}
              width="5"
              height={side}
              fill={`url(#${sheen})`}
              style={{ animationDelay: id.endsWith("8") ? "0s" : "1.2s" }}
            />
          </g>
        </g>
      ))}
      <rect width={WIDTH} height={HEIGHT} fill={`url(#${fade})`} />
      {/* What people leave at the stones on this day: a candle on each side, a white rose. */}
      <ellipse className="remembrance-glow" cx="161" cy="26" rx="46" ry="20" fill={`url(#${warm})`} />
      <Votive ids={flame} x={136} y={30} delay={0} />
      <Votive ids={flame} x={188} y={29} delay={1.3} />
      <Rose ids={rose} x={140} y={45} angle={-76} scale={0.8} stem={48} />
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
            // Daylight falling slant from a high window, and its glow on the wall.
            "linear-gradient(112deg, transparent 18%, oklch(100% 0 0 / 0.55) 27%, transparent 37%)",
            "linear-gradient(112deg, transparent 38%, oklch(100% 0 0 / 0.35) 45%, transparent 53%)",
            "radial-gradient(46rem 30rem at 50% 22%, oklch(100% 0 0 / 0.85), transparent 70%)",
            // A faint warmth near the ground, where the candles are.
            "radial-gradient(34rem 18rem at 42% 100%, oklch(88% 0.05 75 / 0.55), transparent 70%)",
            `linear-gradient(to bottom, ${STONE.paper} 0%, ${STONE.mist} 62%, ${STONE.dusk} 100%)`,
          ].join(", "),
        }}
      >
        <div className="absolute inset-x-0 bottom-0 h-[max(16svh,6.5rem)]">
          <Pavement />
        </div>
      </div>
    </div>
  )
}

// ---- the waiting picture -------------------------------------------------------------------

/** An ivory pillar candle standing at (x, base), `h` tall and `w` wide, lit. */
function Pillar({
  ids,
  x,
  base,
  h,
  w,
  delay,
}: {
  ids: { wax: string; flame: ReturnType<typeof useFlamePaint> }
  x: number
  base: number
  h: number
  w: number
  delay: number
}) {
  const top = base - h
  const half = w / 2
  return (
    <g>
      <ellipse cx={x + 2} cy={base + 0.5} rx={half + 4} ry="2.4" fill={STONE.joint} opacity="0.3" />
      <rect x={x - half} y={top} width={w} height={h} fill={`url(#${ids.wax})`} />
      <ellipse cx={x} cy={base} rx={half} ry={w * 0.14} fill={STONE.waxShade} />
      {/* The top, hollowed by burning, with its pool of wax glowing round the wick. */}
      <ellipse cx={x} cy={top} rx={half} ry={w * 0.16} fill={STONE.wax} />
      <ellipse cx={x} cy={top + 0.6} rx={half * 0.72} ry={w * 0.1} fill={STONE.flame} opacity="0.55" />
      <path
        d={`M${x - half} ${top} c0 ${r1(h * 0.12)} 2.4 ${r1(h * 0.16)} 2.4 ${r1(h * 0.05)} c0 -1 1 -2 2 -1.6`}
        fill={STONE.wax}
      />
      <path
        d={`M${x + half * 0.3} ${top + w * 0.14} c0 ${r1(h * 0.14)} 2 ${r1(h * 0.14)} 2 ${r1(h * 0.02)}`}
        fill={STONE.wax}
        stroke={STONE.waxShade}
        strokeWidth="0.3"
      />
      <path d={`M${x} ${top} v-4.5`} stroke={STONE.ink} strokeWidth="0.9" strokeLinecap="round" />
      <g transform={`translate(${x} ${top - 4.5})`}>
        <Flame ids={ids.flame} delay={delay} />
      </g>
    </g>
  )
}

/**
 * The memorial: a limestone wall lit by three candles on its ledge, two white roses laid crossed
 * before them, and beside it PoliNetwork's laurel wreath on its stand.
 */
function Hero() {
  const wall = useSvgId("wall")
  const fadeMask = useSvgId("wall-fade")
  const fadeFill = useSvgId("wall-fade-fill")
  const light = useSvgId("light")
  const ledgeTop = useSvgId("ledge-top")
  const ledgeFace = useSvgId("ledge-face")
  const wax = useSvgId("wax")
  const flame = useFlamePaint()
  const rose = useRosePaint()
  const joints = [38, 76, 114]
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-72 max-w-full">
      <svg aria-hidden viewBox="0 0 300 212" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={wall} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={STONE.mist} />
            <stop offset="1" stopColor={STONE.dusk} />
          </linearGradient>
          {/* The wall dissolves into the page at its top and sides. */}
          <radialGradient id={fadeFill} cx="0.5" cy="0.9" r="0.56">
            <stop offset="0.42" stopColor="white" />
            <stop offset="0.92" stopColor="black" />
          </radialGradient>
          <mask id={fadeMask} maskContentUnits="userSpaceOnUse">
            <rect x="0" y="-20" width="300" height="200" fill={`url(#${fadeFill})`} />
          </mask>
          <radialGradient id={light}>
            <stop offset="0" stopColor={STONE.glow} stopOpacity="0.6" />
            <stop offset="0.4" stopColor={STONE.glow} stopOpacity="0.2" />
            <stop offset="1" stopColor={STONE.glow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ledgeTop} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(94% 0.008 78)" />
            <stop offset="1" stopColor={STONE.stone} />
          </linearGradient>
          <linearGradient id={ledgeFace} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={STONE.stoneDeep} />
            <stop offset="1" stopColor="oklch(64% 0.014 70)" />
          </linearGradient>
          <linearGradient id={wax} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={STONE.waxShade} />
            <stop offset="0.35" stopColor={STONE.wax} />
            <stop offset="0.6" stopColor={STONE.wax} />
            <stop offset="1" stopColor="oklch(78% 0.03 72)" />
          </linearGradient>
          <FlameDefs ids={flame} />
          <RoseDefs ids={rose} />
        </defs>

        {/* The wall, laid in long courses of limestone. */}
        <g mask={`url(#${fadeMask})`}>
          <rect x="0" y="-20" width="300" height="172" fill={`url(#${wall})`} />
          {joints.map((y, row) => (
            <g key={y} stroke={STONE.stoneDeep} strokeOpacity="0.45" strokeWidth="0.7">
              <path d={`M0 ${y} H300`} />
              {[0, 1, 2, 3].map((col) => {
                const jx = (row % 2 ? 38 : 0) + col * 76 + 10
                return <path key={jx} d={`M${jx} ${y} V${y + 38}`} />
              })}
            </g>
          ))}
          {[0, 1, 2].map((row) => (
            <path
              key={row}
              d={`M0 ${joints[row] ?? 0} H300`}
              stroke="white"
              strokeOpacity="0.5"
              strokeWidth="0.6"
              transform="translate(0 1)"
            />
          ))}
        </g>
        {/* The candles' light on the stone, breathing slowly. */}
        <ellipse className="remembrance-glow" cx="112" cy="108" rx="112" ry="90" fill={`url(#${light})`} />

        {/* The ledge: its lit top, its face in shadow, and its shadow on the floor. */}
        <ellipse cx="150" cy="182" rx="150" ry="10" fill={STONE.joint} opacity="0.12" />
        <path d="M14 152 H286 L292 160 H8 Z" fill={`url(#${ledgeTop})`} />
        <rect x="8" y="160" width="284" height="12" rx="1" fill={`url(#${ledgeFace})`} />
        <path d="M14 152.6 H286" stroke="white" strokeOpacity="0.7" strokeWidth="0.8" />

        {/* Three candles of different heights. */}
        <Pillar ids={{ wax, flame }} x={82} base={157} h={40} w={20} delay={1.1} />
        <Pillar ids={{ wax, flame }} x={140} base={157} h={30} w={19} delay={2.2} />
        <Pillar ids={{ wax, flame }} x={110} base={157} h={64} w={23} delay={0} />

        {/* Two white roses laid crossed on the ledge. */}
        <Rose ids={rose} x={40} y={155} angle={-77} scale={1.45} stem={62} />
        <Rose ids={rose} x={180} y={157} angle={81} scale={1.35} stem={60} />

        {/* PoliNetwork's wreath, standing beside the memorial. */}
        <Wreath x={238} y={92} r={33} ground={196} />
      </svg>
    </div>
  )
}

// ---- the look ------------------------------------------------------------------------------

export const remembranceLook: Look = {
  id: "remembrance",
  Scene,
  strip: false,
  night: false,
  cards: false,
  motif: PLAQUE,
  quiet: true,
  colors: {
    light: "oklch(70% 0.025 255)",
    main: STONE.slate,
    deep: STONE.slateDeep,
    accent: STONE.brass,
    accentDeep: STONE.brassDeep,
    accentInk: "oklch(26% 0.03 70)",
    ink: STONE.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: STONE.slateDeep, text: "#ffffff" },
      { fill: "oklch(86% 0.01 76)", text: STONE.ink },
      { fill: STONE.slate, text: "#ffffff" },
      { fill: "oklch(93% 0.007 80)", text: STONE.ink },
    ],
    mine: { fill: STONE.brass, text: "oklch(24% 0.03 70)" },
    rim: STONE.paper,
    seam: STONE.paper,
    // One colour, and `quiet` keeps them from blinking.
    bulbs: [STONE.brassLight],
  },
  // `quiet` keeps confetti away; these only colour what is still drawn with them.
  confetti: [STONE.slate, STONE.stoneDeep, STONE.brass, "oklch(88% 0.008 80)", STONE.slateDeep],
  bars: { mine: STONE.slateDeep, other: "oklch(74% 0.012 70 / 0.55)", moving: false },
  words: {
    kind: "free",
    inks: [STONE.ink, STONE.slate, "oklch(40% 0.03 252)", "oklch(48% 0.02 70)", STONE.slateDeep],
    highlight: "oklch(76% 0.085 82 / 0.4)",
  },
  podium: [
    { fill: `linear-gradient(180deg, ${STONE.brassLight}, ${STONE.brass})`, text: "oklch(24% 0.03 70)" },
    { fill: `linear-gradient(180deg, oklch(91% 0.007 80), ${STONE.stone})`, text: STONE.ink },
    { fill: `linear-gradient(180deg, ${STONE.stone}, ${STONE.stoneDeep})`, text: STONE.ink },
  ],
  Hero,
  Topper: null,
  Particles: null,
}
