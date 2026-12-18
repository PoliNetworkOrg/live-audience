import type { CSSProperties } from "react"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./mothers-day.css"

/**
 * Festa della mamma, the second Sunday of May: azaleas, the Italian flower of the day. Sprays of
 * azalea in pinks and blush white reach in from the corners of a soft pink and lilac morning,
 * petals drifting down and little hearts glinting; on the waiting screen a potted azalea in full
 * bloom, its pot tied with a ribbon, and a handmade card leaning against it. Azalea pink as the
 * main colour, lilac and a warm rose gold beside it: tender, not Valentine's red nor mimosa yellow.
 *
 * PoliNetwork's part: a handmade paper heart hanging on a PoliNetwork-blue ribbon below the header,
 * the logo stamped in it; on the waiting screen the pot's ribbon in PoliNetwork blue, knotted round
 * the logo.
 */

const M = {
  // The morning: petal white, blush, lilac haze…
  petal: "oklch(97% 0.014 350)",
  blush: "oklch(93% 0.035 352)",
  haze: "oklch(92% 0.035 315)",
  // …azalea pinks, from a pale edge to the magenta throat…
  azaleaPale: "oklch(95% 0.03 355)",
  azaleaLight: "oklch(86% 0.08 357)",
  azalea: "oklch(70% 0.17 357)",
  azaleaDeep: "oklch(52% 0.19 360)",
  freckle: "oklch(44% 0.17 358)",
  // …lilac…
  lilacLight: "oklch(88% 0.05 310)",
  lilac: "oklch(72% 0.09 308)",
  lilacDeep: "oklch(48% 0.1 305)",
  // …glossy leaves…
  leafLight: "oklch(70% 0.11 138)",
  leaf: "oklch(52% 0.1 145)",
  leafDeep: "oklch(37% 0.07 155)",
  wood: "oklch(48% 0.05 50)",
  // …rose gold, paper and ink.
  roseGold: "oklch(83% 0.075 45)",
  roseGoldDeep: "oklch(66% 0.09 40)",
  paper: "oklch(97% 0.016 85)",
  ink: "oklch(32% 0.08 345)",
  white: "oklch(100% 0 0)",
}

const r1 = (value: number) => Math.round(value * 10) / 10
const rad = (deg: number) => (deg * Math.PI) / 180

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** An azalea petal one unit long, pointing up from (0, 0): broad, its tip a little ruffled. */
const PETAL =
  "M0 0.05 C-0.3 -0.05 -0.58 -0.5 -0.44 -0.84 C-0.32 -1.04 -0.13 -0.97 0 -1.02 C0.13 -0.97 0.32 -1.04 0.44 -0.84 C0.58 -0.5 0.3 -0.05 0 0.05 Z"

/** The motif: an azalea flower, five petals round a centre, in the 0 0 20 20 box. */
const AZALEA_MOTIF = Array.from({ length: 5 }, (_, k) => {
  const a = rad(-90 + k * 72)
  const len = 9.4
  // Each petal's outline, rotated about the centre (10, 10.4).
  const points = PETAL.replace(/[MCZ]/g, (m) => ` ${m} `)
    .trim()
    .split(/\s+/)
  let d = ""
  let i = 0
  while (i < points.length) {
    const token = points[i] as string
    if (token === "M" || token === "C" || token === "Z") {
      d += token
      i++
      continue
    }
    const x = Number(token) * len
    const y = Number(points[i + 1]) * len
    const rx = x * Math.cos(a + Math.PI / 2) - y * Math.sin(a + Math.PI / 2)
    const ry = x * Math.sin(a + Math.PI / 2) + y * Math.cos(a + Math.PI / 2)
    d += `${r1(10 + rx)} ${r1(10.4 + ry)} `
    i += 2
  }
  return d.trim()
}).join(" ")

// ---- an azalea ----------------------------------------------------------------------------------

/** The flower's colourways: petal edge, middle and throat. */
const TONES = [
  { edge: M.azaleaLight, mid: M.azalea, throat: M.azaleaDeep },
  { edge: M.azaleaPale, mid: M.azaleaLight, throat: M.azalea },
  { edge: M.white, mid: M.azaleaPale, throat: M.azaleaLight },
] as const

