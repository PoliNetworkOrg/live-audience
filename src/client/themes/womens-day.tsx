import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN_DOTTED, PN_LINKS, PN_NODES, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./womens-day.css"

/**
 * Festa della donna, 8 March: lush sprigs of mimosa, fluffy golden pompoms on silvery feathered
 * leaves, reaching across a powder-pink backdrop, a few pompoms drifting down; on the waiting screen
 * a bouquet of mimosa wrapped in paper and tied with a satin ribbon. Mimosa yellow as the precious
 * accent, dusty mauve and sage: a florist's window, not a valentine.
 *
 * PoliNetwork's part: below the header a sprig grown into the logo (a ring of feathered leaves,
 * pompoms on the six nodes, twigs along the links), and the bouquet's bow knotted round the logo
 * in mauve and mimosa yellow.
 */

const W = {
  // The backdrop: powder, blush, a warm apricot light…
  powder: "oklch(95.5% 0.02 15)",
  blush: "oklch(91% 0.04 12)",
  apricot: "oklch(95% 0.035 70)",
  // …dusty mauves…
  dusty: "oklch(80% 0.06 0)",
  mauve: "oklch(58% 0.1 355)",
  mauveDeep: "oklch(42% 0.09 352)",
  ink: "oklch(31% 0.065 350)",
  // …mimosa, from a lemon highlight to the ochre of a ball in shade…
  lemon: "oklch(97% 0.09 103)",
  mimosa: "oklch(89% 0.165 98)",
  golden: "oklch(81% 0.165 86)",
  ochre: "oklch(67% 0.14 72)",
  // …and the silvery leaves and woody stems.
  sage: "oklch(75% 0.045 155)",
  sageDeep: "oklch(54% 0.055 160)",
  stem: "oklch(52% 0.06 110)",
  paper: "oklch(96% 0.022 70)",
  white: "oklch(100% 0 0)",
}

const r1 = (value: number) => Math.round(value * 10) / 10

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** A fluffy ball: `bumps` soft scallops round (cx, cy), `r` its outer radius. */
function puff(cx: number, cy: number, r: number, bumps: number, turn = 0) {
  const at = (angle: number, radius: number) =>
    `${r1(cx + Math.cos(angle) * radius)} ${r1(cy + Math.sin(angle) * radius)}`
  const step = (Math.PI * 2) / bumps
  let d = `M${at(turn, r * 0.84)}`
  for (let i = 0; i < bumps; i++) {
    const a = turn + i * step
    d += ` Q${at(a + step / 2, r * 1.12)} ${at(a + step, r * 0.84)}`
  }
  return `${d} Z`
}

/** Three mimosa pompoms on a forked stem, in the 0 0 20 20 box. */
const MIMOSA = [
  puff(10, 6.6, 5.6, 11, 0.2),
  puff(4.2, 14.2, 3.6, 9, 0.5),
  puff(15.8, 14.2, 3.6, 9, 0.1),
  "M9.3 19.6 L9.3 15.4 L6.6 16.2 L6.9 15.4 L9.3 14.3 L9.3 12.4 L10.7 12.4 L10.7 14.3 L13.1 15.4 L13.4 16.2 L10.7 15.4 L10.7 19.6 Z",
].join(" ")

/** Unit pompoms (radius 1) in a few shapes, so neighbours don't look stamped. */
const BALLS = [puff(0, 0, 1, 10, 0), puff(0, 0, 1, 11, 0.3), puff(0, 0, 1, 12, 0.15)]

// ---- a sprig of mimosa -------------------------------------------------------------------------

interface Ball {
  x: number
  y: number
  r: number
  shape: number
  tone: 0 | 1 | 2
}
interface SprigShape {
  stems: string
  fronds: { rib: string; pinnae: string }[]
  balls: Ball[]
}

/** A point and the direction along a quadratic curve from (0, 0) through (len/2, −bend) to (len, 0). */
function along(len: number, bend: number, t: number) {
  const x = len * t
  const y = -2 * bend * t * (1 - t)
  const dx = len
  const dy = -2 * bend * (1 - 2 * t)
  const n = Math.hypot(dx, dy)
  return { x, y, ux: dx / n, uy: dy / n }
}

