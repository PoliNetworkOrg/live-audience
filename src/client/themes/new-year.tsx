import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PN_DOTTED, PN_LINKS, PN_NODES, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./new-year.css"

/**
 * New Year's Eve in Milan: a midnight sky over the Duomo, fireworks in champagne, silver, magenta,
 * and PoliNetwork's blue and white, one of them bursting into PoliNetwork's logo; on the waiting
 * screen the year flips over, a bottle of champagne pops and the logo bursts above it.
 */

const NY = {
  // The night: midnight indigo, light, normal and deep…
  periwinkle: "oklch(64% 0.13 278)",
  indigo: "oklch(41% 0.15 276)",
  midnight: "oklch(25% 0.09 273)",
  navy: "oklch(21% 0.06 272)",
  ink: "oklch(34% 0.13 276)",
  // …champagne and silver for the precious things…
  champagne: "oklch(85% 0.11 86)",
  champagneLight: "oklch(95% 0.05 92)",
  champagneDeep: "oklch(67% 0.12 75)",
  silver: "oklch(91% 0.012 265)",
  silverDeep: "oklch(74% 0.022 265)",
  rose: "oklch(78% 0.08 42)",
  roseDeep: "oklch(63% 0.1 38)",
  // …and the fireworks' bright colours.
  magenta: "oklch(62% 0.23 352)",
  cyan: "oklch(83% 0.12 205)",
  cyanDeep: "oklch(66% 0.13 220)",
  white: "oklch(100% 0 0)",
}

/** An eight-point spark, long rays on the axes and short ones between: a firework's burst. */
const SPARK =
  "M10 0 Q10.61 8.52 14.81 5.19 Q11.48 9.39 20 10 Q11.48 10.61 14.81 14.81 Q10.61 11.48 10 20 Q9.39 11.48 5.19 14.81 Q8.52 10.61 0 10 Q8.52 9.39 5.19 5.19 Q9.39 8.52 10 0 Z"

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const round = (value: number) => Math.round(value * 100) / 100

// ---- a firework's burst ----------------------------------------------------------------------

/** A streak pointing up, from its round bright head at `length` to a thin tail. */
function rayPath(length: number, width: number) {
  const tail = round(-length * 0.38)
  const head = -length + width
  return `M0 ${tail} C${width * 0.3} ${round(-length * 0.6)} ${width} ${head - width * 2} ${width} ${head} A${width} ${width} 0 0 0 ${-width} ${head} C${-width} ${head - width * 2} ${-width * 0.3} ${round(-length * 0.6)} 0 ${tail} Z`
}

const RAYS = Array.from({ length: 18 }, (_, i) => ({
  angle: i * 20,
  d: rayPath((i % 2 ? 76 : 94) + (scatter(i, 2) - 0.5) * 10, i % 2 ? 2.6 : 3.2),
}))
/** A second, shorter crown of rays between the first, in the second colour. */
const INNER_RAYS = Array.from({ length: 18 }, (_, i) => ({
  angle: i * 20 + 10,
  d: rayPath(56 + (scatter(i, 6) - 0.5) * 8, 2),
}))
const CRACKLE = Array.from({ length: 9 }, (_, i) => ({
  angle: i * 40 + 22,
  r: 100 + scatter(i, 3) * 10,
  size: 1.4 + scatter(i, 4) * 1.2,
}))

/**
 * viewBox −100 −100 200 200: rays in the first colour, a ring of sparks in the second, crackles.
 * In the night sky the heads burn white; `onLight` (on a white card) they stay coloured, a shade deeper.
 */
function Burst({
  colors,
  size,
  onLight = false,
  className,
  style,
}: {
  colors: [string, string]
  size: number
  onLight?: boolean
  className?: string
  style?: CSSProperties
}) {
  const ray = useSvgId("ray")
  const inner = useSvgId("inner")
  const [head, ring] = colors
  const tip = onLight ? mix(head, "black", 82) : "white"
  return (
    <svg
      aria-hidden
      viewBox="-100 -100 200 200"
      width={size}
      height={size}
      className={className}
      style={style}
      overflow="visible"
    >
      <defs>
        <linearGradient id={ray} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={head} stopOpacity="0" />
          <stop offset="0.65" stopColor={head} stopOpacity={onLight ? 0.95 : 0.8} />
          <stop offset="0.9" stopColor={onLight ? head : mix(head, "white", 55)} />
          <stop offset="1" stopColor={tip} />
        </linearGradient>
        <linearGradient id={inner} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={ring} stopOpacity="0" />
          <stop offset="0.7" stopColor={ring} stopOpacity="0.9" />
          <stop offset="1" stopColor={onLight ? ring : mix(ring, "white", 40)} />
        </linearGradient>
      </defs>
      {RAYS.map((r) => (
        <path key={r.angle} d={r.d} transform={`rotate(${r.angle})`} fill={`url(#${ray})`} />
      ))}
      {INNER_RAYS.map((r) => (
        <path key={r.angle} d={r.d} transform={`rotate(${r.angle})`} fill={`url(#${inner})`} />
      ))}
      {CRACKLE.map((c) => (
        <circle
          key={c.angle}
          cy={-c.r}
          r={c.size}
          fill={onLight ? ring : "white"}
          transform={`rotate(${c.angle})`}
        />
      ))}
    </svg>
  )
}

// ---- PoliNetwork's firework: a shell that bursts into the logo ------------------------------------

/** PoliNetwork's blue, lit up against the night: for rays and sparks. */
const PN_LIT = "oklch(76% 0.11 255)"

const deg = (radians: number) => round((radians * 180) / Math.PI)

