import { useSvgId } from "./art.tsx"
import type { Look } from "./types.ts"
import "./remembrance.css"

/**
 * Giornata della Memoria (27 January): a day of remembrance, not a feast. Quiet on purpose: pale
 * stone, a lit memorial candle, and at the foot of the page a Milanese pavement with two brass
 * pietre d'inciampo, the stones set before the homes of the deported (left without names: they
 * would be real people's). No hat on the piggy bank, nothing falling, no confetti or sparks on a
 * win (`quiet`), muted colours everywhere.
 */

const STONE = {
  paper: "oklch(97% 0.004 80)",
  mist: "oklch(93.5% 0.006 80)",
  stone: "oklch(86% 0.008 75)",
  stoneDeep: "oklch(74% 0.01 70)",
  joint: "oklch(62% 0.01 70)",
  slate: "oklch(46% 0.018 255)",
  slateDeep: "oklch(32% 0.02 258)",
  ink: "oklch(27% 0.018 258)",
  brass: "oklch(76% 0.085 82)",
  brassLight: "oklch(88% 0.07 88)",
  brassDeep: "oklch(54% 0.075 72)",
  wax: "oklch(97% 0.012 85)",
  glass: "oklch(90% 0.012 230)",
  flame: "oklch(86% 0.13 85)",
  flameCore: "oklch(97% 0.05 95)",
  flameEdge: "oklch(68% 0.16 52)",
}

/**
 * The theme's symbol, in a 0 0 20 20 box: a small square plaque with a bevelled edge, like the
 * brass stones. Not the candle's flame, which would spin and fall wherever symbols do.
 */
const PLAQUE =
  "M4 3 H16 A1 1 0 0 1 17 4 V16 A1 1 0 0 1 16 17 H4 A1 1 0 0 1 3 16 V4 A1 1 0 0 1 4 3 Z M5.5 5.5 V14.5 H14.5 V5.5 Z"

// ---- the scene -----------------------------------------------------------------------------