/** A feathered (bipinnate) leaf from (x, y) heading `angle`, `len` long. */
function frond(x: number, y: number, angle: number, len: number) {
  const ux = Math.cos(angle)
  const uy = Math.sin(angle)
  const end = { x: x + ux * len, y: y + uy * len }
  const bow = 0.12 * len
  const rib = `M${r1(x)} ${r1(y)} Q${r1(x + (ux * len) / 2 - uy * bow)} ${r1(y + (uy * len) / 2 + ux * bow)} ${r1(end.x)} ${r1(end.y)}`
  let pinnae = ""
  const count = Math.max(6, Math.round(len / 1.7))
  for (let i = 1; i < count; i++) {
    const t = i / count
    // On the bowed rib: the point and its direction.
    const px = (1 - t) * (1 - t) * x + 2 * t * (1 - t) * (x + (ux * len) / 2 - uy * bow) + t * t * end.x
    const py = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * (y + (uy * len) / 2 + ux * bow) + t * t * end.y
    const size = (2.2 + len * 0.06) * Math.sin(Math.PI * (0.15 + t * 0.8))
    for (const side of [1, -1]) {
      const a = angle + side * 1.0 - (t - 0.5) * 0.3 * side
      pinnae += `M${r1(px)} ${r1(py)} L${r1(px + Math.cos(a) * size)} ${r1(py + Math.sin(a) * size)} `
    }
  }
  return { rib, pinnae }
}

/**
 * A sprig of mimosa along +x from (0, 0), `len` long: twigs branch off both sides and end in clusters
 * of pompoms, smaller towards the tip; feathered leaves between them.
 */
function sprig(len: number, bend: number, salt: number, ball = 3.2, every = 7): SprigShape {
  let stems = ""
  const fronds: SprigShape["fronds"] = []
  const balls: Ball[] = []
  const add = (x: number, y: number, r: number, i: number) => {
    balls.push({
      x: r1(x),
      y: r1(y),
      r: r1(r),
      shape: Math.floor(scatter(i, salt + 9) * 3),
      tone: scatter(i, salt + 10) < 0.3 ? 2 : scatter(i, salt + 10) < 0.7 ? 1 : 0,
    })
  }
  const main = along(len, bend, 0.5)
  stems += `M0 0 Q${r1(main.x)} ${r1(-bend)} ${len} 0 `
  const twigs = Math.round(len / every)
  let n = 0
  for (let k = 1; k <= twigs; k++) {
    const t = 0.12 + (0.86 * k) / twigs
    const p = along(len, bend, Math.min(t, 0.98))
    const side = k % 2 ? 1 : -1
    const fade = 1 - t * 0.45
    const twigLen = (6 + scatter(k, salt) * 8) * fade * (len / 60) ** 0.4
    const a = Math.atan2(p.uy, p.ux) + side * (0.7 + scatter(k, salt + 1) * 0.4)
    const ex = p.x + Math.cos(a) * twigLen
    const ey = p.y + Math.sin(a) * twigLen
    stems += `M${r1(p.x)} ${r1(p.y)} L${r1(ex)} ${r1(ey)} `
    if (k % 2 === 1 && t < 0.8) fronds.push(frond(p.x, p.y, a - side * 0.35, Math.min(len * 0.34, 26) * fade))
    // A cluster at the twig's end, and a pompom or two along it.
    const cluster = 4 + Math.floor(scatter(k, salt + 2) * 4)
    for (let c = 0; c < cluster; c++) {
      const ca = scatter(n, salt + 3) * Math.PI * 2
      const cd = c === 0 ? 0 : ball * fade * (1.1 + scatter(n, salt + 4) * 0.7)
      add(
        ex + Math.cos(ca) * cd,
        ey + Math.sin(ca) * cd,
        ball * fade * (0.75 + scatter(n, salt + 5) * 0.4),
        n++,
      )
    }
    add(p.x + Math.cos(a) * twigLen * 0.5, p.y + Math.sin(a) * twigLen * 0.5, ball * fade * 0.85, n++)
  }
  // The tip: a last small cluster.
  for (let c = 0; c < 3; c++) {
    add(len + c * ball * 0.9, (c - 1) * ball * 0.8, ball * 0.6, n++)
  }
  // Pompoms in shade first, lit ones on top.
  balls.sort((a, b) => b.tone - a.tone)
  return { stems, fronds, balls }
}