function AzaleaDefs({ id }: { id: string }) {
  return (
    <defs>
      {TONES.map((tone, i) => (
        <linearGradient key={tone.edge} id={`${id}-p${i}`} x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor={tone.throat} />
          <stop offset="0.45" stopColor={tone.mid} />
          <stop offset="1" stopColor={tone.edge} />
        </linearGradient>
      ))}
      <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" stopColor={M.leafLight} />
        <stop offset="0.5" stopColor={M.leaf} />
        <stop offset="1" stopColor={M.leafDeep} />
      </linearGradient>
    </defs>
  )
}

/** The freckles on the upper petal, and the stamens curving up out of the throat. */
const FRECKLES = Array.from({ length: 9 }, (_, i) => ({
  key: i,
  x: r1((scatter(i, 3) - 0.5) * 0.34),
  y: r1(-0.22 - scatter(i, 4) * 0.36),
  r: r1(0.025 + scatter(i, 5) * 0.025),
}))
const STAMENS = [-34, -16, 0, 14, 30].map((angle, i) => {
  const len = 0.95 + scatter(i, 9) * 0.25
  const a = rad(angle - 90)
  const x = Math.cos(a) * len
  const y = Math.sin(a) * len
  return {
    d: `M0 0 Q${r1(x * 0.3 + 0.05)} ${r1(y * 0.6)} ${r1(x)} ${r1(y)}`,
    x: r1(x),
    y: r1(y),
  }
})

/**
 * An azalea centred on (x, y), `s` its petals' length, turned by `rot` and squashed by `tilt` when
 * seen a little from the side.
 */
function Azalea({
  id,
  x,
  y,
  s,
  rot = 0,
  tilt = 1,
  tone = 0,
}: {
  id: string
  x: number
  y: number
  s: number
  rot?: number
  tilt?: number
  tone?: number
}) {
  const palette = TONES[tone] as (typeof TONES)[number]
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${r1(s * tilt * 100) / 100})`}>
      {/* The lower petals first, the upper one with its freckles on top. */}
      {[2, 3, 1, 4, 0].map((k) => (
        <path key={k} d={PETAL} transform={`rotate(${k * 72})`} fill={`url(#${id}-p${tone})`} />
      ))}
      <g fill={M.freckle} opacity="0.75">
        {FRECKLES.map((dot) => (
          <circle key={dot.key} cx={dot.x} cy={dot.y} r={dot.r} />
        ))}
      </g>
      {/* Soft folds down each petal. */}
      <path
        d="M0 -0.2 V-0.8 M0.19 0.06 L0.76 0.25 M-0.19 0.06 L-0.76 0.25 M0.12 0.16 L0.47 0.65 M-0.12 0.16 L-0.47 0.65"
        stroke={M.white}
        strokeWidth="0.03"
        opacity="0.6"
        strokeLinecap="round"
      />
      <circle r="0.16" fill={palette.throat} />
      <g fill="none" stroke={palette.throat} strokeWidth="0.025" strokeLinecap="round">
        {STAMENS.map((stamen) => (
          <path key={stamen.d} d={stamen.d} />
        ))}
      </g>
      {STAMENS.map((stamen) => (
        <circle key={stamen.d} cx={stamen.x} cy={stamen.y} r="0.045" fill={M.freckle} />
      ))}
    </g>
  )
}

/** A glossy azalea leaf one unit long along +x. */
const LEAF = "M0 0 C0.26 -0.26 0.72 -0.27 1 0 C0.72 0.27 0.26 0.26 0 0 Z"

function Leaf({ id, x, y, s, rot }: { id: string; x: number; y: number; s: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={LEAF} fill={`url(#${id}-leaf)`} />
      <path d="M0.04 0 Q0.5 -0.02 0.94 0" stroke={M.leafLight} strokeWidth="0.03" fill="none" opacity="0.8" />
      <path
        d="M0.2 -0.08 C0.4 -0.17 0.6 -0.17 0.78 -0.1"
        stroke="white"
        strokeWidth="0.04"
        fill="none"
        opacity="0.35"
      />
    </g>
  )
}

// ---- a spray of azalea ---------------------------------------------------------------------------

interface Truss {
  x: number
  y: number
  leaves: { x: number; y: number; s: number; rot: number }[]
  flowers: { x: number; y: number; s: number; rot: number; tilt: number; tone: number }[]
}

/**
 * A spray along +x from (0, 0): a woody stem forking into twigs, each ending in a rosette of leaves
 * and a truss of three or four flowers. `size` is a flower's petal length.
 */