/** Deterministic pseudo-random numbers, so the stones look laid by hand but never move. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}
const r1 = (value: number) => Math.round(value * 10) / 10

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

function Pavement() {
  const face = useSvgId("cobble")
  const brass = useSvgId("brass")
  const sheen = useSvgId("sheen")
  const fade = useSvgId("fade")
  const clip = useSvgId("plaque")
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className="block h-full w-full"
    >
      <defs>
        <linearGradient id={face} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="oklch(91% 0.007 78)" />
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
          <stop offset="0" stopColor={STONE.mist} />
          <stop offset="0.4" stopColor={STONE.mist} stopOpacity="0" />
        </linearGradient>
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
    </svg>
  )
}

function Scene() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-white">
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(40rem 26rem at 50% 18%, oklch(100% 0 0 / 0.9), transparent 70%), linear-gradient(to bottom, ${STONE.paper} 0%, ${STONE.mist} 100%)`,
        }}
      >
        <div className="absolute inset-x-0 bottom-0 h-[max(16svh,6.5rem)] opacity-90">
          <Pavement />
        </div>
      </div>
    </div>
  )
}

// ---- the waiting picture -------------------------------------------------------------------

/** A memorial candle in a glass, lit, on a stone ledge, with its light on the wall behind. */
function Hero() {
  const halo = useSvgId("halo")
  const glass = useSvgId("glass")
  const wax = useSvgId("wax")
  const ledge = useSvgId("ledge")
  const flame = useSvgId("flame")
  const core = useSvgId("core")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-52 max-w-full">
      <svg aria-hidden viewBox="0 0 200 190" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={halo}>
            <stop offset="0" stopColor={STONE.flame} stopOpacity="0.45" />
            <stop offset="0.45" stopColor={STONE.flame} stopOpacity="0.12" />
            <stop offset="1" stopColor={STONE.flame} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={glass} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="white" stopOpacity="0.55" />
            <stop offset="0.25" stopColor={STONE.glass} stopOpacity="0.25" />
            <stop offset="0.7" stopColor={STONE.glass} stopOpacity="0.15" />
            <stop offset="1" stopColor="oklch(70% 0.015 240)" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id={wax} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="oklch(92% 0.02 85)" />
            <stop offset="0.4" stopColor={STONE.wax} />
            <stop offset="1" stopColor="oklch(84% 0.025 80)" />
          </linearGradient>
          <linearGradient id={ledge} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={STONE.stone} />
            <stop offset="1" stopColor={STONE.stoneDeep} />
          </linearGradient>
          <linearGradient id={flame} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={STONE.flame} />
            <stop offset="0.7" stopColor={STONE.flameEdge} />
            <stop offset="1" stopColor="oklch(55% 0.12 250)" stopOpacity="0.6" />
          </linearGradient>
          <radialGradient id={core} cx="0.5" cy="0.65">
            <stop offset="0" stopColor="white" />
            <stop offset="1" stopColor={STONE.flameCore} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* The light on the wall, breathing slowly. */}
        <circle className="remembrance-glow" cx="100" cy="72" r="78" fill={`url(#${halo})`} />

        {/* The ledge. */}
        <ellipse cx="100" cy="176" rx="74" ry="7" fill="oklch(40% 0.01 70)" opacity="0.12" />
        <path d="M28 160 H172 L178 172 H22 Z" fill={`url(#${ledge})`} />
        <rect x="22" y="171" width="156" height="6" rx="1.5" fill={STONE.stoneDeep} />
        <path d="M30 161 H170" stroke="white" strokeOpacity="0.6" strokeWidth="1" />

        {/* The candle in its glass. */}
        <ellipse cx="100" cy="161" rx="30" ry="4" fill="oklch(40% 0.01 70)" opacity="0.18" />
        <path d="M74 98 C74 96 126 96 126 98 L124 156 C124 160 76 160 76 156 Z" fill={`url(#${wax})`} />
        <ellipse cx="100" cy="99" rx="25" ry="4.5" fill="oklch(95% 0.03 88)" />
        <ellipse cx="100" cy="99" rx="18" ry="3" fill={STONE.flame} opacity="0.35" />
        <path d="M100 99 V88" stroke={STONE.ink} strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M71 84 C71 81 129 81 129 84 L126.5 157 C126.5 162 73.5 162 73.5 157 Z"
          fill={`url(#${glass})`}
          stroke="oklch(80% 0.012 240)"
          strokeWidth="0.8"
        />
        <ellipse
          cx="100"
          cy="84"
          rx="29"
          ry="4"
          fill="none"
          stroke="white"
          strokeOpacity="0.8"
          strokeWidth="1"
        />
        <path
          d="M78 90 C77 110 78 135 80 152"
          stroke="white"
          strokeOpacity="0.7"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* The flame, swaying a little. */}
        <g className="remembrance-flame">
          <path
            d="M100 50 C103.5 58 109 66 109 75 C109 82.5 105 88 100 88 C95 88 91 82.5 91 75 C91 66 96.5 58 100 50 Z"
            fill={`url(#${flame})`}
          />
          <path
            d="M100 62 C102 68 104.5 72 104.5 77 C104.5 82 102.5 85 100 85 C97.5 85 95.5 82 95.5 77 C95.5 72 98 68 100 62 Z"
            fill={`url(#${core})`}
          />
        </g>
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
    light: "oklch(70% 0.02 255)",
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
      { fill: "oklch(84% 0.008 75)", text: STONE.ink },
      { fill: STONE.slate, text: "#ffffff" },
      { fill: "oklch(92% 0.006 80)", text: STONE.ink },
    ],
    mine: { fill: STONE.brass, text: "oklch(24% 0.03 70)" },
    rim: STONE.paper,
    seam: STONE.paper,
    // One colour, and `quiet` keeps them from blinking.
    bulbs: [STONE.brassLight],
  },
  // A win still gets its moment, in quiet stone and brass.
  confetti: [STONE.slate, STONE.stoneDeep, STONE.brass, "oklch(88% 0.008 80)", STONE.slateDeep],
  bars: { mine: STONE.slateDeep, other: "oklch(74% 0.01 70 / 0.55)", moving: false },
  words: {
    kind: "free",
    inks: [STONE.ink, STONE.slate, "oklch(40% 0.02 250)", "oklch(50% 0.015 70)", STONE.slateDeep],
    highlight: "oklch(76% 0.085 82 / 0.4)",
  },
  podium: [
    { fill: `linear-gradient(180deg, ${STONE.brassLight}, ${STONE.brass})`, text: "oklch(24% 0.03 70)" },
    { fill: `linear-gradient(180deg, oklch(90% 0.006 80), ${STONE.stone})`, text: STONE.ink },
    { fill: `linear-gradient(180deg, ${STONE.stone}, ${STONE.stoneDeep})`, text: STONE.ink },
  ],
  Hero,
  Topper: null,
  Particles: null,
}