/** Drawn sprigs, made once. */
const SPRIGS = {
  long: sprig(120, 10, 3, 3.8),
  medium: sprig(84, 8, 17, 3.6),
  short: sprig(56, 6, 29, 3.4),
  hero: sprig(74, 6, 41, 4.8, 9),
}

/** Gradients a drawing's pompoms share. */
function MimosaDefs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-0`} cx="0.36" cy="0.3" r="0.75">
        <stop offset="0" stopColor={W.lemon} />
        <stop offset="0.45" stopColor={W.mimosa} />
        <stop offset="1" stopColor={W.golden} />
      </radialGradient>
      <radialGradient id={`${id}-1`} cx="0.36" cy="0.3" r="0.75">
        <stop offset="0" stopColor={W.mimosa} />
        <stop offset="0.55" stopColor={W.golden} />
        <stop offset="1" stopColor={W.ochre} />
      </radialGradient>
      <radialGradient id={`${id}-2`} cx="0.4" cy="0.35" r="0.75">
        <stop offset="0" stopColor={W.golden} />
        <stop offset="1" stopColor={mix(W.ochre, W.mauveDeep, 80)} />
      </radialGradient>
    </defs>
  )
}

/** A sprig drawn from its shape; `faded` sends it into the background. */
function Sprig({ shape, faded = false }: { shape: SprigShape; faded?: boolean }) {
  const id = useSvgId("mimosa")
  return (
    <g opacity={faded ? 0.4 : undefined}>
      <MimosaDefs id={id} />
      <g fill="none" strokeLinecap="round">
        {shape.fronds.map((leaf) => (
          <g key={leaf.rib}>
            <path d={leaf.pinnae} stroke={W.sage} strokeWidth="1.1" />
            <path d={leaf.rib} stroke={W.sageDeep} strokeWidth="0.8" />
          </g>
        ))}
        <path d={shape.stems} stroke={W.stem} strokeWidth="1.1" />
      </g>
      {shape.balls.map((ball) => (
        <path
          key={`${ball.x}-${ball.y}`}
          d={BALLS[ball.shape]}
          transform={`translate(${ball.x} ${ball.y}) scale(${ball.r})`}
          fill={`url(#${id}-${ball.tone})`}
        />
      ))}
    </g>
  )
}

// ---- PoliNetwork in mimosa ----------------------------------------------------------------------

/** The logo's ring as a garland of feathered leaves: little leaflets either side of a circle. */
const RING_LEAFLETS = (() => {
  let d = ""
  const count = 64
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const size = 1.15 + scatter(i, 61) * 0.5
    for (const [side, lean] of [
      [1, 0.55],
      [-1, 0.55],
    ] as const) {
      // Leaflets lean along the ring, outwards and inwards, like the pinnae of a frond.
      const b = a + side * (Math.PI / 2 - lean)
      const x = Math.cos(a) * 9.2
      const y = Math.sin(a) * 9.2
      d += `M${r1(x)} ${r1(y)} L${r1(x + Math.cos(b) * size)} ${r1(y + Math.sin(b) * size)} `
    }
  }
  return d
})()

/** Rounded to a tenth: the logo's box is 20 wide, so finer would only lengthen the markup. */
const tenth = (n: number) => Math.round(n * 10) / 10

/** Pompoms crowding each node, the biggest on the node itself. */
const NODE_POMPOMS = PN_NODES.flatMap((node, i) => {
  const r = node.r * 1.35
  const extra = node.r > 0.9 ? 2 : 1
  return [
    ...Array.from({ length: extra }, (_, k) => {
      const a = scatter(i * 10 + k, 63) * Math.PI * 2
      return {
        key: `${i}-${k}`,
        x: tenth(node.x + Math.cos(a) * r * 0.8),
        y: tenth(node.y + Math.sin(a) * r * 0.8),
        r: tenth(r * 0.55),
        shape: k % 3,
        // A little paler than the pompom on the node.
        tone: 1 as const,
      }
    }),
    { key: `${i}`, x: node.x, y: node.y, r: tenth(r), shape: i % 3, tone: 0 as const },
  ]
})

