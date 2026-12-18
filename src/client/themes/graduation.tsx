import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./graduation.css"

/**
 * Sessioni di laurea: the Italian graduation day. A warm ivory hall lit in gold, sprigs of laurel
 * reaching in from the corners, red satin streamers curling down from the top and red confetti
 * falling; on the waiting screen a corona d'alloro tied with a red ribbon, a diploma tube crossed
 * behind it and two flutes of prosecco clinking inside it, bubbles rising. Laurea red as the main
 * colour, laurel green and gold beside it: proud and festive.
 *
 * PoliNetwork's part: below the header the logo crowned with laurel, its ribbon in PoliNetwork blue,
 * and on the waiting screen the logo as the medallion that knots the wreath's ribbon.
 */

const G = {
  // The hall: ivory, cream, a warm golden light…
  ivory: "oklch(97.5% 0.014 85)",
  cream: "oklch(94% 0.03 80)",
  glow: "oklch(95% 0.06 88)",
  blush: "oklch(91% 0.04 35)",
  // …laurea red, from a satin highlight to the fold in shade…
  redLight: "oklch(66% 0.19 25)",
  red: "oklch(54% 0.21 27)",
  redDeep: "oklch(40% 0.16 25)",
  wine: "oklch(29% 0.09 20)",
  // …laurel leaves…
  leafLight: "oklch(74% 0.11 128)",
  leaf: "oklch(58% 0.11 138)",
  leafDeep: "oklch(40% 0.08 150)",
  stem: "oklch(48% 0.07 95)",
  berry: "oklch(30% 0.05 270)",
  // …gold and prosecco.
  goldLight: "oklch(94% 0.07 95)",
  gold: "oklch(82% 0.13 85)",
  goldDeep: "oklch(63% 0.12 72)",
  prosecco: "oklch(92% 0.1 100)",
  white: "oklch(100% 0 0)",
}

const r1 = (value: number) => Math.round(value * 10) / 10
const rad = (deg: number) => (deg * Math.PI) / 180

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** A laurel sprig in the 0 0 20 20 box: five leaves up a stem and a berry. */
const LAUREL =
  "M9.4 19.6 C9.6 15 10 10 10.6 4 L11.4 4.1 C10.8 10 10.4 15 10.2 19.6 Z " +
  "M10.8 3.6 C9.2 1.8 10.2 0 11.6 0.2 C12.4 1.6 12 3 10.8 3.6 Z " +
  "M10.3 8.8 C8 9.2 5.6 7.6 5 5.4 C7.4 5 9.6 6.4 10.3 8.8 Z " +
  "M10.6 7.4 C12.2 5.6 14.8 5 16.6 5.8 C15.4 7.8 12.8 8.4 10.6 7.4 Z " +
  "M10 14 C7.6 14.6 4.8 13.2 3.8 10.8 C6.4 10.2 9 11.6 10 14 Z " +
  "M10.2 12.6 C12 10.6 15 10 17 11 C15.6 13.2 12.6 13.8 10.2 12.6 Z " +
  "M8.4 16.8 C8.4 17.6 7.8 18.2 7 18.2 C6.2 18.2 5.6 17.6 5.6 16.8 C5.6 16 6.2 15.4 7 15.4 C7.8 15.4 8.4 16 8.4 16.8 Z"

// ---- laurel ------------------------------------------------------------------------------------

/** A laurel leaf one unit long along +x from its stalk: pointed, its widest a third of the way. */
const LEAF = "M0 0 C0.16 -0.25 0.64 -0.27 1 0 C0.64 0.27 0.16 0.25 0 0 Z"
/** Its lower half, in the leaf's own shade. */
const LEAF_SHADE = "M0 0 Q0.5 0.02 1 0 C0.64 0.27 0.16 0.25 0 0 Z"
const LEAF_RIB = "M-0.08 0 Q0.5 0.025 0.94 0"

interface Leaf {
  x: number
  y: number
  rot: number
  len: number
  tone: 0 | 1 | 2
}