function spray(len: number, size: number, salt: number) {
  let stems = `M0 0 Q${r1(len * 0.5)} ${r1(-len * 0.08)} ${r1(len)} 0 `
  const ends: [number, number][] = [[len, 0]]
  const forks = Math.max(1, Math.round(len / (size * 3.4)))
  for (let k = 1; k <= forks; k++) {
    const t = 0.3 + (0.5 * k) / (forks + 1)
    const side = k % 2 ? -1 : 1
    const bx = len * t
    const by = -len * 0.08 * 4 * t * (1 - t) * 0.5
    const ex = bx + size * (1.6 + scatter(k, salt) * 0.8)
    const ey = by + side * size * (1.8 + scatter(k, salt + 1) * 0.6)
    stems += `M${r1(bx)} ${r1(by)} Q${r1(bx + size * 0.6)} ${r1(by + side * size * 0.3)} ${r1(ex)} ${r1(ey)} `
    ends.push([r1(ex), r1(ey)])
  }
  const trusses: Truss[] = ends.map(([x, y], n) => {
    const leaves = Array.from({ length: 6 }, (_, i) => ({
      x,
      y,
      s: r1(size * (1.5 + scatter(i + n * 7, salt + 2) * 0.4)),
      rot: r1(i * 60 + scatter(i + n * 7, salt + 3) * 30),
    }))
    const count = 3 + Math.floor(scatter(n, salt + 4) * 2)
    const flowers = Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + scatter(n, salt + 5) * 2
      const d = i === 0 ? 0 : size * 0.85
      return {
        x: r1(x + Math.cos(a) * d),
        y: r1(y + Math.sin(a) * d * 0.8),
        s: r1(size * (0.9 + scatter(i + n * 5, salt + 6) * 0.25)),
        rot: r1((scatter(i + n * 5, salt + 7) - 0.5) * 60),
        tilt: r1(0.78 + scatter(i + n * 5, salt + 8) * 0.22),
        tone: Math.floor(scatter(i + n * 5, salt + 9) * 3),
      }
    })
    // The flower in the middle on top.
    flowers.reverse()
    return { x, y, leaves, flowers }
  })
  return { stems, trusses }
}

const SPRAYS = {
  long: spray(110, 11, 3),
  medium: spray(78, 10, 17),
  short: spray(46, 9, 29),
}

function Spray({ shape }: { shape: ReturnType<typeof spray> }) {
  const id = useSvgId("azalea")
  return (
    <g>
      <AzaleaDefs id={id} />
      <path d={shape.stems} stroke={M.wood} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {shape.trusses.map((truss) => (
        <g key={`${truss.x}-${truss.y}`}>
          {truss.leaves.map((leaf) => (
            <Leaf key={leaf.rot} id={id} {...leaf} />
          ))}
        </g>
      ))}
      {shape.trusses.map((truss) => (
        <g key={`${truss.x}-${truss.y}`}>
          {truss.flowers.map((flower) => (
            <Azalea key={`${flower.x}-${flower.y}`} id={id} {...flower} />
          ))}
        </g>
      ))}
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** Azalea petals drifting down, each turning as it falls. */
function petals(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      left: r1(scatter(i, salt) * 100),
      size: ([8, 11, 14][layer] as number) + Math.round(scatter(i, salt + 1) * 3),
      opacity: [0.5, 0.75, 0.95][layer] as number,
      duration: r1(([24, 19, 15][layer] as number) + scatter(i, salt + 2) * 6),
      delay: r1(-scatter(i, salt + 3) * 28),
      drift: Math.round((scatter(i, salt + 4) - 0.5) * 80),
      spin: `${Math.round(180 + scatter(i, salt + 5) * 360) * (i % 2 ? 1 : -1)}deg`,
      tone: Math.floor(scatter(i, salt + 6) * 3),
      fall,
    }
  })
}

const SCENE_PETALS = petals(14, 5, "calc(100svh + 2rem)")
const BOX_PETALS = petals(10, 19, "17rem")

function FallingPetal({ size, tone }: { size: number; tone: number }) {
  const id = useSvgId("petal")
  return (
    <svg viewBox="-0.7 -1.1 1.4 1.2" width={size} height={size} aria-hidden className="block">
      <AzaleaDefs id={id} />
      <path d={PETAL} fill={`url(#${id}-p${tone})`} />
    </svg>
  )
}