/**
 * PoliNetwork's logo grown in mimosa, in the logo's own -10..10 box: a ring of silvery leaves, a
 * twig along each link, a pompom on each node.
 */
function MimosaLogo() {
  const id = useSvgId("pn-mimosa")
  return (
    <g>
      <MimosaDefs id={id} />
      <circle r="9.6" fill={W.powder} opacity="0.55" />
      <g fill="none" strokeLinecap="round">
        <path d={RING_LEAFLETS} stroke={W.sage} strokeWidth="0.42" />
        <circle r="9.2" stroke={W.sageDeep} strokeWidth="0.32" />
        {PN_LINKS.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={PN_NODES[a].x}
            y1={PN_NODES[a].y}
            x2={PN_NODES[b].x}
            y2={PN_NODES[b].y}
            stroke={W.stem}
            strokeWidth="0.42"
          />
        ))}
        {PN_DOTTED.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={PN_NODES[a].x}
            y1={PN_NODES[a].y}
            x2={PN_NODES[b].x}
            y2={PN_NODES[b].y}
            stroke={W.sageDeep}
            strokeWidth="0.3"
            strokeDasharray="0.01 0.55"
          />
        ))}
      </g>
      {NODE_POMPOMS.map((ball) => (
        <path
          key={ball.key}
          d={BALLS[ball.shape]}
          transform={`translate(${ball.x} ${ball.y}) scale(${ball.r})`}
          fill={`url(#${id}-${ball.tone})`}
        />
      ))}
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** A falling pompom, `size` px wide. */
function FallingBall({ size }: { size: number }) {
  const id = useSvgId("falling")
  return (
    <svg viewBox="-1.2 -1.2 2.4 2.4" width={size} height={size} aria-hidden>
      <MimosaDefs id={id} />
      <path d={BALLS[1]} fill={`url(#${id}-0)`} />
    </svg>
  )
}

function pompoms(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      left: r1(scatter(i, salt) * 100),
      size: ([7, 9, 12][layer] as number) + Math.round(scatter(i, salt + 1) * 3),
      opacity: [0.55, 0.75, 0.95][layer] as number,
      duration: r1(([26, 20, 15][layer] as number) + scatter(i, salt + 2) * 6),
      delay: r1(-scatter(i, salt + 3) * 30),
      drift: Math.round((scatter(i, salt + 4) - 0.5) * 70),
      fall,
    }
  })
}

const SCENE_POMPOMS = pompoms(12, 5, "calc(100svh + 2rem)")
const BOX_POMPOMS = pompoms(10, 19, "17rem")

function PompomFall({ items }: { items: ReturnType<typeof pompoms> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((ball, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          className="womens-fall absolute -top-4 block"
          style={
            {
              left: `${ball.left}%`,
              opacity: ball.opacity,
              animationDuration: `${ball.duration}s`,
              animationDelay: `${ball.delay}s`,
              "--drift": `${ball.drift}px`,
              "--fall": ball.fall,
            } as CSSProperties
          }
        >
          <FallingBall size={ball.size} />
        </span>
      ))}
    </div>
  )
}

const GLINTS = [
  { left: "18%", top: "22%", size: 10, delay: 0 },
  { left: "82%", top: "58%", size: 12, delay: 1400 },
  { left: "8%", top: "70%", size: 8, delay: 2500 },
  { left: "64%", top: "14%", size: 7, delay: 800 },
]

/**
 * Where the sprigs reach in from: their box (viewBox 0 0 200 140 around a sprig starting at (0, 70)),
 * where it sits, how it turns, and which way it sways.
 */