/** Gradients the leaves share: lit, middle and in shade. */
function LaurelDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-0`} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor={mix(G.leafLight, "white", 75)} />
        <stop offset="1" stopColor={G.leaf} />
      </linearGradient>
      <linearGradient id={`${id}-1`} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor={G.leafLight} />
        <stop offset="1" stopColor={mix(G.leaf, G.leafDeep, 50)} />
      </linearGradient>
      <linearGradient id={`${id}-2`} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor={G.leaf} />
        <stop offset="1" stopColor={G.leafDeep} />
      </linearGradient>
      <radialGradient id={`${id}-b`} cx="0.35" cy="0.3" r="0.7">
        <stop offset="0" stopColor={mix(G.berry, "white", 55)} />
        <stop offset="1" stopColor={G.berry} />
      </radialGradient>
    </defs>
  )
}

function Leaves({ id, leaves }: { id: string; leaves: Leaf[] }) {
  return (
    <>
      {leaves.map((leaf) => (
        <g
          key={`${leaf.x}-${leaf.y}-${leaf.rot}`}
          transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rot}) scale(${leaf.len})`}
        >
          <path d={LEAF} fill={`url(#${id}-${leaf.tone})`} />
          <path d={LEAF_SHADE} fill={G.leafDeep} opacity="0.28" />
          <path d={LEAF_RIB} stroke={G.goldLight} strokeWidth="0.03" fill="none" opacity="0.7" />
        </g>
      ))}
    </>
  )
}

interface Berry {
  x: number
  y: number
  r: number
}

function Berries({ id, berries }: { id: string; berries: Berry[] }) {
  return (
    <>
      {berries.map((berry) => (
        <circle key={`${berry.x}-${berry.y}`} cx={berry.x} cy={berry.y} r={berry.r} fill={`url(#${id}-b)`} />
      ))}
    </>
  )
}

/**
 * One half of a wreath: leaves in pairs along an arc of radius `r` round (0, 0), from `from` to
 * `to` degrees, smaller towards the tip, leaning forward along the way they grow.
 */
function halfWreath(r: number, from: number, to: number, len: number, pairs: number, salt: number) {
  const s = to > from ? 1 : -1
  const leaves: Leaf[] = []
  const berries: Berry[] = []
  for (let i = 0; i <= pairs; i++) {
    const t = i / pairs
    const theta = from + (to - from) * t
    const grow = theta + 90 * s
    const size = len * (1 - 0.4 * t) * (0.92 + scatter(i, salt) * 0.16)
    const at = (radius: number) => ({
      x: r1(Math.cos(rad(theta)) * radius),
      y: r1(Math.sin(rad(theta)) * radius),
    })
    const out = at(r + size * 0.1)
    const inn = at(r - size * 0.1)
    // A third leaf along the stem, between the pair, so the crown looks full.
    leaves.push({
      ...at(r),
      rot: r1(grow - (8 - scatter(i, salt + 3) * 16) * s),
      len: r1(size * 0.9),
      tone: ((i + 2) % 3) as 0 | 1 | 2,
    })
    leaves.push({
      ...out,
      rot: r1(grow - (38 + scatter(i, salt + 1) * 14) * s),
      len: r1(size),
      tone: (i % 3) as 0 | 1 | 2,
    })
    leaves.push({
      ...inn,
      rot: r1(grow + (36 + scatter(i, salt + 2) * 14) * s),
      len: r1(size * 0.94),
      tone: ((i + 1) % 3) as 0 | 1 | 2,
    })
    if (i % 3 === 1 && t < 0.8) {
      const b = at(r - size * 0.1)
      berries.push({ x: b.x, y: b.y, r: r1(size * 0.1) })
    }
  }
  // The tip: one leaf straight on.
  const tip = { x: r1(Math.cos(rad(to)) * r), y: r1(Math.sin(rad(to)) * r) }
  leaves.push({ ...tip, rot: r1(to + 90 * s), len: r1(len * 0.62), tone: 0 })
  // The stem, under the leaves.
  const stem = `M${r1(Math.cos(rad(from)) * r)} ${r1(Math.sin(rad(from)) * r)} A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${tip.x} ${tip.y}`
  // Leaves near the base go on top, as a wreath is bound from the tip down.
  return { leaves: leaves.reverse(), berries, stem }
}