function PetalFall({ items }: { items: ReturnType<typeof petals> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((petal, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          className="mamma-fall absolute -top-4 block"
          style={
            {
              left: `${petal.left}%`,
              opacity: petal.opacity,
              animationDuration: `${petal.duration}s`,
              animationDelay: `${petal.delay}s`,
              "--drift": `${petal.drift}px`,
              "--fall": petal.fall,
              "--spin": petal.spin,
            } as CSSProperties
          }
        >
          <FallingPetal size={petal.size} tone={petal.tone} />
        </span>
      ))}
    </div>
  )
}

/** A heart, the little glints of this theme, in a 0 0 20 20 box. */
const HEART =
  "M10 18 C6 14.6 1.6 11.4 1.6 6.8 C1.6 3.8 3.8 1.8 6.4 1.8 C8 1.8 9.3 2.7 10 4 C10.7 2.7 12 1.8 13.6 1.8 C16.2 1.8 18.4 3.8 18.4 6.8 C18.4 11.4 14 14.6 10 18 Z"

const GLINTS = [
  { left: "22%", top: "26%", size: 10, delay: 0, color: M.azaleaLight },
  { left: "84%", top: "54%", size: 12, delay: 1400, color: M.lilac },
  { left: "9%", top: "68%", size: 9, delay: 2500, color: M.azalea },
  { left: "60%", top: "15%", size: 8, delay: 800, color: M.roseGold },
]

/**
 * A handmade paper heart hanging on a PoliNetwork-blue ribbon: cut with pinking scissors, stitched
 * round the edge, the logo stamped in it. In a -14..14 box, the ribbon coming down from above.
 */
function PaperHeart() {
  const id = useSvgId("paper-heart")
  return (
    <svg aria-hidden viewBox="-15 -34 30 52" className="block w-full" overflow="visible">
      <defs>
        {/* The ribbon comes softly out of the page's light above. */}
        <linearGradient id={`${id}-r`} x1="0" y1="-34" x2="0" y2="-12" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PN.blue} stopOpacity="0" />
          <stop offset="0.5" stopColor={PN.blue} />
        </linearGradient>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={M.azaleaPale} />
          <stop offset="1" stopColor={M.azaleaLight} />
        </linearGradient>
      </defs>
      <path d="M0 -34 V-12" stroke={`url(#${id}-r)`} strokeWidth="1.6" />
      {/* A little bow where the ribbon meets the heart. */}
      <path d="M0 -12 C-4 -16 -8 -14 -7 -11 C-6 -9 -3 -10 0 -12 Z" fill={PN.blue} />
      <path d="M0 -12 C4 -16 8 -14 7 -11 C6 -9 3 -10 0 -12 Z" fill={PN.navy} />
      <path d="M0 -12 L-3 -5 M0 -12 L2.6 -5.6" stroke={PN.blue} strokeWidth="1.4" strokeLinecap="round" />
      <g transform="translate(-14 -12) scale(1.4)">
        <path d={HEART} fill={M.azaleaDeep} opacity="0.25" transform="translate(0.6 0.8)" />
        <path d={HEART} fill={`url(#${id})`} stroke={M.azalea} strokeWidth="0.5" strokeLinejoin="round" />
        <path
          d={HEART}
          fill="none"
          stroke={M.azaleaDeep}
          strokeWidth="0.35"
          strokeDasharray="0.9 0.8"
          transform="translate(10 10) scale(0.84) translate(-10 -10)"
          opacity="0.7"
        />
      </g>
      <PnLogo x={0} y={-0.6} size={13} />
    </svg>
  )
}