/** A comet from the centre to each node: its angle and length. */
const PN_TRAILS = PN_NODES.map((node) => ({
  node,
  angle: deg(Math.atan2(node.y, node.x)),
  length: round(Math.hypot(node.x, node.y)),
}))
/** The solid links, drawn one after the other from their first node. */
const PN_DRAWN = PN_LINKS.map(([a, b]) => {
  const [from, to] = [PN_NODES[a], PN_NODES[b]]
  return {
    key: `${a}-${b}`,
    x: from.x,
    y: from.y,
    angle: deg(Math.atan2(to.y - from.y, to.x - from.x)),
    length: round(Math.hypot(to.x - from.x, to.y - from.y)),
  }
})
/** The white ring of the logo, as a circle of crackling sparks. */
const PN_RING = Array.from({ length: 30 }, (_, i) => {
  const angle = (i / 30) * Math.PI * 2
  return { x: round(Math.sin(angle) * 9.5), y: round(-Math.cos(angle) * 9.5), r: i % 2 ? 0.34 : 0.48 }
})
const PN_RAYS = Array.from({ length: 16 }, (_, i) => ({
  angle: i * 22.5,
  d: rayPath((i % 2 ? 74 : 96) + (scatter(i, 31) - 0.5) * 10, i % 2 ? 2.4 : 3),
}))

/**
 * A shell that bursts into PoliNetwork's logo: rays in blue and white, six sparks flying out to the
 * six nodes, the links drawing between them, a blue glow for the disc and a ring of crackles, then it
 * all droops and fades. viewBox −15 −15 30 30, the logo in −10…10. Its timing comes from
 * `--pn-time` and `--pn-delay`; standing still (reduced motion), it is the finished logo.
 */
function PnFirework({
  size,
  onLight = false,
  className,
  style,
}: {
  size: number
  onLight?: boolean
  className?: string
  style?: CSSProperties
}) {
  const disc = useSvgId("pn-disc")
  const ray = useSvgId("pn-ray")
  const trail = useSvgId("pn-trail")
  const [rayInk, rayTip] = onLight ? [PN.blue, mix(PN.blue, "white", 60)] : [PN_LIT, "white"]
  return (
    <svg
      aria-hidden
      viewBox="-15 -15 30 30"
      width={size}
      height={size}
      className={`new-year-pn ${className ?? ""}`}
      style={style}
      overflow="visible"
    >
      <defs>
        <radialGradient id={disc}>
          <stop offset="0" stopColor={mix(PN.blue, "white", 82)} />
          <stop offset="0.6" stopColor={PN.blue} />
          <stop offset="0.84" stopColor={PN.blue} stopOpacity="0.92" />
          <stop offset="1" stopColor={PN.blue} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ray} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={rayInk} stopOpacity="0" />
          <stop offset="0.7" stopColor={rayInk} stopOpacity="0.85" />
          <stop offset="1" stopColor={rayTip} />
        </linearGradient>
        <linearGradient id={trail} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={onLight ? PN.blue : PN_LIT} stopOpacity="0" />
          <stop offset="1" stopColor={onLight ? PN.blue : "white"} />
        </linearGradient>
      </defs>
      <g className="new-year-pn-rays">
        <g transform="scale(0.14)">
          {PN_RAYS.map((r) => (
            <path key={r.angle} d={r.d} transform={`rotate(${r.angle})`} fill={`url(#${ray})`} />
          ))}
        </g>
      </g>
      <circle r="11.4" fill={`url(#${disc})`} className="new-year-pn-disc" />
      <g fill={PN.white}>
        {PN_RING.map((spark, i) => (
          <circle
            key={`${spark.x}-${spark.y}`}
            cx={spark.x}
            cy={spark.y}
            r={spark.r}
            className="new-year-pn-ring"
            style={{ "--i": i % 10 } as CSSProperties}
          />
        ))}
      </g>
      {PN_TRAILS.map(({ node, angle, length }) => (
        <g key={node.x} transform={`rotate(${angle})`}>
          <path
            d={`M0 0 L${length} ${-node.r * 0.7} L${length} ${node.r * 0.7} Z`}
            fill={`url(#${trail})`}
            className="new-year-pn-trail"
          />
        </g>
      ))}
      <g
        stroke={PN.white}
        strokeWidth="0.24"
        strokeLinecap="round"
        strokeDasharray="0.01 0.4"
        className="new-year-pn-dotted"
      >
        {PN_DOTTED.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={PN_NODES[a].x}
            y1={PN_NODES[a].y}
            x2={PN_NODES[b].x}
            y2={PN_NODES[b].y}
          />
        ))}
      </g>
      {PN_DRAWN.map((link, i) => (
        <g key={link.key} transform={`translate(${link.x} ${link.y}) rotate(${link.angle})`}>
          <rect
            x="0"
            y="-0.25"
            width={link.length}
            height="0.5"
            rx="0.25"
            fill={PN.white}
            className="new-year-pn-link"
            style={{ "--i": i } as CSSProperties}
          />
        </g>
      ))}
      {PN_NODES.map((node) => (
        <g key={node.x} transform={`translate(${node.x} ${node.y})`}>
          <circle
            r={node.r}
            fill={PN.white}
            // On a white card the flying sparks need an edge; on the disc it disappears into the blue.
            stroke={onLight ? PN.blue : undefined}
            strokeWidth={onLight ? 0.35 : undefined}
            className="new-year-pn-node"
            style={{ "--x": `${-node.x}px`, "--y": `${-node.y}px` } as CSSProperties}
          />
        </g>
      ))}
    </svg>
  )
}

// ---- the scene -------------------------------------------------------------------------------

const FIREWORKS: {
  x: string
  y: string
  size: number
  colors: [string, string]
  duration: number
  delay: number
  rise: number
}[] = [
  { x: "15%", y: "27%", size: 150, colors: [NY.champagne, NY.white], duration: 6.2, delay: -0.3, rise: 300 },
  { x: "84%", y: "24%", size: 126, colors: [NY.magenta, NY.champagne], duration: 7, delay: -2.6, rise: 280 },
  // PoliNetwork's: blue and white.
  { x: "56%", y: "34%", size: 170, colors: [PN_LIT, NY.white], duration: 7.6, delay: -4.8, rise: 340 },
  { x: "22%", y: "55%", size: 118, colors: [NY.silver, NY.magenta], duration: 6.6, delay: -5.4, rise: 240 },
  { x: "80%", y: "52%", size: 140, colors: [NY.white, PN_LIT], duration: 8, delay: -1.4, rise: 260 },
]