/** A whole corona d'alloro, two halves meeting at the bottom, open a little at the top. */
function wreath(r: number, len: number, pairs: number, salt: number) {
  const left = halfWreath(r, 98, 258, len, pairs, salt)
  const right = halfWreath(r, 82, -78, len, pairs, salt + 20)
  return {
    leaves: [...left.leaves, ...right.leaves],
    berries: [...left.berries, ...right.berries],
    stems: `${left.stem} ${right.stem}`,
  }
}

function Wreath({ shape }: { shape: ReturnType<typeof wreath> }) {
  const id = useSvgId("laurel")
  return (
    <g>
      <LaurelDefs id={id} />
      <path d={shape.stems} stroke={G.stem} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <Berries id={id} berries={shape.berries} />
      <Leaves id={id} leaves={shape.leaves} />
    </g>
  )
}

/** A sprig of laurel along +x from (0, 0): leaves in alternate pairs, a few berries near the stem. */
function sprig(len: number, bend: number, leafLen: number, salt: number) {
  const leaves: Leaf[] = []
  const berries: Berry[] = []
  const point = (t: number) => {
    const x = len * t
    const y = -2 * bend * t * (1 - t)
    const angle = Math.atan2(-2 * bend * (1 - 2 * t), len)
    return { x, y, angle: (angle * 180) / Math.PI }
  }
  const pairs = Math.round(len / (leafLen * 0.42))
  for (let i = 1; i <= pairs; i++) {
    const t = 0.08 + (0.88 * i) / pairs
    const p = point(t)
    const size = leafLen * (1 - 0.42 * t) * (0.9 + scatter(i, salt) * 0.2)
    const side = i % 2 ? 1 : -1
    leaves.push({
      x: r1(p.x),
      y: r1(p.y),
      rot: r1(p.angle + side * (40 + scatter(i, salt + 1) * 16)),
      len: r1(size),
      tone: (i % 3) as 0 | 1 | 2,
    })
    leaves.push({
      x: r1(p.x),
      y: r1(p.y),
      rot: r1(p.angle - side * (30 + scatter(i, salt + 2) * 14)),
      len: r1(size * 0.86),
      tone: ((i + 2) % 3) as 0 | 1 | 2,
    })
    if (i % 4 === 2 && t < 0.7) {
      for (let k = 0; k < 3; k++) {
        berries.push({
          x: r1(p.x + (k - 1) * leafLen * 0.12),
          y: r1(p.y + leafLen * (0.1 + (k % 2) * 0.1) * side),
          r: r1(leafLen * 0.085),
        })
      }
    }
  }
  const end = point(1)
  leaves.push({ x: r1(end.x), y: r1(end.y), rot: r1(end.angle), len: r1(leafLen * 0.55), tone: 0 })
  return {
    leaves: leaves.reverse(),
    berries,
    stems: `M0 0 Q${r1(len / 2)} ${r1(-bend)} ${r1(len)} 0`,
  }
}

const SPRIGS = {
  long: sprig(110, 8, 22, 3),
  medium: sprig(78, 6, 19, 11),
  short: sprig(52, 4, 16, 23),
}

// ---- the scene ---------------------------------------------------------------------------------

/** Confetti: red squares and strips, a little gold, tumbling as they fall. */
const PIECES = [
  { d: "M-3 -3 H3 V3 H-3 Z", fill: G.red },
  { d: "M-1.6 -4.2 H1.6 V4.2 H-1.6 Z", fill: G.redLight },
  { d: "M-3 -3 H3 V3 H-3 Z", fill: G.redDeep },
  { d: "M0 -3.2 A3.2 3.2 0 1 1 0 3.2 A3.2 3.2 0 1 1 0 -3.2 Z", fill: G.red },
  { d: "M-1.4 -3.8 H1.4 V3.8 H-1.4 Z", fill: G.gold },
  { d: "M-2.6 -2.6 H2.6 V2.6 H-2.6 Z", fill: G.red },
]