function Sprays() {
  return (
    <>
      {/* A large spray, out of focus, far behind on the right. */}
      <svg
        aria-hidden
        viewBox="-10 -50 140 100"
        className="absolute w-[min(86vw,440px)]"
        style={{ right: "-34%", top: "38%", rotate: "200deg", opacity: 0.35 }}
        overflow="visible"
      >
        <Spray shape={SPRAYS.long} />
      </svg>
      {/* From the top right corner, below the header. */}
      <div
        className="mamma-sway absolute w-[min(58vw,290px)]"
        style={{ right: "-10%", top: "max(3.2rem, 6.5svh)", transformOrigin: "100% 0" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -40 130 80"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "160deg" }}
        >
          <Spray shape={SPRAYS.medium} />
        </svg>
      </div>
      {/* Rising from the bottom left corner. */}
      <div
        className="mamma-sway absolute w-[min(78vw,380px)]"
        style={{ left: "-10%", bottom: "-3%", transformOrigin: "0 100%", animationDelay: "-3s" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -40 130 80"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "-30deg" }}
        >
          <Spray shape={SPRAYS.long} />
        </svg>
      </div>
      {/* A short one from the bottom right. */}
      <div
        className="mamma-sway absolute w-[min(44vw,210px)]"
        style={{ right: "-8%", bottom: "3%", transformOrigin: "100% 100%", animationDelay: "-1.5s" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -30 80 60"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "-150deg" }}
        >
          <Spray shape={SPRAYS.short} />
        </svg>
      </div>
      {/* The paper heart on its blue ribbon, below the header on the left. */}
      <div
        className="mamma-swing absolute w-[min(16vw,64px)]"
        style={{ left: "8%", top: "max(4.6rem, 9svh)", transformOrigin: "50% 0" }}
      >
        <PaperHeart />
      </div>
    </>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: M.petal }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(38rem 26rem at 12% 8%, ${mix(M.white, "transparent", 80)}, transparent 70%), radial-gradient(44rem 30rem at 90% 100%, ${mix(M.haze, "transparent", 80)}, transparent 70%), linear-gradient(165deg, ${M.petal} 0%, ${M.blush} 55%, ${M.haze} 100%)`,
        }}
      >
        <Sprays />
        {GLINTS.map((glint) => (
          <svg
            aria-hidden
            key={glint.left}
            viewBox="0 0 20 20"
            className="absolute"
            style={{ left: glint.left, top: glint.top, width: glint.size }}
          >
            <path
              d={HEART}
              fill={glint.color}
              className="mamma-twinkle"
              style={{ animationDelay: `${glint.delay}ms` }}
            />
          </svg>
        ))}
        <PetalFall items={SCENE_PETALS} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

/**
 * The potted azalea's bush: flowers packed on a dome round (130, 96), the ones further back higher
 * and smaller; leaves peeking out round its edge.
 */
const BUSH = (() => {
  const flowers: { x: number; y: number; s: number; rot: number; tilt: number; tone: number }[] = []
  const rows = [
    { y: 52, count: 3, rx: 34, s: 11.5 },
    { y: 66, count: 5, rx: 58, s: 12.5 },
    { y: 82, count: 6, rx: 72, s: 13.5 },
    { y: 98, count: 6, rx: 76, s: 14 },
    { y: 112, count: 5, rx: 64, s: 14.5 },
  ]
  let n = 0
  for (const row of rows) {
    for (let i = 0; i < row.count; i++) {
      const t = row.count === 1 ? 0.5 : i / (row.count - 1)
      const x = 130 + (t - 0.5) * 2 * row.rx * (0.9 + scatter(n, 2) * 0.1)
      flowers.push({
        x: r1(x),
        y: r1(row.y + (scatter(n, 3) - 0.5) * 6),
        s: r1(row.s * (0.92 + scatter(n, 4) * 0.16)),
        rot: r1((scatter(n, 5) - 0.5) * 50 + (t - 0.5) * 30),
        tilt: r1(0.8 + scatter(n, 6) * 0.2),
        tone: n % 4 === 3 ? 2 : n % 3 === 1 ? 1 : 0,
      })
      n++
    }
  }
  const leaves = Array.from({ length: 22 }, (_, i) => {
    const a = rad(180 + (i / 21) * 180)
    return {
      x: r1(130 + Math.cos(a) * 64),
      y: r1(98 + Math.sin(a) * 44),
      s: r1(20 + scatter(i, 7) * 6),
      rot: r1((a * 180) / Math.PI + (scatter(i, 8) - 0.5) * 40),
    }
  })
  // Leaves along the bottom, where the bush meets the pot.
  for (let i = 0; i < 6; i++) {
    leaves.push({
      x: r1(80 + i * 20),
      y: 118,
      s: r1(18 + scatter(i, 9) * 4),
      rot: r1(i < 3 ? 150 + i * 8 : 30 - (i - 3) * 8),
    })
  }
  return { flowers, leaves }
})()

/** The handmade card: folded, a crayon heart and three little flowers drawn on its front. */
function Card() {
  return (
    <g>
      <path d="M0 0 L-6 -44 L28 -50 L34 -4 Z" fill={mix(M.paper, M.lilacLight, 60)} />
      <path d="M2 2 L-4 -42 L30 -48 L36 -2 Z" fill={M.paper} />
      <path d="M2 2 L-4 -42" stroke={M.lilac} strokeWidth="0.8" />
      {/* A crayon heart, a little wobbly, coloured in with strokes. */}
      <g transform="translate(5 -36) rotate(-8) scale(1.05)">
        <path d={HEART} fill={mix(M.azalea, "white", 70)} />
        <path
          d="M4 6 L9 3.6 M3.4 9 L13 4 M5 12 L16 6.4 M8 14.6 L16.6 10 M10.6 16.4 L15 13.6"
          stroke={M.azalea}
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path d={HEART} fill="none" stroke={M.azaleaDeep} strokeWidth="1.1" strokeLinejoin="round" />
      </g>
      <g fill={M.lilac}>
        <circle cx="10" cy="-8" r="1.6" />
        <circle cx="17" cy="-9" r="1.6" />
        <circle cx="24" cy="-10" r="1.6" />
      </g>
      <path
        d="M10 -6.4 V-2 M17 -7.4 V-3 M24 -8.4 V-4"
        stroke={M.leaf}
        strokeWidth="0.8"
        strokeLinecap="round"
      />
    </g>
  )
}

const HERO_PETALS = [
  { x: 40, y: 60, size: 10, drift: 10, duration: 10, delay: -2, tone: 0 },
  { x: 218, y: 44, size: 9, drift: -12, duration: 12, delay: -7, tone: 1 },
  { x: 226, y: 104, size: 11, drift: -8, duration: 11, delay: -4, tone: 2 },
  { x: 30, y: 118, size: 8, drift: 10, duration: 13, delay: -9, tone: 0 },
]

function Hero() {
  const id = useSvgId("mamma")
  const az = useSvgId("mamma-azalea")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 20 260 190" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={`${id}-halo`} cx="0.5" cy="0.45" r="0.5">
            <stop offset="0" stopColor={M.white} />
            <stop offset="0.55" stopColor={mix(M.blush, M.white, 60)} />
            <stop offset="1" stopColor={M.blush} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-pot`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={mix(M.lilacLight, "white", 50)} />
            <stop offset="0.5" stopColor={M.lilacLight} />
            <stop offset="1" stopColor={M.lilac} />
          </linearGradient>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={M.lilacLight} />
            <stop offset="1" stopColor={M.lilac} />
          </linearGradient>
          <linearGradient id={`${id}-ribbon`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mix(PN.blue, "white", 70)} />
            <stop offset="0.5" stopColor={PN.blue} />
            <stop offset="1" stopColor={PN.navy} />
          </linearGradient>
          <radialGradient id={`${id}-floor`}>
            <stop offset="0" stopColor={M.ink} stopOpacity="0.2" />
            <stop offset="1" stopColor={M.ink} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="130" cy="104" r="104" fill={`url(#${id}-halo)`} />
        <ellipse cx="130" cy="204" rx="80" ry="6" fill={`url(#${id}-floor)`} />
        {/* The bush: leaves, then the flowers from the back row to the front. */}
        <AzaleaDefs id={az} />
        <ellipse cx="130" cy="96" rx="78" ry="54" fill={M.leafDeep} />
        <ellipse cx="118" cy="84" rx="60" ry="38" fill={M.leaf} opacity="0.5" />
        {BUSH.leaves.map((leaf) => (
          <Leaf key={`${leaf.x}-${leaf.y}`} id={az} {...leaf} />
        ))}
        {BUSH.flowers.map((flower) => (
          <Azalea key={`${flower.x}-${flower.y}`} id={az} {...flower} />
        ))}
        {/* The pot, its rim, and the blue ribbon tied round it with the logo as the knot. */}
        <path
          d="M86 132 H174 L164 200 C163 203 160 204 156 204 H104 C100 204 97 203 96 200 Z"
          fill={`url(#${id}-pot)`}
        />
        <rect x="82" y="124" width="96" height="14" rx="3" fill={`url(#${id}-rim)`} />
        <path d="M84 126 H176" stroke="white" strokeWidth="1.4" opacity="0.7" />
        <path
          d="M98 140 C100 160 102 180 104 198"
          stroke="white"
          strokeWidth="2.4"
          opacity="0.5"
          fill="none"
        />
        <path
          d="M89.6 156 C110 160 150 160 170.4 156 L169.2 166 C150 170 110 170 90.8 166 Z"
          fill={`url(#${id}-ribbon)`}
        />
        <g transform="translate(130 162)">
          <path d="M-2 4 C-6 14 -10 22 -18 30 L-12 30 L-10 36 C-4 26 -1 16 2 6 Z" fill={PN.navy} />
          <path d="M2 4 C6 14 11 22 20 28 L15 30 L15 36 C8 26 3 16 -1 6 Z" fill={PN.blue} />
          <path d="M0 0 C-12 -14 -30 -10 -26 0 C-23 7 -10 6 0 0 Z" fill={`url(#${id}-ribbon)`} />
          <path d="M0 0 C12 -14 30 -10 26 0 C23 7 10 6 0 0 Z" fill={`url(#${id}-ribbon)`} />
          <path d="M-22 -4 C-18 -8 -10 -7 -4 -2" stroke="white" strokeWidth="1.2" fill="none" opacity="0.5" />
          <PnLogo size={18} />
        </g>
        {/* The handmade card leaning on the pot. */}
        <g transform="translate(176 204) rotate(6)">
          <Card />
        </g>
      </svg>
      {/* Petals drifting from the bush, over the picture so the drawing itself stays still. */}
      {HERO_PETALS.map((petal) => (
        <span
          key={petal.x}
          className="mamma-drop absolute block"
          style={
            {
              left: `${r1((petal.x / 260) * 100)}%`,
              top: `${r1(((petal.y - 20) / 190) * 100)}%`,
              animationDuration: `${petal.duration}s`,
              animationDelay: `${petal.delay}s`,
              "--drift": `${petal.drift}px`,
            } as CSSProperties
          }
        >
          <FallingPetal size={petal.size} tone={petal.tone} />
        </span>
      ))}
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** An azalea tucked over the ear with two leaves: for the piggy bank and friends. */
function Topper() {
  const id = useSvgId("mamma-topper")
  return (
    <g>
      <AzaleaDefs id={id} />
      <Leaf id={id} x={-2} y={2} s={12} rot={-160} />
      <Leaf id={id} x={2} y={2} s={11} rot={-20} />
      <Azalea id={id} x={6} y={-4} s={7} rot={14} tilt={0.9} tone={1} />
      <Azalea id={id} x={-5} y={-2} s={8.4} rot={-10} tilt={0.9} />
    </g>
  )
}

function Particles() {
  return <PetalFall items={BOX_PETALS} />
}

const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const mothersDayLook: Look = {
  id: "mothers-day",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: AZALEA_MOTIF,
  colors: {
    light: M.azaleaLight,
    main: M.azalea,
    deep: M.azaleaDeep,
    accent: M.roseGold,
    accentDeep: M.roseGoldDeep,
    accentInk: M.ink,
    ink: "oklch(40% 0.13 355)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: M.azaleaDeep, text: M.white },
      { fill: M.lilacLight, text: M.ink },
      { fill: M.leafDeep, text: M.white },
      { fill: M.azaleaPale, text: M.ink },
      { fill: M.lilacDeep, text: M.white },
      { fill: M.azaleaLight, text: M.ink },
    ],
    mine: { fill: M.roseGold, text: M.ink },
    rim: M.ink,
    seam: M.petal,
    bulbs: [M.roseGold, M.white, M.azaleaLight, M.lilacLight],
  },
  confetti: [M.azalea, M.azaleaLight, M.lilac, M.roseGold, M.white, M.azaleaDeep, M.leafLight],
  bars: {
    mine: sheen(M.azalea, M.azaleaDeep),
    other: sheen(M.lilacLight, M.lilac),
    moving: false,
  },
  words: {
    kind: "free",
    inks: [M.azaleaDeep, M.lilacDeep, M.leafDeep, M.ink, "oklch(55% 0.17 350)", PN.navy],
    highlight: mix(M.azaleaLight, "transparent", 70),
  },
  podium: [
    { fill: sheen(mix(M.roseGold, "white", 50), M.roseGold), text: M.ink },
    { fill: sheen(M.lilacLight, M.lilac), text: M.ink },
    { fill: sheen(M.azaleaLight, M.azalea), text: M.ink },
  ],
  Hero,
  Topper,
  Particles,
}