/**
 * Where PoliNetwork's own firework bursts: in the strip of sky between the header and the card on a
 * phone, and once more beside the card on wide screens.
 */
const PN_FIREWORKS = [
  { left: "71%", top: "max(118px, 15%)", size: 112, duration: 8, delay: -0.6, rise: 260, wide: false },
  { left: "13%", top: "40%", size: 150, duration: 9, delay: -5.2, rise: 300, wide: true },
]

function PnFireworkInSky({ left, top, size, duration, delay, rise, wide }: (typeof PN_FIREWORKS)[number]) {
  const timing = { animationDuration: `${duration}s`, animationDelay: `${delay}s` }
  return (
    <div className={wide ? "absolute hidden md:block" : "absolute"} style={{ left, top }}>
      <span
        className="new-year-rocket absolute top-0 -left-px block h-16 w-0.5 rounded-full"
        style={
          {
            ...timing,
            "--rise": `${rise}px`,
            background: `linear-gradient(${NY.white}, ${PN_LIT} 20%, transparent)`,
          } as CSSProperties
        }
      />
      <span
        className="new-year-glow absolute block rounded-full"
        style={{
          ...timing,
          width: size * 1.6,
          height: size * 1.6,
          left: -size * 0.8,
          top: -size * 0.8,
          background: `radial-gradient(closest-side, ${mix(PN_LIT, "transparent", 30)}, transparent)`,
        }}
      />
      <PnFirework
        size={size}
        className="absolute"
        style={
          {
            left: -size / 2,
            top: -size / 2,
            "--pn-time": `${duration}s`,
            "--pn-delay": `${delay}s`,
          } as CSSProperties
        }
      />
    </div>
  )
}

function Firework({ x, y, size, colors, duration, delay, rise }: (typeof FIREWORKS)[number]) {
  const timing = { animationDuration: `${duration}s`, animationDelay: `${delay}s` }
  return (
    <div className="absolute" style={{ left: x, top: y }}>
      <span
        className="new-year-rocket absolute top-0 -left-px block h-16 w-0.5 rounded-full"
        style={
          {
            ...timing,
            "--rise": `${rise}px`,
            background: `linear-gradient(${NY.white}, ${colors[0]} 20%, transparent)`,
          } as CSSProperties
        }
      />
      <span
        className="new-year-glow absolute block rounded-full"
        style={{
          ...timing,
          width: size,
          height: size,
          left: -size / 2,
          top: -size / 2,
          background: `radial-gradient(closest-side, ${mix(colors[0], "transparent", 22)}, transparent)`,
        }}
      />
      <Burst
        colors={colors}
        size={size}
        className="new-year-burst absolute"
        style={{ ...timing, left: -size / 2, top: -size / 2 }}
      />
    </div>
  )
}

const SKY_LOW = "oklch(33% 0.13 318)"
const FRONT = "oklch(14% 0.04 278)"
const MIDDLE = "oklch(19% 0.055 284)"
const BACK = "oklch(24% 0.075 292)"
const LIT = "oklch(84% 0.12 80)"

const STARS = Array.from({ length: 18 }, (_, i) => ({
  left: round(scatter(i, 1) * 100),
  top: round(11 + scatter(i, 2) * 58),
  size: round(1.5 + scatter(i, 3) * 1.6),
  twinkle: i % 2 === 0,
  delay: round(-scatter(i, 4) * 4),
  duration: round(2.6 + scatter(i, 5) * 3),
}))