function Branches() {
  return (
    <>
      {/* A large sprig, out of focus, far behind on the right. */}
      <svg
        aria-hidden
        viewBox="-10 -60 150 120"
        className="absolute w-[min(90vw,460px)]"
        style={{ right: "-30%", top: "34%", rotate: "200deg" }}
        overflow="visible"
      >
        <Sprig shape={SPRIGS.long} faded />
      </svg>
      {/* From the top right corner, hanging down to the left below the header. */}
      <div
        className="womens-sway absolute w-[min(64vw,320px)]"
        style={{ right: "-4%", top: "max(3.5rem, 7svh)", transformOrigin: "100% 0" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -40 140 80"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "160deg" }}
        >
          <Sprig shape={SPRIGS.long} />
        </svg>
      </div>
      {/* Rising from the bottom left corner. */}
      <div
        className="womens-sway absolute w-[min(78vw,380px)]"
        style={{ left: "-8%", bottom: "-2%", transformOrigin: "0 100%", animationDelay: "-3s" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -40 140 80"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "-34deg" }}
        >
          <Sprig shape={SPRIGS.long} />
        </svg>
      </div>
      <div
        className="womens-sway absolute w-[min(44vw,220px)]"
        style={{ left: "-6%", bottom: "14%", transformOrigin: "0 100%", animationDelay: "-5s" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -30 100 60"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "-64deg" }}
        >
          <Sprig shape={SPRIGS.medium} />
        </svg>
      </div>
      {/* PoliNetwork in mimosa, below the header on the left. */}
      <div
        className="womens-sway absolute w-[min(25vw,112px)]"
        style={{ left: "7%", top: "max(4.9rem, 9.5svh)", transformOrigin: "50% 0", animationDelay: "-2s" }}
      >
        <svg aria-hidden viewBox="-11 -11 22 22" className="block w-full" style={{ rotate: "-10deg" }}>
          <MimosaLogo />
        </svg>
      </div>
      {/* A short one from the bottom right. */}
      <div
        className="womens-sway absolute w-[min(40vw,190px)]"
        style={{ right: "-6%", bottom: "4%", transformOrigin: "100% 100%", animationDelay: "-1.5s" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -30 80 60"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "-150deg" }}
        >
          <Sprig shape={SPRIGS.short} />
        </svg>
      </div>
    </>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: W.powder }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(40rem 26rem at 12% 8%, ${mix(W.apricot, "transparent", 85)}, transparent 70%), radial-gradient(46rem 30rem at 90% 100%, ${mix(W.dusty, "transparent", 45)}, transparent 70%), linear-gradient(160deg, ${W.powder} 0%, ${W.blush} 60%, oklch(88% 0.05 8) 100%)`,
        }}
      >
        <Branches />
        {GLINTS.map((glint) => (
          <svg
            aria-hidden
            key={glint.left}
            viewBox="0 0 20 20"
            className="absolute"
            style={{ left: glint.left, top: glint.top, width: glint.size }}
          >
            <path
              d={SPARKLE_PATH}
              fill={W.golden}
              className="womens-twinkle"
              style={{ animationDelay: `${glint.delay}ms` }}
            />
          </svg>
        ))}
        <PompomFall items={SCENE_POMPOMS} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

/** The bouquet's sprigs, fanning out of the paper: angle (deg), length scale, back to front. */
const BOUQUET = [
  { angle: -152, s: 1.05 },
  { angle: -28, s: 1.05 },
  { angle: -130, s: 1.18 },
  { angle: -50, s: 1.2 },
  { angle: -110, s: 1.28 },
  { angle: -72, s: 1.3 },
  { angle: -142, s: 0.92 },
  { angle: -38, s: 0.94 },
  { angle: -92, s: 1.32 },
]

const HERO_FALLING = [
  { x: 52, y: 40, r: 3.2, drift: 10, duration: 9, delay: -2 },
  { x: 214, y: 30, r: 2.6, drift: -12, duration: 11, delay: -7 },
  { x: 228, y: 96, r: 3, drift: -8, duration: 10, delay: -4 },
  { x: 36, y: 100, r: 2.4, drift: 10, duration: 12, delay: -9 },
]

function Hero() {
  const id = useSvgId("bouquet")
  const halo = useSvgId("hero-halo")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 206" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={halo} cx="0.5" cy="0.42" r="0.5">
            <stop offset="0" stopColor={W.apricot} />
            <stop offset="0.5" stopColor={mix(W.blush, W.apricot, 60)} />
            <stop offset="1" stopColor={W.blush} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-p`} x1="0" y1="0" x2="1" y2="0.2">
            <stop offset="0" stopColor={mix(W.dusty, "white", 45)} />
            <stop offset="0.5" stopColor={W.dusty} />
            <stop offset="1" stopColor={mix(W.dusty, W.mauve, 55)} />
          </linearGradient>
          <linearGradient id={`${id}-q`} x1="1" y1="0" x2="0" y2="0.2">
            <stop offset="0" stopColor={mix(W.dusty, "white", 30)} />
            <stop offset="1" stopColor={mix(W.dusty, W.mauve, 35)} />
          </linearGradient>
          <linearGradient id={`${id}-t`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={W.white} />
            <stop offset="0.6" stopColor={W.paper} />
            <stop offset="1" stopColor={mix(W.paper, W.dusty, 60)} />
          </linearGradient>
          <linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mix(W.mauve, "white", 55)} />
            <stop offset="0.5" stopColor={W.mauve} />
            <stop offset="1" stopColor={W.mauveDeep} />
          </linearGradient>
          <radialGradient id={`${id}-g`}>
            <stop offset="0" stopColor={W.ink} stopOpacity="0.22" />
            <stop offset="1" stopColor={W.ink} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="130" cy="92" r="104" fill={`url(#${halo})`} />
        <ellipse cx="132" cy="200" rx="60" ry="6" fill={`url(#${id}-g)`} />
        {/* The paper's inside, behind the flowers, and a cream tissue. */}
        <path d="M64 92 C84 82 176 82 196 92 L136 196 H124 Z" fill={mix(W.dusty, W.mauve, 60)} />
        <path
          d="M74 98 C70 84 84 76 92 84 C98 72 116 72 120 82 C128 72 146 74 148 84 C156 74 174 78 172 90 C182 86 190 94 184 102 L130 150 Z"
          fill={`url(#${id}-t)`}
        />
        {/* The sprigs, all springing from the bouquet's waist. */}
        {BOUQUET.map((stem) => (
          <g key={stem.angle} transform={`translate(130 142) rotate(${stem.angle}) scale(${stem.s})`}>
            <Sprig shape={SPRIGS.hero} />
          </g>
        ))}
        {/* The paper in front: two folded panels crossing, their edges catching the light. */}
        <path
          d="M60 104 C82 112 112 116 138 112 L132 198 C128 200 124 200 122 198 Z"
          fill={`url(#${id}-p)`}
        />
        <path
          d="M60 104 C82 112 112 116 138 112"
          stroke="white"
          strokeWidth="1.4"
          fill="none"
          opacity="0.6"
        />
        <path
          d="M200 100 C178 112 150 118 124 116 L134 198 C137 199 139 198 140 197 Z"
          fill={`url(#${id}-q)`}
        />
        <path
          d="M200 100 C178 112 150 118 124 116"
          stroke="white"
          strokeWidth="1.4"
          fill="none"
          opacity="0.7"
        />
        <path d="M128 118 L131 196" stroke={W.mauveDeep} strokeWidth="1" opacity="0.25" />
        <path d="M84 116 C98 140 114 168 124 192" stroke="white" strokeWidth="1" opacity="0.25" fill="none" />
        {/* A satin ribbon round the waist, tied in a bow with long tails. */}
        <path
          d="M110 150 C122 156 140 156 152 150 L150 158 C138 164 122 164 112 158 Z"
          fill={`url(#${id}-r)`}
        />
        <g transform="translate(131 156)">
          <path d="M0 0 C-4 10 -10 24 -20 34 L-13 36 C-6 26 -2 14 0 0 Z" fill={W.mauveDeep} />
          <path d="M0 0 C5 10 12 22 24 30 L28 24 C16 18 7 10 0 0 Z" fill={W.mauve} />
          <path d="M0 0 C-12 -14 -30 -10 -26 0 C-23 7 -10 6 0 0 Z" fill={`url(#${id}-r)`} />
          <path d="M0 0 C12 -14 30 -10 26 0 C23 7 10 6 0 0 Z" fill={`url(#${id}-r)`} />
          <path
            d="M-22 -4 C-18 -8 -10 -7 -4 -2"
            stroke="white"
            strokeWidth="1.2"
            fill="none"
            opacity="0.55"
          />
          <path d="M6 -3 C12 -8 20 -8 24 -4" stroke="white" strokeWidth="1" fill="none" opacity="0.4" />
          {/* The knot: PoliNetwork's logo in mauve and mimosa. */}
          <PnLogo size={20} disc={W.mauve} rim={W.mauveDeep} ink={W.lemon} />
        </g>
      </svg>
      {/* Pompoms dropping from the bouquet, over the picture so the drawing itself stays still. */}
      {HERO_FALLING.map((ball) => (
        <span
          key={ball.x}
          className="womens-drop absolute block"
          style={
            {
              left: `${r1((ball.x / 260) * 100)}%`,
              top: `${r1((ball.y / 206) * 100)}%`,
              animationDuration: `${ball.duration}s`,
              animationDelay: `${ball.delay}s`,
              "--drift": `${ball.drift}px`,
            } as CSSProperties
          }
        >
          <FallingBall size={Math.round(ball.r * 2)} />
        </span>
      ))}
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

const TOPPER = sprig(24, 2, 53, 3.2, 6)

/** A sprig of mimosa tucked behind a satin band: for the piggy bank and friends. */
function Topper() {
  return (
    <g>
      <g transform="translate(-6 0) rotate(-62)">
        <Sprig shape={TOPPER} />
      </g>
      <g transform="translate(4 0) rotate(-108) scale(0.85)">
        <Sprig shape={TOPPER} />
      </g>
      <path
        d="M-13.5 2 C-10 -3.5 10 -3.5 13.5 2"
        stroke={W.mauve}
        strokeWidth="3.6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-11.6 -0.6 C-7.4 -3.4 7.4 -3.4 11.6 -0.6"
        stroke={W.dusty}
        strokeWidth="0.9"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

function Particles() {
  return <PompomFall items={BOX_POMPOMS} />
}

/** Diagonal stripes, 22.6px along the bar so the sliding loops. */
const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px)`
const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const womensDayLook: Look = {
  id: "womens-day",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: MIMOSA,
  colors: {
    light: W.dusty,
    main: W.mauve,
    deep: W.mauveDeep,
    accent: W.mimosa,
    accentDeep: W.ochre,
    accentInk: W.ink,
    ink: "oklch(36% 0.08 352)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: W.mauveDeep, text: W.white },
      { fill: W.lemon, text: W.ink },
      { fill: W.sage, text: W.ink },
      { fill: W.blush, text: W.ink },
      // A shade deeper than `mauve`, so the small white names read well (4.5:1).
      { fill: "oklch(52% 0.1 355)", text: W.white },
      { fill: W.golden, text: W.ink },
    ],
    mine: { fill: W.mimosa, text: W.ink },
    rim: W.ink,
    seam: W.lemon,
    bulbs: [W.mimosa, W.white, W.lemon, W.dusty],
  },
  confetti: [W.mimosa, W.golden, W.dusty, W.mauve, W.sage, W.white, W.lemon],
  bars: {
    mine: stripes(W.mauve, "oklch(64% 0.09 355)"),
    other: stripes(W.mimosa, W.lemon),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen("oklch(66% 0.09 355)", W.mauveDeep), text: W.white },
    weak: { fill: sheen(W.powder, W.blush), text: W.ink },
    mine: { fill: sheen(W.lemon, W.mimosa), text: W.ink },
    cap: null,
  },
  podium: [
    { fill: sheen(W.lemon, W.golden), text: W.ink },
    { fill: sheen(mix(W.dusty, "white", 40), W.dusty), text: W.ink },
    { fill: sheen(mix(W.sage, "white", 40), W.sage), text: W.ink },
  ],
  Hero,
  Topper,
  Particles,
}