function confetti(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      piece: Math.floor(scatter(i, salt + 5) * PIECES.length),
      left: r1(scatter(i, salt) * 100),
      size: ([7, 9, 11][layer] as number) + Math.round(scatter(i, salt + 1) * 3),
      opacity: [0.5, 0.75, 0.95][layer] as number,
      duration: r1(([22, 17, 13][layer] as number) + scatter(i, salt + 2) * 6),
      delay: r1(-scatter(i, salt + 3) * 26),
      drift: Math.round((scatter(i, salt + 4) - 0.5) * 80),
      spin: `${Math.round(360 + scatter(i, salt + 6) * 540) * (i % 2 ? 1 : -1)}deg`,
      fall,
    }
  })
}

const SCENE_CONFETTI = confetti(16, 7, "calc(100svh + 2rem)")
const BOX_CONFETTI = confetti(12, 31, "17rem")

function ConfettiFall({ items }: { items: ReturnType<typeof confetti> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((bit, i) => {
        const piece = PIECES[bit.piece] as (typeof PIECES)[number]
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
            key={i}
            className="grad-fall absolute -top-4 block"
            style={
              {
                left: `${bit.left}%`,
                opacity: bit.opacity,
                animationDuration: `${bit.duration}s`,
                animationDelay: `${bit.delay}s`,
                "--drift": `${bit.drift}px`,
                "--fall": bit.fall,
                "--spin": bit.spin,
              } as CSSProperties
            }
          >
            <svg viewBox="-5 -5 10 10" width={bit.size} height={bit.size} aria-hidden className="block">
              <path d={piece.d} fill={piece.fill} />
            </svg>
          </span>
        )
      })}
    </div>
  )
}

/**
 * A red satin streamer curling down from the top: a ribbon that twists, its two faces in light and
 * shade. `len` tall, from (0, 0).
 */
function streamer(len: number, swing: number, turns: number) {
  const steps = 48
  const front: string[] = []
  const back: string[] = []
  const width = 5
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = t * len
    const x = Math.sin(t * turns * Math.PI * 2) * swing * (0.4 + t * 0.6)
    // The ribbon turns: its visible width follows a cosine, and the side it shows swaps.
    const w = Math.cos(t * turns * Math.PI * 2 + 0.6) * width
    front.push(`${r1(x + w / 2)} ${r1(y)}`)
    back.unshift(`${r1(x - w / 2)} ${r1(y)}`)
  }
  return `M${front.join(" L")} L${back.join(" L")} Z`
}

const STREAMERS = [
  { d: streamer(150, 9, 2.2), left: "71%", width: 30, delay: 0, height: 150 },
  { d: streamer(110, 8, 1.7), left: "86%", width: 26, delay: -2, height: 110 },
  { d: streamer(80, 7, 1.3), left: "60%", width: 20, delay: -4, height: 80 },
]

function Streamer({ d, height }: { d: string; height: number }) {
  const id = useSvgId("streamer")
  return (
    <svg aria-hidden viewBox={`-14 0 28 ${height + 4}`} className="block w-full" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={G.redDeep} />
          <stop offset="0.45" stopColor={G.redLight} />
          <stop offset="0.6" stopColor={G.red} />
          <stop offset="1" stopColor={G.redDeep} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
    </svg>
  )
}

/**
 * PoliNetwork crowned with laurel: the logo inside a small corona, its ribbon in PoliNetwork blue
 * with two swallow-tailed ends. In a -20..20 box.
 */
const SMALL_WREATH = wreath(13.6, 7.6, 12, 41)