const GLINTS = [
  { left: "8%", top: "36%", size: 12, delay: -0.6 },
  { left: "70%", top: "15%", size: 10, delay: -2.1 },
  { left: "93%", top: "62%", size: 9, delay: -1.3 },
]

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: SKY_LOW }}
    >
      {/* As tall as the small viewport (above mobile toolbars), or the box it lives in when smaller. */}
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(48rem 18rem at 50% 100%, oklch(52% 0.2 335 / 0.5), transparent 70%), radial-gradient(60rem 30rem at 50% 115%, oklch(55% 0.16 300 / 0.45), transparent 70%), linear-gradient(to bottom, oklch(14% 0.045 268) 0%, oklch(19% 0.07 274) 40%, oklch(26% 0.11 290) 78%, ${SKY_LOW} 100%)`,
        }}
      >
        {STARS.map((star) => (
          <span
            key={`${star.left}-${star.top}`}
            className={star.twinkle ? "new-year-twinkle absolute rounded-full" : "absolute rounded-full"}
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size,
              height: star.size,
              background: NY.silver,
              boxShadow: `0 0 ${star.size * 2}px ${mix(NY.silver, "transparent", 60)}`,
              opacity: star.twinkle ? undefined : 0.55,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
        {GLINTS.map((glint) => (
          <svg
            aria-hidden
            key={glint.left}
            viewBox="0 0 20 20"
            className="new-year-twinkle absolute"
            style={{ left: glint.left, top: glint.top, width: glint.size, animationDelay: `${glint.delay}s` }}
          >
            <path d={SPARKLE_PATH} fill={NY.champagneLight} />
          </svg>
        ))}
        {FIREWORKS.map((firework) => (
          <Firework key={firework.x} {...firework} />
        ))}
        {PN_FIREWORKS.map((firework) => (
          <PnFireworkInSky key={firework.left} {...firework} />
        ))}
        <Skyline />
      </div>
    </div>
  )
}

/** Low blocks of the city behind, between the towers: [x, width, height]. */
const BACK_BLOCKS: [number, number, number][] = [
  [0, 46, 52],
  [44, 38, 70],
  [80, 52, 58],
  [130, 34, 84],
  [162, 48, 62],
  [208, 40, 76],
  [246, 56, 56],
  [300, 26, 92],
  [372, 44, 66],
  [414, 36, 80],
  [448, 52, 60],
  [498, 40, 72],
  [536, 54, 64],
  [580, 44, 74],
  [676, 36, 60],
  [1090, 52, 68],
  [1130, 40, 84],
  [1172, 46, 78],
  [1216, 44, 60],
  [1258, 30, 70],
  [1392, 46, 74],
  [1436, 38, 58],
  [1472, 50, 82],
  [1520, 40, 64],
  [1558, 42, 54],
]

/** The houses in front, with pitched or flat roofs: [x, width, height, pitched]. */
const FRONT_BLOCKS: [number, number, number, boolean][] = [
  [0, 60, 34, false],
  [58, 44, 46, true],
  [100, 62, 38, false],
  [160, 40, 52, true],
  [198, 70, 40, false],
  [266, 46, 56, true],
  [310, 58, 42, false],
  [366, 42, 50, true],
  [406, 66, 36, false],
  [470, 48, 54, true],
  [516, 60, 44, false],
  [574, 44, 58, true],
  [616, 98, 50, false],
  [886, 22, 40, false],
  [998, 46, 46, true],
  [1042, 62, 40, false],
  [1102, 44, 54, true],
  [1144, 68, 38, false],
  [1210, 46, 50, true],
  [1254, 60, 42, false],
  [1312, 42, 56, true],
  [1352, 66, 38, false],
  [1416, 46, 52, true],
  [1460, 62, 40, false],
  [1520, 44, 50, true],
  [1562, 38, 36, false],
]

const GROUND = 180

function blockPath([x, width, height, pitched]: [number, number, number, boolean?]) {
  const top = GROUND - height
  return pitched
    ? `M${x} ${GROUND} V${top + 8} L${x + width / 2} ${top} L${x + width} ${top + 8} V${GROUND} Z`
    : `M${x} ${GROUND} V${top} H${x + width} V${GROUND} Z`
}

/** Lit windows in the houses, two rows where the house is tall enough. */
const WINDOWS = FRONT_BLOCKS.flatMap(([x, width, height], b) =>
  Array.from({ length: Math.floor((width - 10) / 12) * (height > 45 ? 2 : 1) }, (_, i) => {
    const columns = Math.floor((width - 10) / 12)
    return {
      x: x + 8 + (i % columns) * 12,
      y: GROUND - height + 14 + Math.floor(i / columns) * 14,
      on: scatter(b * 10 + i, 12) > 0.62,
    }
  }).filter((window) => window.on),
)

/** Bosco Verticale: two towers with trees bulging from their balconies. */
const FOLIAGE = [
  { x: 1300, width: 28, top: 70 },
  { x: 1342, width: 24, top: 88 },
].flatMap(({ x, width, top }) =>
  Array.from({ length: Math.floor((GROUND - top) / 9) }, (_, i) => [
    { cx: x, cy: top + 4 + i * 9, r: 3.6 + scatter(i + x, 2) * 1.6 },
    { cx: x + width, cy: top + 4 + i * 9, r: 3.6 + scatter(i + x, 5) * 1.6 },
  ]).flat(),
)

/** The Duomo's facade: buttress pinnacles [x, top]. */
const PINNACLES: [number, number][] = [
  [714, 96],
  [738, 91],
  [760, 82],
  [840, 82],
  [862, 91],
  [886, 96],
  [781, 94],
  [819, 94],
]

function pinnacle(x: number, top: number) {
  return `M${x - 3.5} ${GROUND - 40} V${top + 12} L${x} ${top} L${x + 3.5} ${top + 12} Z`
}

/** Tiny spires on the roof behind the facade. */
const ROOF_SPIRES = Array.from({ length: 15 }, (_, i) => ({
  x: 728 + i * 10.4,
  top: 98 + Math.abs(7 - i) * 1.6 + scatter(i, 21) * 3,
}))

/**
 * viewBox 0 0 1600 180, drawn at its own size and centred: Milan at night. Behind, Torre Velasca,
 * the Pirelli, the UniCredit tower's spire and Bosco Verticale; in front, houses, the Galleria's arch
 * and the Duomo with its spires, its portals lit and the golden Madonnina on top.
 */
function Skyline() {
  const halo = useSvgId("madonnina")
  return (
    <>
      <div className="absolute inset-x-0 bottom-0 h-7" style={{ background: FRONT }} />
      <svg
        aria-hidden
        viewBox={`0 0 1600 ${GROUND}`}
        className="absolute bottom-0 left-1/2 h-[150px] w-[1334px] max-w-none -translate-x-1/2"
      >
        <defs>
          <radialGradient id={halo}>
            <stop offset="0" stopColor={NY.champagneLight} stopOpacity="0.9" />
            <stop offset="0.35" stopColor={NY.champagne} stopOpacity="0.35" />
            <stop offset="1" stopColor={NY.champagne} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* The city behind, a shade lighter in the haze. */}
        <g fill={BACK}>
          {BACK_BLOCKS.map((block) => (
            <path key={block[0]} d={blockPath(block)} />
          ))}
          {/* Allianz tower, with its two posts on top. */}
          <path d="M330 180 V34 H358 V180 Z M333 34 V18 H337 V34 Z M351 34 V18 H355 V34 Z" />
          {/* Torre Velasca: the shaft, the struts and the wider top floors. */}
          <path d="M626 180 V96 L618 82 V48 H623 V42 H633 V48 H650 V43 H658 V48 H666 V82 L658 96 V180 Z" />
          {/* The Pirelli, slim, under its floating roof. */}
          <path d="M1046 180 V60 L1051 55 H1073 L1078 60 V180 Z M1042 54 H1082 V50 H1042 Z" />
          {/* The UniCredit tower and its spire. */}
          <path d="M976 180 V78 Q996 60 1020 68 V180 Z M1009 70 L1013.5 16 L1017 68 Z" />
          {/* Bosco Verticale. */}
          <path d="M1300 180 V70 H1328 V180 Z M1342 180 V88 H1366 V180 Z" />
          {FOLIAGE.map((leaf) => (
            <circle key={`${leaf.cx}-${leaf.cy}`} cx={leaf.cx} cy={leaf.cy} r={leaf.r} />
          ))}
        </g>
        <circle cx="1013.5" cy="16" r="2.2" fill="oklch(65% 0.22 25)" className="new-year-blink" />

        {/* The back of the cathedral, between: the drum, the lantern, the great spire. */}
        <g fill={MIDDLE}>
          {ROOF_SPIRES.map((spire) => (
            <path
              key={spire.x}
              d={`M${spire.x - 2} 140 V${spire.top + 7} L${spire.x} ${spire.top} L${spire.x + 2} ${spire.top + 7} Z`}
            />
          ))}
          <path d="M784 120 V70 H816 V120 Z" />
          <path d="M780 72 V56 L782.5 50 L785 56 V72 Z M815 72 V56 L817.5 50 L820 56 V72 Z" />
          <path d="M790 72 V48 Q800 42 810 48 V72 Z" />
          <path d="M792 50 L800 14 L808 50 Z" />
          <path d="M794 50 V36 H806 V50 Z" />
        </g>
        <circle
          cx="800"
          cy="10"
          r="11"
          fill={`url(#${halo})`}
          className="new-year-halo"
          style={{ transformOrigin: "800px 10px" }}
        />
        <path d="M800 3 L802.2 9.5 L800.8 16 H799.2 L797.8 9.5 Z" fill={NY.champagne} />

        {/* The city in front. */}
        <g fill={FRONT}>
          {FRONT_BLOCKS.map((block) => (
            <path key={block[0]} d={blockPath(block)} />
          ))}
          {/* The Galleria: its triumphal arch rising above the cornice. */}
          <path d="M904 180 V124 H932 V110 Q950 96 968 110 V124 H996 V180 Z" />
          {/* The Duomo: the stepped facade… */}
          <path d="M711 180 V122 H738 V116 H760 V112 L800 92 L840 112 V116 H862 V122 H889 V180 Z" />
          {/* …its pinnacles, each with a statue on top. */}
          {PINNACLES.map(([x, top]) => (
            <g key={x}>
              <path d={pinnacle(x, top)} />
              <circle cx={x} cy={top - 1.5} r="1.6" />
            </g>
          ))}
          <path d="M798 92 V84 L800 80 L802 84 V92 Z" />
        </g>
        {/* The arch of the Galleria, lit inside. */}
        <path d="M941 180 V146 Q950 133 959 146 V180 Z" fill={LIT} opacity="0.4" />
        {/* The Duomo's portals and windows, glowing warm. */}
        <g fill={LIT}>
          <path d="M793 180 V164 L800 154 L807 164 V180 Z" opacity="0.55" />
          {[750, 774, 826, 850].map((x) => (
            <path key={x} d={`M${x - 3.5} 180 V170 L${x} 164 L${x + 3.5} 170 V180 Z`} opacity="0.4" />
          ))}
          {[726, 750, 774, 826, 850, 874].map((x) => (
            <path key={x} d={`M${x - 2} 154 V142 L${x} 138 L${x + 2} 142 V154 Z`} opacity="0.3" />
          ))}
          <path d="M796.5 146 V128 L800 122 L803.5 128 V146 Z" opacity="0.4" />
          {WINDOWS.map((window) => (
            <rect
              key={`${window.x}-${window.y}`}
              x={window.x}
              y={window.y}
              width="3.4"
              height="5"
              rx="0.5"
              opacity="0.38"
            />
          ))}
        </g>
      </svg>
    </>
  )
}

// ---- the waiting screen ---------------------------------------------------------------------

/** The years either side of midnight: from July, this one and the next; until June, the last and this one. */
function yearsAround(now: Date): [string, string] {
  const year = now.getFullYear()
  const [from, to] = now.getMonth() >= 6 ? [year, year + 1] : [year - 1, year]
  return [String(from), String(to)]
}

function Half({ digit, top, className }: { digit: string; top: boolean; className?: string }) {
  return (
    <span
      className={`new-year-half ${top ? "new-year-half-top" : "new-year-half-bottom"} ${className ?? ""}`}
    >
      <span className="new-year-glyph">{digit}</span>
      <span className="new-year-shade" />
    </span>
  )
}

/** One card of the flip clock: still, or turning from `from` to `to`. */
function FlipDigit({ from, to }: { from: string; to: string }) {
  return (
    <span className="relative block h-[54px] w-[38px] rounded-[7px] shadow-[0_3px_5px_rgb(0_0_0/0.45)] [perspective:200px]">
      {from === to ? (
        <>
          <Half digit={to} top />
          <Half digit={to} top={false} />
        </>
      ) : (
        <>
          <Half digit={to} top />
          <span className="new-year-half new-year-half-bottom">
            <span className="new-year-glyph">{from}</span>
            <span className="new-year-shade new-year-under" />
          </span>
          <Half digit={from} top className="new-year-flap-top" />
          <Half digit={to} top={false} className="new-year-flap-bottom" />
        </>
      )}
      {/* The split between the halves, and the hinges at its ends. */}
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-black/60" />
      <span className="absolute top-1/2 -left-[2px] h-2 w-[3px] -translate-y-1/2 rounded-[1px] bg-[oklch(67%_0.12_75)]" />
      <span className="absolute top-1/2 -right-[2px] h-2 w-[3px] -translate-y-1/2 rounded-[1px] bg-[oklch(67%_0.12_75)]" />
      {/* A soft shine on the upper half. */}
      <span className="pointer-events-none absolute inset-x-[3px] top-[2px] h-[10px] rounded-t-[5px] bg-gradient-to-b from-white/20 to-transparent" />
    </span>
  )
}