function PnLaurel() {
  return (
    <g>
      {/* The blue ribbon's tails, behind. */}
      <path
        d="M-1 12 C-3.4 15.6 -6 18.6 -8.6 22 L-6.2 21.4 L-5.4 24 C-3.6 20 -1.6 16.6 1 13 Z"
        fill={PN.navy}
      />
      <path
        d="M1 12 C3.4 15.6 5.8 18.4 8.4 21.6 L5.9 21.2 L5.3 23.8 C3.6 20 1.8 16.6 -0.4 13 Z"
        fill={PN.blue}
      />
      <Wreath shape={SMALL_WREATH} />
      <PnLogo size={17} />
      {/* The knot, over the wreath's base. */}
      <path d="M0 13.4 C-4 10.4 -7.4 12 -6.6 14.4 C-5.8 16.6 -2.4 15.6 0 13.4 Z" fill={PN.blue} />
      <path d="M0 13.4 C4 10.4 7.4 12 6.6 14.4 C5.8 16.6 2.4 15.6 0 13.4 Z" fill={PN.blue} />
      <path
        d="M-5.4 12.6 C-4 11.8 -2.4 12.2 -1 13.2"
        stroke="white"
        strokeWidth="0.5"
        fill="none"
        opacity="0.5"
      />
      <ellipse cx="0" cy="13.5" rx="1.5" ry="1.7" fill={PN.navy} />
    </g>
  )
}

const GLINTS = [
  { left: "22%", top: "20%", size: 10, delay: 0 },
  { left: "84%", top: "48%", size: 12, delay: 1400 },
  { left: "10%", top: "62%", size: 8, delay: 2500 },
  { left: "58%", top: "12%", size: 7, delay: 800 },
]