function FlipClock() {
  const [from, to] = yearsAround(new Date())
  return (
    <div className="relative">
      {/* A champagne-gold bezel round a black glass panel. */}
      <div
        className="relative rounded-[14px] p-[2px] shadow-[0_14px_22px_-12px_rgb(15_23_42/0.7)]"
        style={{
          background: `linear-gradient(160deg, ${NY.champagneLight}, ${NY.champagne} 35%, ${NY.champagneDeep} 70%, ${NY.champagne})`,
        }}
      >
        <div
          className="flex gap-[5px] rounded-[12px] p-[7px]"
          style={{
            background: "linear-gradient(180deg, oklch(22% 0.05 275), oklch(13% 0.035 275))",
            boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.18), inset 0 -2px 4px rgb(0 0 0 / 0.5)",
          }}
        >
          {to.split("").map((digit, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the four places of the year
            <FlipDigit key={i} from={from[i] ?? digit} to={digit} />
          ))}
        </div>
      </div>
      {/* Two little feet. */}
      <div className="flex justify-between px-6">
        {[0, 1].map((foot) => (
          <span
            key={foot}
            className="block h-[5px] w-5 rounded-b-md"
            style={{ background: `linear-gradient(${NY.champagneDeep}, oklch(52% 0.1 72))` }}
          />
        ))}
      </div>
    </div>
  )
}

const BUBBLES = [
  { x: 28, r: 2.4, delay: 0, sway: "-7px" },
  { x: 33, r: 1.7, delay: 0.25, sway: "6px" },
  { x: 26, r: 1.4, delay: 0.5, sway: "-3px" },
  { x: 34, r: 2.6, delay: 0.8, sway: "9px" },
  { x: 30, r: 1.8, delay: 1.1, sway: "-10px" },
  { x: 31, r: 1.3, delay: 1.35, sway: "4px" },
]

const DROPS = Array.from({ length: 11 }, (_, i) => {
  const angle = ((i / 10) * 110 - 55) * (Math.PI / 180)
  const distance = 16 + scatter(i, 40) * 14
  return {
    x: round(30 + Math.sin(angle) * distance),
    y: round(10 - Math.cos(angle) * distance),
    r: round(0.9 + scatter(i, 41) * 1.1),
  }
})

/** viewBox 0 0 60 170: a bottle of champagne, foil and label in gold; the cork flies off. */
function Bottle({ className }: { className?: string }) {
  const glass = useSvgId("bottle")
  const foil = useSvgId("foil")
  const label = useSvgId("label")
  const cork = useSvgId("cork")
  const foam = useSvgId("foam")
  const floor = useSvgId("floor")
  return (
    <svg aria-hidden viewBox="0 0 60 170" className={className} overflow="visible">
      <defs>
        <linearGradient id={glass} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="oklch(20% 0.04 165)" />
          <stop offset="0.25" stopColor="oklch(40% 0.07 162)" />
          <stop offset="0.55" stopColor="oklch(29% 0.06 163)" />
          <stop offset="1" stopColor="oklch(15% 0.03 165)" />
        </linearGradient>
        <linearGradient id={foil} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={NY.champagneDeep} />
          <stop offset="0.3" stopColor={NY.champagneLight} />
          <stop offset="0.55" stopColor={NY.champagne} />
          <stop offset="1" stopColor="oklch(55% 0.11 72)" />
        </linearGradient>
        <linearGradient id={label} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(99% 0.01 90)" />
          <stop offset="1" stopColor="oklch(92% 0.04 85)" />
        </linearGradient>
        <linearGradient id={cork} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="oklch(62% 0.07 65)" />
          <stop offset="0.45" stopColor="oklch(80% 0.07 75)" />
          <stop offset="1" stopColor="oklch(55% 0.07 60)" />
        </linearGradient>
        <radialGradient id={foam} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="white" />
          <stop offset="0.7" stopColor={NY.champagneLight} />
          <stop offset="1" stopColor={NY.champagne} />
        </radialGradient>
        <radialGradient id={floor}>
          <stop offset="0" stopColor="#0f172a" stopOpacity="0.3" />
          <stop offset="1" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="30" cy="165" rx="27" ry="4" fill={`url(#${floor})`} />
      <g className="new-year-shake">
        {/* The glass: a long neck, round shoulders, a deep bottle-green body with its shine. */}
        <path
          d="M24.5 18 V50 C24.5 62 8 68 8 88 V155 Q8 164 17 164 H43 Q52 164 52 155 V88 C52 68 35.5 62 35.5 50 V18 Z"
          fill={`url(#${glass})`}
        />
        <path d="M14 96 V150" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.28" />
        <path
          d="M18.5 74 C14 78 12.5 83 12.5 88"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.3"
        />
        <path d="M47 92 V152" stroke="black" strokeWidth="2" strokeLinecap="round" opacity="0.25" />
        {/* The label: cream paper, a gold frame, the spark, two gold rules. */}
        <rect
          x="11.5"
          y="98"
          width="37"
          height="40"
          rx="5"
          fill={`url(#${label})`}
          stroke={NY.champagneDeep}
          strokeWidth="1.2"
        />
        <rect
          x="14"
          y="100.5"
          width="32"
          height="35"
          rx="3.5"
          fill="none"
          stroke={NY.champagne}
          strokeWidth="0.7"
        />
        {/* PoliNetwork's own cuvée: the logo on the label. */}
        <PnLogo x={30} y={111.5} size={14} />
        <path
          d="M21 124.5 H39 M24 129 H36"
          stroke={NY.champagneDeep}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {/* The foil round the neck, torn in points on the shoulders, with its midnight collar. */}
        <path
          d="M23 13 H37 V50 C37 55 40 59 43.5 63 L40 66 L37 63.5 L33.5 67 L30 64 L26.5 67 L23 63.5 L20 66 L16.5 63 C20 59 23 55 23 50 Z"
          fill={`url(#${foil})`}
        />
        <path d="M25.5 20 V48" stroke="white" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
        <rect x="22.4" y="38" width="15.2" height="8" rx="1" fill={PN.blue} />
        <path d="M22.4 38.6 H37.6 M22.4 45.4 H37.6" stroke={NY.champagne} strokeWidth="0.8" />
        <path d={SPARK} transform="translate(27.2 39.2) scale(0.28)" fill={NY.champagne} />
        {/* The open mouth, seen once the cork is gone. */}
        <ellipse cx="30" cy="13.5" rx="5.6" ry="1.8" fill="oklch(15% 0.03 165)" />
        {/* Spray, foam and bubbles, once it pops. */}
        <g className="new-year-spray">
          {DROPS.map((drop) => (
            <circle key={`${drop.x}-${drop.y}`} cx={drop.x} cy={drop.y} r={drop.r} fill={NY.champagneLight} />
          ))}
        </g>
        <path
          className="new-year-foam"
          d="M30 14 C21 14 19.5 7 23.5 3.5 C21.5 -3 28 -7.5 31 -4 C35 -8.5 41.5 -2.5 37.5 2.5 C41.5 7 39 14 30 14 Z"
          fill={`url(#${foam})`}
          stroke={NY.champagne}
          strokeWidth="0.6"
        />
        {BUBBLES.map((bubble) => (
          <circle
            key={bubble.x}
            cx={bubble.x}
            cy="0"
            r={bubble.r}
            fill={NY.champagneLight}
            fillOpacity="0.7"
            stroke={NY.champagneDeep}
            strokeWidth="0.6"
            className="new-year-bubble"
            style={{ animationDelay: `${bubble.delay}s`, "--sway": bubble.sway } as CSSProperties}
          />
        ))}
        {/* The cork in its wire cage, about to go. */}
        <g className="new-year-cork">
          <path d="M24.5 14 V7.5 Q24.5 2 30 2 Q35.5 2 35.5 7.5 V14 Z" fill={`url(#${cork})`} />
          <path
            d="M25.5 14 L28 5 M34.5 14 L32 5 M24.6 10 H35.4"
            stroke={NY.silverDeep}
            strokeWidth="0.8"
            fill="none"
          />
          <ellipse
            cx="30"
            cy="3.6"
            rx="4.6"
            ry="1.6"
            fill={`url(#${foil})`}
            stroke={NY.champagneDeep}
            strokeWidth="0.5"
          />
        </g>
      </g>
    </svg>
  )
}

const HERO_BURSTS: { left: number; top: number; size: number; colors: [string, string]; delay: number }[] = [
  // Kept inside the card's padding: higher, they would spill over its top edge onto the sky.
  { left: -4, top: 8, size: 84, colors: [NY.champagneDeep, NY.magenta], delay: 0.45 },
  { left: 160, top: -4, size: 70, colors: [NY.magenta, NY.champagneDeep], delay: 0.9 },
]

const HERO_GLINTS = [
  { left: "2%", top: "56%", size: 11, delay: -0.4 },
  { left: "62%", top: "30%", size: 9, delay: -1.6 },
  { left: "95%", top: "8%", size: 12, delay: -2.4 },
]

function Hero() {
  // The clock sits left and the bottle right: on a narrow phone they just come closer.
  return (
    <div aria-hidden className="relative mx-auto mb-8 h-48 w-[17rem] max-w-full">
      {HERO_BURSTS.map((burst) => (
        <Burst
          key={burst.left}
          colors={burst.colors}
          size={burst.size}
          onLight
          className="new-year-hero-burst absolute"
          style={{ left: burst.left, top: burst.top, animationDelay: `${burst.delay}s` }}
        />
      ))}
      {HERO_GLINTS.map((glint) => (
        <svg
          aria-hidden
          key={glint.left}
          viewBox="0 0 20 20"
          className="new-year-twinkle absolute"
          style={{ left: glint.left, top: glint.top, width: glint.size, animationDelay: `${glint.delay}s` }}
        >
          <path d={SPARKLE_PATH} fill={NY.champagneDeep} />
        </svg>
      ))}
      {/* PoliNetwork's shell goes up as the cork pops (a third of the way into the 9 s loop). */}
      <PnFirework
        size={104}
        onLight
        className="absolute"
        style={{ left: 66, top: -16, "--pn-time": "9s", "--pn-delay": "1.6s" } as CSSProperties}
      />
      <div className="absolute bottom-3 left-1">
        <FlipClock />
      </div>
      <Bottle className="absolute right-1 bottom-2 w-[50px] -rotate-[10deg]" />
    </div>
  )
}

// ---- the piggy bank's hat, and what falls in small boxes ------------------------------------------