function Branches() {
  return (
    <>
      {/* A large sprig, out of focus, far behind on the right. */}
      <svg
        aria-hidden
        viewBox="-10 -40 130 80"
        className="absolute w-[min(86vw,440px)]"
        style={{ right: "-30%", top: "40%", rotate: "196deg", opacity: 0.35 }}
        overflow="visible"
      >
        <Wreath shape={SPRIGS.long} />
      </svg>
      {/* Rising from the bottom left corner. */}
      <div
        className="grad-sway absolute w-[min(76vw,370px)]"
        style={{ left: "-8%", bottom: "-3%", transformOrigin: "0 100%", animationDelay: "-3s" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -40 130 80"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "-32deg" }}
        >
          <Wreath shape={SPRIGS.long} />
        </svg>
      </div>
      <div
        className="grad-sway absolute w-[min(46vw,220px)]"
        style={{ left: "-6%", bottom: "16%", transformOrigin: "0 100%", animationDelay: "-5s" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -30 100 60"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "-66deg" }}
        >
          <Wreath shape={SPRIGS.medium} />
        </svg>
      </div>
      {/* From the bottom right. */}
      <div
        className="grad-sway absolute w-[min(52vw,250px)]"
        style={{ right: "-8%", bottom: "2%", transformOrigin: "100% 100%", animationDelay: "-1.5s" }}
      >
        <svg
          aria-hidden
          viewBox="-10 -30 100 60"
          className="block w-full"
          overflow="visible"
          style={{ rotate: "-148deg" }}
        >
          <Wreath shape={SPRIGS.medium} />
        </svg>
      </div>
      {/* PoliNetwork crowned with laurel, below the header on the left. */}
      <div
        className="grad-sway absolute w-[min(25vw,108px)]"
        style={{ left: "6%", top: "max(4.4rem, 8.5svh)", transformOrigin: "50% 0", animationDelay: "-2s" }}
      >
        <svg aria-hidden viewBox="-20 -20 40 45" className="block w-full" style={{ rotate: "-8deg" }}>
          <PnLaurel />
        </svg>
      </div>
      {/* Red streamers hanging from the top. */}
      {STREAMERS.map((ribbon) => (
        <div
          key={ribbon.left}
          className="grad-curl absolute top-0"
          style={{
            left: ribbon.left,
            width: ribbon.width,
            transformOrigin: "50% 0",
            animationDelay: `${ribbon.delay}s`,
          }}
        >
          <Streamer d={ribbon.d} height={ribbon.height} />
        </div>
      ))}
    </>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: G.ivory }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(38rem 26rem at 14% 6%, ${mix(G.glow, "transparent", 90)}, transparent 70%), radial-gradient(44rem 28rem at 92% 100%, ${mix(G.blush, "transparent", 70)}, transparent 70%), linear-gradient(165deg, ${G.ivory} 0%, ${G.cream} 62%, oklch(91% 0.045 60) 100%)`,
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
              fill={G.goldDeep}
              className="grad-twinkle"
              style={{ animationDelay: `${glint.delay}ms` }}
            />
          </svg>
        ))}
        <ConfettiFall items={SCENE_CONFETTI} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

const HERO_WREATH = wreath(62, 27, 16, 5)

/** A flute of prosecco standing on (0, 0), 76 tall: foot, stem, a tall tulip bowl. */
function Flute({ id, flip = false }: { id: string; flip?: boolean }) {
  const bowl = "M-8.5 -76 C-9 -60 -8 -44 -2 -36 C-1 -35 1 -35 2 -36 C8 -44 9 -60 8.5 -76 Z"
  const wine = "M-8.4 -64 C-8.6 -54 -7.6 -43 -2 -37 C-1 -36 1 -36 2 -37 C7.6 -43 8.6 -54 8.4 -64 Z"
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      <ellipse
        cx="0"
        cy="0"
        rx="10"
        ry="2.6"
        fill={`url(#${id}-glass)`}
        stroke={mix(G.goldDeep, "white", 60)}
        strokeWidth="0.6"
      />
      <path
        d="M-1 -36 C-0.8 -22 -1 -8 -1.6 -1 H1.6 C1 -8 0.8 -22 1 -36 Z"
        fill={`url(#${id}-glass)`}
        stroke={mix(G.goldDeep, "white", 60)}
        strokeWidth="0.5"
      />
      <path d={wine} fill={`url(#${id}-wine)`} />
      <ellipse cx="0" cy="-64" rx="8.4" ry="1.6" fill={G.goldLight} opacity="0.9" />
      {/* Bubbles rising in the wine. */}
      {[
        { x: -3, d: 0, s: 3.2 },
        { x: 1.5, d: -1.2, s: 2.6 },
        { x: 4, d: -2.1, s: 3.6 },
        { x: -0.5, d: -0.6, s: 2.9 },
      ].map((bubble) => (
        <circle
          key={bubble.x}
          cx={bubble.x}
          cy="-40"
          r="0.8"
          fill="white"
          className="grad-bubble"
          style={{ animationDelay: `${bubble.d}s`, animationDuration: `${bubble.s}s` }}
        />
      ))}
      <path d={bowl} fill={`url(#${id}-glass)`} stroke={mix(G.goldDeep, "white", 60)} strokeWidth="0.7" />
      <path
        d="M-6 -72 C-6.4 -60 -5.6 -50 -3 -42"
        stroke="white"
        strokeWidth="1.4"
        fill="none"
        opacity="0.75"
        strokeLinecap="round"
      />
      <path
        d="M6.6 -70 C6.6 -62 6 -54 4.4 -48"
        stroke={G.goldDeep}
        strokeWidth="0.6"
        fill="none"
        opacity="0.4"
      />
    </g>
  )
}

/** The diploma tube: red card with gilded caps, `len` long along +x, centred on (0, 0). */
function Tube({ id, len }: { id: string; len: number }) {
  const h = len / 2
  return (
    <g>
      <rect x={-h} y="-8" width={len} height="16" rx="3" fill={`url(#${id}-tube)`} />
      <path
        d={`M${-h + 6} -4.5 H${h - 6}`}
        stroke="white"
        strokeWidth="1.6"
        opacity="0.35"
        strokeLinecap="round"
      />
      <rect x={-h - 3} y="-9.5" width="12" height="19" rx="3" fill={`url(#${id}-cap)`} />
      <rect x={h - 9} y="-9.5" width="12" height="19" rx="3" fill={`url(#${id}-cap)`} />
      <path d={`M${-h} -9.5 V9.5 M${h} -9.5 V9.5`} stroke={G.goldDeep} strokeWidth="0.8" opacity="0.6" />
      {/* A gold cord tied round its middle. */}
      <path d="M-3 -8.5 V8.5 M3 -8.5 V8.5" stroke={G.gold} strokeWidth="1.6" />
    </g>
  )
}

/** Where confetti bursts from in the waiting picture, in the drawing's units (260 × 214). */
const HERO_BURST = Array.from({ length: 10 }, (_, i) => ({
  x: r1(40 + scatter(i, 71) * 180),
  y: r1(10 + scatter(i, 72) * 70),
  piece: i % PIECES.length,
  size: 6 + Math.round(scatter(i, 73) * 4),
  drift: Math.round((scatter(i, 74) - 0.5) * 30),
  spin: `${Math.round(200 + scatter(i, 75) * 300) * (i % 2 ? 1 : -1)}deg`,
  duration: r1(7 + scatter(i, 76) * 5),
  delay: r1(-scatter(i, 77) * 10),
}))

function Hero() {
  const id = useSvgId("graduation")
  const halo = useSvgId("grad-halo")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 214" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={halo} cx="0.5" cy="0.45" r="0.5">
            <stop offset="0" stopColor={G.white} />
            <stop offset="0.55" stopColor={G.glow} />
            <stop offset="1" stopColor={G.cream} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="white" stopOpacity="0.75" />
            <stop offset="0.4" stopColor="white" stopOpacity="0.25" />
            <stop offset="1" stopColor={G.goldLight} stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id={`${id}-wine`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={G.goldLight} />
            <stop offset="1" stopColor={mix(G.gold, G.goldDeep, 60)} />
          </linearGradient>
          <linearGradient id={`${id}-tube`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={G.redLight} />
            <stop offset="0.45" stopColor={G.red} />
            <stop offset="1" stopColor={G.redDeep} />
          </linearGradient>
          <linearGradient id={`${id}-cap`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={G.goldLight} />
            <stop offset="0.5" stopColor={G.gold} />
            <stop offset="1" stopColor={G.goldDeep} />
          </linearGradient>
          <linearGradient id={`${id}-ribbon`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={G.redLight} />
            <stop offset="0.5" stopColor={G.red} />
            <stop offset="1" stopColor={G.redDeep} />
          </linearGradient>
          <radialGradient id={`${id}-floor`}>
            <stop offset="0" stopColor={G.wine} stopOpacity="0.2" />
            <stop offset="1" stopColor={G.wine} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="130" cy="94" r="108" fill={`url(#${halo})`} />
        <ellipse cx="130" cy="204" rx="86" ry="6" fill={`url(#${id}-floor)`} />
        <g transform="translate(130 90)">
          <Wreath shape={HERO_WREATH} />
        </g>
        {/* Two flutes clinking in the middle of the wreath, and the spark where they meet. */}
        <g transform="translate(99 150) rotate(12) scale(1.3)">
          <Flute id={id} />
        </g>
        <g transform="translate(161 150) rotate(-12) scale(1.3)">
          <Flute id={id} flip />
        </g>
        <path d={SPARKLE_PATH} transform="translate(120 30)" fill={G.goldDeep} className="grad-clink" />
        {/* The diploma tube, lying in front. */}
        <g transform="translate(130 188) rotate(-4)">
          <Tube id={id} len={176} />
        </g>
        {/* The red ribbon at the wreath's base, tied in a bow with long tails, the logo as its knot. */}
        <g transform="translate(130 152)">
          <path d="M-2 2 C-8 14 -16 24 -26 34 L-20 34 L-18 40 C-10 28 -4 16 2 4 Z" fill={G.redDeep} />
          <path d="M2 2 C8 14 16 22 28 30 L22 32 L23 38 C12 28 5 16 -2 4 Z" fill={G.red} />
          <path d="M0 0 C-14 -16 -34 -12 -30 0 C-27 9 -12 8 0 0 Z" fill={`url(#${id}-ribbon)`} />
          <path d="M0 0 C14 -16 34 -12 30 0 C27 9 12 8 0 0 Z" fill={`url(#${id}-ribbon)`} />
          <path d="M-26 -4 C-21 -9 -12 -8 -5 -2" stroke="white" strokeWidth="1.3" fill="none" opacity="0.5" />
          <path d="M7 -3 C13 -9 22 -9 27 -5" stroke="white" strokeWidth="1" fill="none" opacity="0.35" />
          <PnLogo size={19} rim={G.goldDeep} ring={G.goldLight} />
        </g>
      </svg>
      {/* Red confetti drifting over the picture, so the drawing itself stays still. */}
      {HERO_BURST.map((bit) => {
        const piece = PIECES[bit.piece] as (typeof PIECES)[number]
        return (
          <span
            key={bit.x}
            className="grad-drop absolute block"
            style={
              {
                left: `${r1((bit.x / 260) * 100)}%`,
                top: `${r1((bit.y / 214) * 100)}%`,
                animationDuration: `${bit.duration}s`,
                animationDelay: `${bit.delay}s`,
                "--drift": `${bit.drift}px`,
                "--spin": bit.spin,
              } as CSSProperties
            }
          >
            <svg viewBox="-5 -5 10 10" width={bit.size} height={bit.size} aria-hidden className="block">
              <path d={piece.d} fill={piece.fill} />
            </svg>
          </span>
        )
      })}
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

const TOPPER_WREATH = {
  left: halfWreath(15, 185, 262, 6.4, 5, 91),
  right: halfWreath(15, -5, -82, 6.4, 5, 97),
}

/** A corona d'alloro worn on the head, its red ribbon tails hanging behind: the graduate. */
function Topper() {
  const id = useSvgId("grad-crown")
  const { left, right } = TOPPER_WREATH
  return (
    <g transform="translate(0 9)">
      <LaurelDefs id={id} />
      <path d="M-14 -2 C-17 4 -18 8 -20 12 L-17 11.4 L-16 14 C-15 9 -13 4 -12 -1 Z" fill={G.redDeep} />
      <path d={`${left.stem} ${right.stem}`} stroke={G.stem} strokeWidth="1" fill="none" />
      <Berries id={id} berries={[...left.berries, ...right.berries]} />
      <Leaves id={id} leaves={[...left.leaves, ...right.leaves]} />
    </g>
  )
}

function Particles() {
  return <ConfettiFall items={BOX_CONFETTI} />
}

const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const graduationLook: Look = {
  id: "graduation",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: LAUREL,
  colors: {
    light: G.redLight,
    main: G.red,
    deep: G.redDeep,
    accent: G.gold,
    accentDeep: G.goldDeep,
    accentInk: G.wine,
    ink: "oklch(38% 0.14 25)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: G.red, text: G.white },
      { fill: G.goldLight, text: G.wine },
      { fill: G.leafDeep, text: G.white },
      { fill: G.cream, text: G.wine },
      { fill: G.redDeep, text: G.white },
      { fill: G.leafLight, text: G.wine },
    ],
    mine: { fill: G.gold, text: G.wine },
    rim: G.wine,
    seam: G.goldLight,
    bulbs: [G.gold, G.white, G.goldLight, G.redLight],
  },
  confetti: [G.red, G.redLight, G.redDeep, G.gold, G.leaf, G.white, G.red],
  bars: {
    mine: sheen(G.redLight, G.redDeep),
    other: sheen(G.goldLight, G.gold),
    moving: false,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen(G.redLight, G.redDeep), text: G.white },
    weak: { fill: sheen(G.ivory, G.cream), text: G.wine },
    mine: { fill: sheen(G.goldLight, G.gold), text: G.wine },
    cap: null,
  },
  podium: [
    { fill: sheen(G.goldLight, G.gold), text: G.wine },
    { fill: sheen(mix(G.leafLight, "white", 50), G.leafLight), text: G.wine },
    { fill: sheen(G.redLight, G.red), text: G.white },
  ],
  Hero,
  Topper,
  Particles,
}