/** A party hat striped in PoliNetwork's blue and white, a champagne brim and a tinsel pompom. */
function Topper() {
  const clip = useSvgId("hat")
  const shade = useSvgId("hat-shade")
  const pompom = useSvgId("pompom")
  const cone = "M-11.5 0 L0.5 -25 L11.5 0 Q0 3.5 -11.5 0 Z"
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={cone} />
        </clipPath>
        <linearGradient id={shade} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0.28" />
          <stop offset="0.45" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="black" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={pompom} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="white" />
          <stop offset="0.45" stopColor={NY.champagne} />
          <stop offset="1" stopColor={NY.champagneDeep} />
        </radialGradient>
      </defs>
      <path d={cone} fill={PN.blue} />
      <g clipPath={`url(#${clip})`}>
        {[-22, -13, -4, 5].map((y) => (
          <path key={y} d={`M-16 ${y + 6} L16 ${y - 4} V${y} L-16 ${y + 10} Z`} fill={PN.white} />
        ))}
        {[-17.5, -8.5, 0.5].map((y) => (
          <circle key={y} cx={y / 3} cy={y + 2} r="0.9" fill={NY.champagne} />
        ))}
        <rect x="-12" y="-26" width="24" height="30" fill={`url(#${shade})`} />
      </g>
      <path d={cone} fill="none" stroke={PN.navy} strokeWidth="0.8" strokeLinejoin="round" opacity="0.6" />
      {/* The brim and the pompom of tinsel. */}
      <path d="M-12 -1 Q0 3 12 -1 L12.5 1.6 Q0 6 -12.5 1.6 Z" fill={NY.champagneDeep} />
      <path d="M-11 -0.4 Q0 3.2 11 -0.4" stroke={NY.champagneLight} strokeWidth="0.8" fill="none" />
      <g stroke={NY.champagneDeep} strokeWidth="1" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <path key={angle} d="M0 -3 V-6" transform={`translate(0.5 -26) rotate(${angle})`} />
        ))}
      </g>
      <circle cx="0.5" cy="-26" r="3.6" fill={`url(#${pompom})`} />
    </g>
  )
}

const GLITTER = Array.from({ length: 14 }, (_, i) => ({
  left: round(4 + scatter(i, 50) * 92),
  size: round(7 + scatter(i, 51) * 6),
  color: [NY.champagneDeep, NY.champagne, NY.silverDeep][i % 3] as string,
  duration: round(5 + scatter(i, 52) * 4),
  delay: round(-scatter(i, 53) * 9),
  drift: round((scatter(i, 54) - 0.5) * 40),
  spin: Math.round(180 + scatter(i, 55) * 360),
}))

const STREAMERS = Array.from({ length: 6 }, (_, i) => ({
  left: round(((i + 0.5) / 6) * 100 + (scatter(i, 60) - 0.5) * 10),
  color: [NY.magenta, NY.champagneDeep, PN.blue, NY.cyan, PN.navy, NY.indigo][i % 6] as string,
  duration: round(7 + scatter(i, 61) * 4),
  delay: round(-scatter(i, 62) * 11),
  drift: round((scatter(i, 63) - 0.5) * 60),
  spin: Math.round((scatter(i, 64) > 0.5 ? 1 : -1) * (120 + scatter(i, 65) * 160)),
}))

/** Gold and silver glitter twinkling down, with a few curly streamers. */
function Particles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {GLITTER.map((piece) => (
        <svg
          aria-hidden
          key={piece.left}
          viewBox="0 0 20 20"
          width={piece.size}
          height={piece.size}
          className="new-year-glitter absolute -top-4"
          style={
            {
              left: `${piece.left}%`,
              animationDuration: `${piece.duration}s`,
              animationDelay: `${piece.delay}s`,
              "--drift": `${piece.drift}px`,
              "--spin": `${piece.spin}deg`,
            } as CSSProperties
          }
        >
          <path d={SPARKLE_PATH} fill={piece.color} />
        </svg>
      ))}
      {STREAMERS.map((streamer) => (
        <svg
          aria-hidden
          key={streamer.left}
          viewBox="0 0 10 40"
          width="8"
          height="32"
          className="new-year-streamer absolute -top-10"
          style={
            {
              left: `${streamer.left}%`,
              animationDuration: `${streamer.duration}s`,
              animationDelay: `${streamer.delay}s`,
              "--drift": `${streamer.drift}px`,
              "--spin": `${streamer.spin}deg`,
              "--fall": "18rem",
            } as CSSProperties
          }
        >
          <path
            d="M5 1.5 C9 6 1 10 5 15 C9 20 1 24 5 29 C9 34 1 37 5 38.5"
            stroke={streamer.color}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      ))}
    </div>
  )
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px)`
const sheen = (light: string, deep: string) => `linear-gradient(180deg, ${light}, ${deep})`

export const newYearLook: Look = {
  id: "new-year",
  Scene,
  strip: false,
  night: true,
  cards: true,
  motif: SPARK,
  colors: {
    light: NY.periwinkle,
    main: NY.indigo,
    deep: NY.midnight,
    accent: NY.champagne,
    accentDeep: NY.champagneDeep,
    accentInk: NY.navy,
    ink: NY.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: NY.midnight, text: NY.white },
      { fill: NY.champagne, text: NY.navy },
      { fill: PN.blue, text: NY.white },
      { fill: NY.silver, text: NY.navy },
      // A shade deeper than `magenta`, so the small white names read well (4.5:1).
      { fill: "oklch(55% 0.22 352)", text: NY.white },
      { fill: NY.champagneLight, text: NY.navy },
    ],
    mine: { fill: NY.cyan, text: NY.navy },
    rim: NY.navy,
    seam: NY.champagneDeep,
    bulbs: [NY.champagne, NY.white, NY.magenta, PN_LIT],
  },
  confetti: [NY.champagne, NY.silver, NY.magenta, PN.blue, NY.cyan, PN.white, NY.indigo, NY.champagneDeep],
  bars: {
    mine: stripes(NY.champagneDeep, NY.champagne),
    other: stripes(NY.silverDeep, NY.silver),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen(NY.indigo, NY.midnight), text: NY.white },
    weak: { fill: sheen(NY.white, NY.silver), text: NY.ink },
    mine: { fill: sheen(NY.champagneLight, NY.champagne), text: NY.navy },
    cap: null,
  },
  podium: [
    { fill: sheen(NY.champagneLight, NY.champagneDeep), text: NY.navy },
    { fill: sheen(NY.silver, NY.silverDeep), text: NY.navy },
    { fill: sheen(NY.rose, NY.roseDeep), text: NY.navy },
  ],
  Hero,
  Topper,
  Particles,
}
