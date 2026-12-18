import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import type { Look } from "./types.ts"
import "./christmas.css"

/**
 * Christmas, indoors: a warm cream room lit by a decorated fir and a crackling fireplace, presents
 * under the tree and a pine garland with lights across the top. Snow only outside the window of
 * the waiting picture. Berry red, pine green and gold.
 */

const NOEL = {
  red: "oklch(55% 0.2 27)",
  redLight: "oklch(68% 0.17 27)",
  redDeep: "oklch(40% 0.15 25)",
  wine: "oklch(34% 0.12 22)",
  pine: "oklch(50% 0.12 155)",
  pineLight: "oklch(65% 0.13 148)",
  pineDeep: "oklch(32% 0.075 165)",
  gold: "oklch(81% 0.14 82)",
  goldLight: "oklch(93% 0.08 92)",
  goldDeep: "oklch(62% 0.13 68)",
  cream: "oklch(97.5% 0.017 85)",
  wall: "oklch(94% 0.03 78)",
  stone: "oklch(90% 0.025 72)",
  stoneDeep: "oklch(76% 0.035 60)",
  wood: "oklch(62% 0.09 58)",
  woodDeep: "oklch(43% 0.075 45)",
  cocoa: "oklch(29% 0.05 45)",
  night: "oklch(34% 0.085 262)",
  dusk: "oklch(55% 0.09 275)",
  flame: "oklch(92% 0.13 92)",
  ember: "oklch(75% 0.17 58)",
  blaze: "oklch(62% 0.2 35)",
}

/** A five-point star: the theme's symbol and the top of the tree. */
const STAR = "M10 0.6 L12.7 7 L19.6 7.5 L14.3 12 L16 18.8 L10 15.1 L4 18.8 L5.7 12 L0.4 7.5 L7.3 7 Z"

/** Deterministic pseudo-random numbers, so the scenery looks scattered but never moves on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const r1 = (value: number) => Math.round(value * 10) / 10

// ---- pine boughs -------------------------------------------------------------------------------

type Point = [number, number]

/**
 * Needles along quadratic curves (start, control, end): a deep layer on both sides, a mid layer, and
 * light needles on the upper, lit side. Each layer is one path, computed once.
 */
function pineNeedles(curves: [Point, Point, Point][], salt: number) {
  const layers = { deep: "", mid: "", light: "" }
  let i = 0
  for (const [a, c, b] of curves) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.6)
    for (let k = 0; k <= n; k++, i++) {
      const t = k / n
      const x = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0]
      const y = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]
      const tx = 2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0])
      const ty = 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1])
      const length = Math.hypot(tx, ty) || 1
      const [ux, uy] = [tx / length, ty / length]
      const needle = (side: number, lean: number, size: number, from: number) => {
        const dx = side * -uy + ux * lean
        const dy = side * ux + uy * lean
        const norm = Math.hypot(dx, dy)
        const sx = x + side * -uy * from
        const sy = y + side * ux * from
        return `M${r1(sx)} ${r1(sy)}l${r1((dx / norm) * size)} ${r1((dy / norm) * size)}`
      }
      for (const side of [-1, 1]) {
        layers.deep += needle(
          side,
          (scatter(i, salt + side) - 0.5) * 1.6,
          4.2 + scatter(i, salt + 3) * 2.4,
          0.5,
        )
        layers.mid += needle(side, (scatter(i, salt + side + 5) - 0.5) * 1.4, 3 + scatter(i, salt + 7) * 2, 0)
      }
      if (k % 2 === 0)
        layers.light += needle(-1, (scatter(i, salt + 9) - 0.5) * 1.2, 2.6 + scatter(i, salt + 11) * 1.6, 0.8)
    }
  }
  return layers
}

/** A pine bough drawn from `pineNeedles`, on a dark rope along the same curve. */
function Bough({ rope, needles }: { rope: string; needles: ReturnType<typeof pineNeedles> }) {
  return (
    <g strokeLinecap="round" fill="none">
      <path d={rope} stroke={NOEL.pineDeep} strokeWidth="5" />
      <path d={needles.deep} stroke={NOEL.pineDeep} strokeWidth="1.5" />
      <path d={needles.mid} stroke={NOEL.pine} strokeWidth="1.3" />
      <path d={needles.light} stroke={NOEL.pineLight} strokeWidth="1" />
    </g>
  )
}

// ---- a decorated fir ---------------------------------------------------------------------------

/** The fir's layers, top first (viewBox 0 0 120 176): where each starts, ends, and its half width. */
const TIERS = [
  { top: 18, bottom: 56, half: 22 },
  { top: 38, bottom: 88, half: 34 },
  { top: 64, bottom: 120, half: 46 },
  { top: 92, bottom: 152, half: 57 },
]
type Tier = (typeof TIERS)[number]

/** A layer of branches: curved sides and a lower edge of rounded, drooping boughs. */
function tierPath({ top, bottom, half }: Tier) {
  const h = bottom - top
  const lobes = Math.round(half / 9)
  let d = `M60 ${top} C${r1(60 + half * 0.25)} ${r1(top + h * 0.3)} ${r1(60 + half * 0.75)} ${r1(top + h * 0.75)} ${60 + half} ${bottom}`
  const step = (2 * half) / lobes
  for (let i = 0; i < lobes; i++) {
    const from = 60 + half - i * step
    d += ` Q${r1(from - step / 2)} ${r1(bottom + 5)} ${r1(from - step)} ${i === lobes - 1 ? bottom : r1(bottom - 1)}`
  }
  d += ` C${r1(60 - half * 0.75)} ${r1(top + h * 0.75)} ${r1(60 - half * 0.25)} ${r1(top + h * 0.3)} 60 ${top} Z`
  return d
}
const TIER_PATHS = TIERS.map(tierPath)

/** Strings of gold beads draped across the layers. */
const BEADS = [
  "M46 44 Q60 54 74 41",
  "M36 77 Q62 92 87 72",
  "M25 108 Q58 126 97 100",
  "M14 141 Q56 158 108 132",
]

const BAUBLES = [
  { x: 52, y: 50, r: 3.2, gold: true },
  { x: 70, y: 52, r: 3, gold: false },
  { x: 40, y: 82, r: 3.8, gold: false },
  { x: 64, y: 76, r: 3.4, gold: true },
  { x: 84, y: 84, r: 3.6, gold: false },
  { x: 30, y: 114, r: 4, gold: true },
  { x: 52, y: 106, r: 4.2, gold: false },
  { x: 76, y: 116, r: 4, gold: true },
  { x: 94, y: 108, r: 3.6, gold: false },
  { x: 22, y: 146, r: 4.4, gold: false },
  { x: 44, y: 138, r: 4.4, gold: true },
  { x: 72, y: 147, r: 4.6, gold: false },
  { x: 97, y: 141, r: 4.4, gold: true },
]

/** The little lights, in three groups that glow in turn. */
const LIGHTS = [
  [
    [58, 30],
    [56, 90],
    [36, 128],
    [86, 124],
  ],
  [
    [64, 42],
    [80, 96],
    [62, 122],
    [106, 150],
  ],
  [
    [44, 66],
    [26, 98],
    [16, 132],
    [60, 140],
  ],
]

/** A decorated fir in a gold pot, in its own box 0 0 120 176, standing at (60, 176). */
function Fir({ lit = true }: { lit?: boolean }) {
  const needles = useSvgId("fir-needles")
  const shade = useSvgId("fir-shade")
  const red = useSvgId("bauble-red")
  const gold = useSvgId("bauble-gold")
  const pot = useSvgId("fir-pot")
  const glow = useSvgId("fir-glow")
  const star = useSvgId("fir-star")
  const halo = useSvgId("fir-halo")
  return (
    <g>
      <defs>
        <linearGradient id={needles} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor={NOEL.pineLight} />
          <stop offset="0.45" stopColor={NOEL.pine} />
          <stop offset="1" stopColor={NOEL.pineDeep} />
        </linearGradient>
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={NOEL.cocoa} stopOpacity="0.45" />
          <stop offset="0.4" stopColor={NOEL.cocoa} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={red} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor={mix(NOEL.redLight, "white", 55)} />
          <stop offset="0.45" stopColor={NOEL.red} />
          <stop offset="1" stopColor={NOEL.wine} />
        </radialGradient>
        <radialGradient id={gold} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="white" />
          <stop offset="0.35" stopColor={NOEL.goldLight} />
          <stop offset="0.7" stopColor={NOEL.gold} />
          <stop offset="1" stopColor={NOEL.goldDeep} />
        </radialGradient>
        <linearGradient id={pot} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={NOEL.goldLight} />
          <stop offset="0.45" stopColor={NOEL.gold} />
          <stop offset="1" stopColor={NOEL.goldDeep} />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={NOEL.goldLight} stopOpacity="0.95" />
          <stop offset="1" stopColor={NOEL.gold} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={star} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="white" />
          <stop offset="0.4" stopColor={NOEL.goldLight} />
          <stop offset="1" stopColor={NOEL.goldDeep} />
        </radialGradient>
        <radialGradient id={halo}>
          <stop offset="0" stopColor={NOEL.goldLight} stopOpacity="0.9" />
          <stop offset="0.45" stopColor={NOEL.gold} stopOpacity="0.35" />
          <stop offset="1" stopColor={NOEL.gold} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Trunk and a gold pot with a red band. */}
      <rect x="55" y="146" width="10" height="14" fill={NOEL.woodDeep} />
      <path d="M41 157 H79 L75 175 Q60 177 45 175 Z" fill={`url(#${pot})`} />
      <path d="M41.6 160 H78.4 L77.7 164 H42.3 Z" fill={NOEL.red} />
      <rect x="39" y="155" width="42" height="4.5" rx="2" fill={NOEL.goldLight} />
      {[3, 2, 1, 0].map((index) => (
        <g key={index}>
          <path d={TIER_PATHS[index]} fill={`url(#${needles})`} />
          {index > 0 && <path d={TIER_PATHS[index]} fill={`url(#${shade})`} />}
        </g>
      ))}
      {BEADS.map((d) => (
        <g key={d}>
          <path d={d} stroke={NOEL.goldDeep} strokeWidth="0.5" fill="none" opacity="0.6" />
          <path
            d={d}
            stroke={NOEL.gold}
            strokeWidth="2"
            strokeDasharray="0 3"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
      {BAUBLES.map((bauble) => (
        <g key={`${bauble.x}-${bauble.y}`}>
          <rect
            x={bauble.x - 1}
            y={bauble.y - bauble.r - 1.4}
            width="2"
            height="1.8"
            rx="0.4"
            fill={NOEL.goldDeep}
          />
          <circle cx={bauble.x} cy={bauble.y} r={bauble.r} fill={`url(#${bauble.gold ? gold : red})`} />
          <ellipse
            cx={bauble.x - bauble.r * 0.35}
            cy={bauble.y - bauble.r * 0.4}
            rx={bauble.r * 0.32}
            ry={bauble.r * 0.2}
            fill="white"
            opacity="0.75"
            transform={`rotate(-30 ${bauble.x - bauble.r * 0.35} ${bauble.y - bauble.r * 0.4})`}
          />
        </g>
      ))}
      {LIGHTS.map((group, index) => (
        <g
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={index}
          className={lit ? "noel-blink" : undefined}
          style={{ animationDelay: `${index * -800}ms` }}
        >
          {group.map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="4.5" fill={`url(#${glow})`} />
              <circle cx={x} cy={y} r="1.3" fill="white" />
            </g>
          ))}
        </g>
      ))}
      {/* The star, in a warm halo. */}
      <circle cx="60" cy="13" r="17" fill={`url(#${halo})`} className={lit ? "noel-halo" : undefined} />
      <path
        d={STAR}
        transform="translate(48.5 1.5) scale(1.15)"
        fill={`url(#${star})`}
        stroke={NOEL.goldDeep}
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
    </g>
  )
}

// ---- a wrapped present -------------------------------------------------------------------------

/**
 * A box seen from the front and a little from the right: its front face `w` × `h`, the top and the
 * side `d` deep. Drawn with its bottom left corner at (0, 0).
 */
function Present({
  w,
  h,
  d,
  paper,
  ribbon,
}: {
  w: number
  h: number
  d: number
  paper: string
  ribbon: string
}) {
  const front = useSvgId("gift-front")
  const band = useSvgId("gift-band")
  const lift = d * 0.55
  const rw = Math.max(3, w * 0.14)
  const cx = w / 2
  /** A point on the top face: `u` along the width, `v` (0–1) towards the back. */
  const top = (u: number, v: number) => `${r1(u + v * d)} ${r1(-h - v * lift)}`
  const mid = 0.5
  const half = rw / 2 / (d * 0.9)
  return (
    <g>
      <defs>
        <linearGradient id={front} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(paper, "white", 78)} />
          <stop offset="0.55" stopColor={paper} />
          <stop offset="1" stopColor={mix(paper, "black", 85)} />
        </linearGradient>
        <linearGradient id={band} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={mix(ribbon, "white", 70)} />
          <stop offset="1" stopColor={mix(ribbon, "black", 88)} />
        </linearGradient>
      </defs>
      <ellipse
        cx={r1(w / 2 + d * 0.4)}
        cy="0.5"
        rx={r1(w / 2 + d * 0.6)}
        ry="3"
        fill={NOEL.cocoa}
        opacity="0.22"
      />
      {/* Side, front and top faces. */}
      <path
        d={`M${w} 0 L${r1(w + d)} ${r1(-lift)} V${r1(-h - lift)} L${w} ${-h} Z`}
        fill={mix(paper, "black", 72)}
      />
      <rect x="0" y={-h} width={w} height={h} fill={`url(#${front})`} />
      <path d={`M0 ${-h} L${top(0, 1)} L${top(w, 1)} L${w} ${-h} Z`} fill={mix(paper, "white", 70)} />
      {/* The ribbon: down the front, round the side, crossing on the top. */}
      <rect x={r1(cx - rw / 2)} y={-h} width={r1(rw)} height={h} fill={`url(#${band})`} />
      <path
        d={`M${w} ${r1(-h / 2 - rw / 2)} L${r1(w + d)} ${r1(-h / 2 - rw / 2 - lift)} V${r1(-h / 2 + rw / 2 - lift)} L${w} ${r1(-h / 2 + rw / 2)} Z`}
        fill={mix(ribbon, "black", 78)}
      />
      <path
        d={`M${r1(cx - rw / 2)} ${-h} L${top(cx - rw / 2, 1)} L${top(cx + rw / 2, 1)} L${r1(cx + rw / 2)} ${-h} Z`}
        fill={mix(ribbon, "white", 82)}
      />
      <path
        d={`M${top(0, mid - half)} L${top(w, mid - half)} L${top(w, mid + half)} L${top(0, mid + half)} Z`}
        fill={mix(ribbon, "white", 82)}
      />
      {/* A shine along the front's top edge. */}
      <path d={`M1.5 ${r1(-h + 1.5)} H${r1(w * 0.4)}`} stroke="white" strokeWidth="1" opacity="0.45" />
      <g transform={`translate(${top(cx, mid)}) scale(${r1(Math.max(0.55, w / 40))})`}>
        <Bow color={ribbon} />
      </g>
    </g>
  )
}

/** A ribbon bow centred on its knot at (0, 0), about 22 wide. */
function Bow({ color }: { color: string }) {
  const id = useSvgId("bow")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(color, "white", 65)} />
          <stop offset="1" stopColor={mix(color, "black", 85)} />
        </linearGradient>
      </defs>
      <path d="M-1.5 0.5 L-6 9 L-3.6 8.2 L-2.6 10.6 L0.4 1.5 Z" fill={mix(color, "black", 80)} />
      <path d="M1.5 0.5 L6.5 8.4 L4 8 L3.2 10.4 L-0.4 1.5 Z" fill={mix(color, "black", 80)} />
      <path d="M-1 -0.5 C-5 -8 -12 -7.5 -11.2 -2.4 C-10.6 1.4 -5 1.8 -1 0.6 Z" fill={`url(#${id})`} />
      <path d="M1 -0.5 C5 -8 12 -7.5 11.2 -2.4 C10.6 1.4 5 1.8 1 0.6 Z" fill={`url(#${id})`} />
      <path d="M-2.6 -1.4 C-5 -4.6 -8.4 -4.8 -8.8 -2.8" stroke="black" strokeOpacity="0.2" fill="none" />
      <path d="M2.6 -1.4 C5 -4.6 8.4 -4.8 8.8 -2.8" stroke="black" strokeOpacity="0.2" fill="none" />
      <ellipse cx="0" cy="0" rx="2.6" ry="2.2" fill={mix(color, "white", 85)} />
    </g>
  )
}

// ---- a fireplace -------------------------------------------------------------------------------

/** One flame, its base at (0, 0): an outer red-orange tongue, an orange one and a yellow heart. */
function Flame({ scale, delay }: { scale: number; delay: number }) {
  return (
    <g transform={`scale(${scale})`}>
      <g className="noel-flame" style={{ animationDelay: `${delay}ms` }}>
        <path
          d="M0 0 C-9 0 -11 -9 -7 -15 C-5 -18 -5 -22 -6 -26 C0 -22 1 -17 2 -14 C3 -19 6 -21 6 -25 C11 -18 10 -8 8 -4 C6 -1 4 0 0 0 Z"
          fill={NOEL.blaze}
        />
        <path
          d="M0 0 C-6 0 -7.5 -6 -5 -10.5 C-3.6 -13 -3 -15 -3.4 -18 C1 -15 1.6 -11 2 -9 C3 -12 5 -13 5 -16 C8 -11 7 -5 5.5 -2.6 C4 -0.8 2.4 0 0 0 Z"
          fill={NOEL.ember}
        />
        <path
          d="M0 0 C-3.6 0 -4.4 -4 -2.6 -7 C-1.6 -8.6 -1.4 -10 -1.6 -12 C1.4 -9.6 3.4 -6.4 3.2 -3.4 C3 -1.2 1.8 0 0 0 Z"
          fill={NOEL.flame}
        />
      </g>
    </g>
  )
}

const STOCKING = "M-8 0 H8 V25 L16 31 C20 34 18 41 12 41 H2 C-5 41 -9 36 -8 30 Z"

/** A stocking hanging from its cuff's top at (0, 0). */
function Stocking({ color, trim }: { color: string; trim: string }) {
  const id = useSvgId("stocking")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={mix(color, "white", 75)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={mix(color, "black", 75)} />
        </linearGradient>
      </defs>
      <path d={STOCKING} fill={`url(#${id})`} />
      <path d="M8 26 L16 31 C20 34 18 41 12 41 H9 C12 38 12 33 8 31 Z" fill={trim} opacity="0.95" />
      <path d="M-8 32 C-8 37 -4 41 2 41 H4 C0 39 -2 35 -2 31 Z" fill={trim} opacity="0.95" />
      <path d="M-4 14 H4 M-4 19 H4" stroke={trim} strokeWidth="1.6" opacity="0.8" />
      <rect x="-10" y="-3" width="20" height="9" rx="3.5" fill={NOEL.cream} />
      <rect x="-10" y="2.5" width="20" height="3.5" rx="1.75" fill={NOEL.stoneDeep} opacity="0.35" />
      <path d="M0 -3 V-6" stroke={NOEL.goldDeep} strokeWidth="1.2" />
    </g>
  )
}

const MANTEL_ROPE = "M4 34 Q45 50 85 36 Q125 50 166 34"
const MANTEL_NEEDLES = pineNeedles(
  [
    [
      [4, 34],
      [45, 50],
      [85, 36],
    ],
    [
      [85, 36],
      [125, 50],
      [166, 34],
    ],
  ],
  60,
)

/** A cream stone fireplace with a fire, stockings and a garland, in a box 0 0 170 160. */
function Fireplace() {
  const stone = useSvgId("fp-stone")
  const shelf = useSvgId("fp-shelf")
  const hole = useSvgId("fp-hole")
  const glow = useSvgId("fp-glow")
  const log = useSvgId("fp-log")
  return (
    <g>
      <defs>
        <linearGradient id={stone} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={NOEL.cream} />
          <stop offset="0.6" stopColor={NOEL.stone} />
          <stop offset="1" stopColor={NOEL.stoneDeep} />
        </linearGradient>
        <linearGradient id={shelf} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor={NOEL.stone} />
        </linearGradient>
        <radialGradient id={hole} cx="0.5" cy="1" r="1">
          <stop offset="0" stopColor={NOEL.blaze} />
          <stop offset="0.4" stopColor={mix(NOEL.blaze, NOEL.cocoa, 30)} />
          <stop offset="1" stopColor={mix(NOEL.cocoa, "black", 70)} />
        </radialGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={NOEL.flame} stopOpacity="0.9" />
          <stop offset="0.5" stopColor={NOEL.ember} stopOpacity="0.35" />
          <stop offset="1" stopColor={NOEL.ember} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={log} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={NOEL.wood} />
          <stop offset="1" stopColor={NOEL.woodDeep} />
        </linearGradient>
      </defs>
      {/* The body, its opening and the fire inside. */}
      <rect x="10" y="34" width="150" height="114" rx="2" fill={`url(#${stone})`} />
      <path
        d="M10 60 H160 M10 88 H38 M132 88 H160 M10 116 H38 M132 116 H160 M24 34 V60 M24 88 V116 M146 34 V60 M146 88 V116 M85 34 V60"
        stroke={NOEL.stoneDeep}
        strokeWidth="0.8"
        opacity="0.5"
      />
      <path d="M38 148 V86 Q38 70 54 70 H116 Q132 70 132 86 V148 Z" fill={`url(#${hole})`} />
      <path
        d="M38 148 V86 Q38 70 54 70 H116 Q132 70 132 86 V148"
        stroke={NOEL.stoneDeep}
        strokeWidth="3"
        fill="none"
      />
      <ellipse cx="85" cy="136" rx="40" ry="26" fill={`url(#${glow})`} className="noel-glow" />
      <g transform="translate(85 138)">
        <g transform="translate(-10 0)">
          <Flame scale={1.05} delay={0} />
        </g>
        <g transform="translate(10 1)">
          <Flame scale={0.85} delay={-700} />
        </g>
      </g>
      <rect x="58" y="136" width="54" height="8" rx="4" fill={`url(#${log})`} transform="rotate(-6 85 140)" />
      <rect x="60" y="138" width="52" height="8" rx="4" fill={`url(#${log})`} transform="rotate(7 85 142)" />
      <circle cx="61" cy="141.5" r="3" fill={NOEL.goldLight} opacity="0.5" />
      {/* Hearth and mantel shelf. */}
      <rect x="0" y="146" width="170" height="14" rx="3" fill={`url(#${shelf})`} />
      <rect x="0" y="146" width="170" height="2" fill={NOEL.stoneDeep} opacity="0.35" />
      <rect x="2" y="24" width="166" height="12" rx="3" fill={`url(#${shelf})`} />
      <rect x="10" y="36" width="150" height="4" fill={NOEL.cocoa} opacity="0.12" />
      {/* A pine swag along the shelf with lights and red bows. */}
      <Bough rope={MANTEL_ROPE} needles={MANTEL_NEEDLES} />
      <g className="noel-blink">
        {[
          [24, 41],
          [66, 41],
          [104, 41],
          [146, 41],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.8" fill={NOEL.goldLight} />
        ))}
      </g>
      <g className="noel-blink" style={{ animationDelay: "-1200ms" }}>
        {[
          [44, 44],
          [126, 44],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.8" fill={NOEL.redLight} />
        ))}
      </g>
      <g transform="translate(55 42)">
        <Stocking color={NOEL.red} trim={NOEL.pineLight} />
      </g>
      <g transform="translate(115 42)">
        <Stocking color={NOEL.pine} trim={NOEL.redLight} />
      </g>
      {[6, 85, 164].map((x) => (
        <g key={x} transform={`translate(${x} 35) scale(0.6)`}>
          <Bow color={NOEL.red} />
        </g>
      ))}
      {/* Two candles on the shelf. */}
      {[20, 150].map((x, i) => (
        <g key={x}>
          <rect x={x - 3.5} y={i ? 8 : 12} width="7" height={i ? 16 : 12} rx="1.5" fill={NOEL.cream} />
          <rect
            x={x + 0.5}
            y={i ? 8 : 12}
            width="3"
            height={i ? 16 : 12}
            fill={NOEL.stoneDeep}
            opacity="0.35"
          />
          <g transform={`translate(${x} ${i ? 7 : 11})`}>
            <Flame scale={0.3} delay={i * -400} />
          </g>
        </g>
      ))}
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** A swag of pine, 150 wide, its pins at (0, 6) and (150, 6), with four bulbs hanging from it. */
const SWAG = "M0 6 Q75 30 150 6"
const SWAG_NEEDLES = pineNeedles(
  [
    [
      [0, 6],
      [75, 30],
      [150, 6],
    ],
  ],
  70,
)
const swagY = (t: number) => 6 + 48 * t * (1 - t)
const BULB_COLORS = [NOEL.red, NOEL.gold, NOEL.pine, NOEL.goldLight]
const GARLAND_UNITS = 13

/** Pine rope swagged across the top of the room, its bulbs glowing in three turns. */
function Garland() {
  const glow = useSvgId("garland-glow")
  const swag = useSvgId("garland-swag")
  const bulbs = Array.from({ length: GARLAND_UNITS }, (_, unit) =>
    [0.2, 0.4, 0.6, 0.8].map((t, i) => ({
      x: unit * 150 + 150 * t,
      y: swagY(t) + 2,
      color: BULB_COLORS[(unit + i) % 4] as string,
      group: (unit * 4 + i) % 3,
    })),
  ).flat()
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${GARLAND_UNITS * 150} 40`}
      className="absolute top-0 left-1/2 h-10 -translate-x-1/2"
      style={{ width: GARLAND_UNITS * 150 }}
    >
      <defs>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={NOEL.goldLight} stopOpacity="0.85" />
          <stop offset="1" stopColor={NOEL.gold} stopOpacity="0" />
        </radialGradient>
        <g id={swag}>
          <Bough rope={SWAG} needles={SWAG_NEEDLES} />
        </g>
      </defs>
      {Array.from({ length: GARLAND_UNITS }, (_, unit) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
        <use key={unit} href={`#${swag}`} x={unit * 150} />
      ))}
      {[0, 1, 2].map((group) => (
        <g key={group} className="noel-blink" style={{ animationDelay: `${group * -800}ms` }}>
          {bulbs
            .filter((bulb) => bulb.group === group)
            .map((bulb) => (
              <circle key={bulb.x} cx={bulb.x} cy={bulb.y + 6} r="8" fill={`url(#${glow})`} />
            ))}
        </g>
      ))}
      {bulbs.map((bulb) => (
        <g key={bulb.x} transform={`translate(${r1(bulb.x)} ${r1(bulb.y)})`}>
          <rect x="-1.6" y="0" width="3.2" height="3" rx="0.6" fill={NOEL.pineDeep} />
          <path
            d="M0 2.6 C3.4 3.4 4 8 2.6 10.4 C1.6 12 -1.6 12 -2.6 10.4 C-4 8 -3.4 3.4 0 2.6 Z"
            fill={bulb.color}
          />
          <ellipse cx="-1" cy="6.2" rx="0.9" ry="1.8" fill="white" opacity="0.6" />
        </g>
      ))}
      {Array.from({ length: GARLAND_UNITS + 1 }, (_, unit) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
        <g key={unit} transform={`translate(${unit * 150} 7) scale(0.85)`}>
          <Bow color={NOEL.red} />
        </g>
      ))}
    </svg>
  )
}

/** Soft out-of-focus lights on the wall: where, how big (rem), which colour. */
const BOKEH = [
  { left: "8%", top: "16%", size: 3.5, color: NOEL.gold },
  { left: "70%", top: "11%", size: 4.5, color: NOEL.gold },
  { left: "86%", top: "24%", size: 2.5, color: NOEL.redLight },
  { left: "44%", top: "7%", size: 2.75, color: NOEL.gold },
  { left: "-3%", top: "36%", size: 5, color: NOEL.gold },
  { left: "88%", top: "48%", size: 3.5, color: NOEL.gold },
]

function glitter(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => ({
    left: scatter(i, salt) * 100,
    size: 6 + scatter(i, salt + 1) * 7,
    light: scatter(i, salt + 2) > 0.5,
    duration: 16 + scatter(i, salt + 3) * 12,
    delay: -scatter(i, salt + 4) * 28,
    drift: (scatter(i, salt + 5) - 0.5) * 70,
    spin: (scatter(i, salt + 6) - 0.5) * 300,
    fall,
  }))
}

const SCENE_GLITTER = glitter(10, 31, "calc(100svh + 2rem)")
const BOX_GLITTER = glitter(10, 47, "17rem")

/** Gold sparkles drifting down slowly, like glitter in the warm light. */
function Glitter({ items }: { items: ReturnType<typeof glitter> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((piece, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          className="noel-fall absolute -top-5 block"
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
          <svg viewBox="0 0 20 20" width={piece.size} height={piece.size} aria-hidden>
            <path
              d={SPARKLE_PATH}
              fill={piece.light ? NOEL.gold : NOEL.goldDeep}
              opacity={piece.light ? 0.9 : 0.7}
            />
          </svg>
        </span>
      ))}
    </div>
  )
}

/** The room's floor: a red rug with a gold border on warm boards, under the tree and the fire. */
function Room() {
  const rug = useSvgId("rug")
  const tree = useSvgId("scene-tree-light")
  return (
    <div
      className="absolute inset-x-0 bottom-0 h-[40svh] min-h-60"
      style={{ "--floor": "clamp(4rem, 11svh, 6.5rem)" } as CSSProperties}
    >
      {/* Warm light on the wall from the tree and from the fire. */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(14rem 16rem at 8% 70%, ${mix(NOEL.goldLight, "transparent", 70)}, transparent 70%), radial-gradient(14rem 12rem at 92% 85%, ${mix(NOEL.ember, "transparent", 30)}, transparent 70%)`,
        }}
      />
      {/* Floor boards with a skirting board. */}
      <div
        className="absolute inset-x-0 bottom-0 h-(--floor)"
        style={{
          background: `repeating-linear-gradient(90deg, transparent 0 5.5rem, ${mix(NOEL.woodDeep, "transparent", 30)} 5.5rem calc(5.5rem + 1px)), linear-gradient(to bottom, ${NOEL.wood}, ${mix(NOEL.wood, NOEL.woodDeep, 45)})`,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-(--floor) h-2.5"
        style={{
          background: `linear-gradient(to bottom, ${NOEL.cream}, ${NOEL.stone})`,
          boxShadow: `0 2px 4px ${mix(NOEL.cocoa, "transparent", 25)}`,
        }}
      />
      <svg
        aria-hidden
        viewBox="0 0 400 60"
        className="absolute bottom-[calc(var(--floor)*0.08)] left-1/2 h-[calc(var(--floor)*0.72)] w-[min(96%,36rem)] -translate-x-1/2"
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id={rug} cx="0.5" cy="0.4" r="0.6">
            <stop offset="0" stopColor={NOEL.red} />
            <stop offset="1" stopColor={NOEL.redDeep} />
          </radialGradient>
        </defs>
        <ellipse cx="200" cy="32" rx="196" ry="26" fill={NOEL.cocoa} opacity="0.25" />
        <ellipse cx="200" cy="30" rx="196" ry="26" fill={`url(#${rug})`} />
        <ellipse cx="200" cy="30" rx="184" ry="21" fill="none" stroke={NOEL.gold} strokeWidth="2.5" />
        <ellipse
          cx="200"
          cy="30"
          rx="172"
          ry="17"
          fill="none"
          stroke={NOEL.gold}
          strokeWidth="1"
          strokeDasharray="5 4"
          opacity="0.7"
        />
      </svg>
      {/* The fire's light on the floor, then the fireplace against the wall on the right. */}
      <div
        className="noel-glow absolute right-[-2rem] bottom-0 h-(--floor) w-[clamp(10rem,44vw,14rem)]"
        style={{
          background: `radial-gradient(closest-side, ${mix(NOEL.ember, "transparent", 45)}, transparent)`,
        }}
      />
      <svg
        aria-hidden
        viewBox="0 0 170 160"
        className="absolute right-[-1.75rem] bottom-[calc(var(--floor)-0.75rem)] w-[clamp(8.5rem,36vw,11.5rem)]"
        overflow="visible"
      >
        <Fireplace />
      </svg>
      {/* The tree on the left, its presents spilling towards the middle. */}
      <svg
        aria-hidden
        viewBox="0 0 120 176"
        className="absolute left-[-2.25rem] bottom-[calc(var(--floor)*0.35)] w-[clamp(8.5rem,38vw,12rem)]"
        overflow="visible"
      >
        <defs>
          <radialGradient id={tree}>
            <stop offset="0" stopColor={NOEL.goldLight} stopOpacity="0.6" />
            <stop offset="1" stopColor={NOEL.goldLight} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="100" rx="80" ry="90" fill={`url(#${tree})`} />
        <ellipse cx="62" cy="176" rx="54" ry="5" fill={NOEL.cocoa} opacity="0.3" />
        <Fir />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 120 50"
        className="absolute bottom-[calc(var(--floor)*0.12)] left-[clamp(4.5rem,24vw,9rem)] w-[clamp(6.5rem,28vw,9rem)]"
        overflow="visible"
      >
        <g transform="translate(46 44)">
          <Present w={30} h={22} d={10} paper={NOEL.pine} ribbon={NOEL.gold} />
        </g>
        <g transform="translate(4 48)">
          <Present w={38} h={28} d={12} paper={NOEL.red} ribbon={NOEL.gold} />
        </g>
        <g transform="translate(80 49)">
          <Present w={22} h={15} d={8} paper={NOEL.gold} ribbon={NOEL.red} />
        </g>
      </svg>
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: NOEL.wall }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(40rem 26rem at 50% 30%, ${mix(NOEL.cream, "transparent", 90)}, transparent 70%), repeating-linear-gradient(90deg, transparent 0 2.75rem, ${mix(NOEL.goldDeep, "transparent", 7)} 2.75rem 3rem), linear-gradient(to bottom, ${NOEL.wall}, ${NOEL.cream} 45%, ${NOEL.wall})`,
        }}
      >
        {BOKEH.map((spot) => (
          <span
            key={spot.left + spot.top}
            className="absolute block rounded-full"
            style={{
              left: spot.left,
              top: spot.top,
              width: `${spot.size}rem`,
              height: `${spot.size}rem`,
              background: `radial-gradient(closest-side, ${mix(spot.color, "transparent", 9)}, ${mix(spot.color, "transparent", 15)} 78%, transparent)`,
            }}
          />
        ))}
        <Room />
        <Glitter items={SCENE_GLITTER} />
        {/* Only where the screen is tall enough to give the garland its own strip above the header. */}
        <div className="absolute inset-x-0 top-[env(safe-area-inset-top)] hidden h-10 tall:block">
          <Garland />
        </div>
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

const WINDOW = "M150 122 V64 A27 27 0 0 1 204 64 V122 Z"

const HERO_FLAKES = [
  { x: 160, y: 30, r: 1.6, drift: 6, duration: 8, delay: -1 },
  { x: 172, y: 20, r: 1.2, drift: -5, duration: 10, delay: -5 },
  { x: 186, y: 34, r: 1.8, drift: 5, duration: 7.5, delay: -3 },
  { x: 196, y: 24, r: 1.3, drift: -6, duration: 9, delay: -7 },
  { x: 178, y: 10, r: 1.5, drift: 4, duration: 8.5, delay: -2.4 },
]

const HERO_SPARKLES = [
  { x: 28, y: 66, size: 11, delay: 0 },
  { x: 230, y: 30, size: 9, delay: 1200 },
  { x: 240, y: 138, size: 8, delay: 2200 },
]

function Hero() {
  const wall = useSvgId("hero-wall")
  const paper = useSvgId("hero-paper")
  const sky = useSvgId("hero-sky")
  const floor = useSvgId("hero-floor")
  const rug = useSvgId("hero-rug")
  const rim = useSvgId("hero-rim")
  const plinth = useSvgId("hero-plinth")
  const warm = useSvgId("hero-warm")
  const disk = useSvgId("hero-disk")
  const pane = useSvgId("hero-pane")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 214" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={wall} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={NOEL.wine} />
            <stop offset="0.75" stopColor={mix(NOEL.red, NOEL.redDeep, 45)} />
          </linearGradient>
          <pattern id={paper} width="18" height="18" patternUnits="userSpaceOnUse">
            <path d={SPARKLE_PATH} transform="translate(5 5) scale(0.4)" fill={NOEL.gold} opacity="0.22" />
          </pattern>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={NOEL.night} />
            <stop offset="1" stopColor={NOEL.dusk} />
          </linearGradient>
          <linearGradient id={floor} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={NOEL.wood} />
            <stop offset="1" stopColor={NOEL.woodDeep} />
          </linearGradient>
          <radialGradient id={rug} cx="0.5" cy="0.35" r="0.65">
            <stop offset="0" stopColor={NOEL.red} />
            <stop offset="1" stopColor={NOEL.redDeep} />
          </radialGradient>
          <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={NOEL.goldLight} />
            <stop offset="0.5" stopColor={NOEL.gold} />
            <stop offset="1" stopColor={NOEL.goldDeep} />
          </linearGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={NOEL.cocoa} stopOpacity="0.28" />
            <stop offset="1" stopColor={NOEL.cocoa} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={warm}>
            <stop offset="0" stopColor={NOEL.goldLight} stopOpacity="0.75" />
            <stop offset="0.5" stopColor={NOEL.gold} stopOpacity="0.25" />
            <stop offset="1" stopColor={NOEL.gold} stopOpacity="0" />
          </radialGradient>
          <clipPath id={disk}>
            <circle cx="130" cy="102" r="92" />
          </clipPath>
          <clipPath id={pane}>
            <path d={WINDOW} />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="204" rx="120" ry="9" fill={`url(#${plinth})`} />
        {/* A round view into a warm red room, a snowy evening behind its window. */}
        <g clipPath={`url(#${disk})`}>
          <rect x="30" y="0" width="200" height="200" fill={`url(#${wall})`} />
          <rect x="30" y="0" width="200" height="200" fill={`url(#${paper})`} />
          <circle cx="98" cy="96" r="82" fill={`url(#${warm})`} />
          <g clipPath={`url(#${pane})`}>
            <rect x="148" y="30" width="60" height="96" fill={`url(#${sky})`} />
            {[
              [158, 52],
              [190, 46],
              [176, 64],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="0.8" fill="white" opacity="0.8" />
            ))}
            <path d="M146 108 C160 98 176 104 188 98 C196 95 202 97 208 100 V126 H146 Z" fill={NOEL.dusk} />
            <path
              d="M146 112 C160 104 178 110 190 104 C198 101 204 103 208 106 V126 H146 Z"
              fill="oklch(93% 0.02 250)"
            />
            <path
              d="M166 104 L170 94 L174 104 Z M184 102 L189 90 L194 102 Z"
              fill={NOEL.pineDeep}
              opacity="0.8"
            />
            {HERO_FLAKES.map((flake) => (
              <circle
                key={flake.x}
                cx={flake.x}
                cy={flake.y}
                r={flake.r}
                fill="white"
                className="noel-flake"
                style={
                  {
                    animationDuration: `${flake.duration}s`,
                    animationDelay: `${flake.delay}s`,
                    "--drift": `${flake.drift}px`,
                  } as CSSProperties
                }
              />
            ))}
            <path d="M150 122 C156 116 166 118 170 120 C176 116 190 116 204 121 V122 Z" fill="white" />
          </g>
          <path d={WINDOW} fill="none" stroke={NOEL.cream} strokeWidth="5" />
          <path d="M177 37 V122 M150 86 H204" stroke={NOEL.cream} strokeWidth="2.5" />
          <rect x="144" y="121" width="66" height="6" rx="2" fill={NOEL.cream} />
          <rect x="146" y="127" width="62" height="3" fill={NOEL.cocoa} opacity="0.25" />
          {/* The floor, and the skirting board along the wall. */}
          <rect x="30" y="150" width="200" height="60" fill={`url(#${floor})`} />
          <rect x="30" y="146" width="200" height="5" fill={NOEL.stone} />
          <rect x="30" y="151" width="200" height="2" fill={NOEL.cocoa} opacity="0.25" />
        </g>
        <circle cx="130" cy="102" r="92" fill="none" stroke={`url(#${rim})`} strokeWidth="3.5" />
        {/* The rug, wider than the window on the room, like a base. */}
        <ellipse cx="130" cy="188" rx="116" ry="17" fill={NOEL.cocoa} opacity="0.25" />
        <ellipse cx="130" cy="186" rx="116" ry="17" fill={`url(#${rug})`} />
        <ellipse cx="130" cy="186" rx="108" ry="13.5" fill="none" stroke={NOEL.gold} strokeWidth="2" />
        <ellipse
          cx="130"
          cy="186"
          rx="100"
          ry="10.5"
          fill="none"
          stroke={NOEL.gold}
          strokeWidth="0.8"
          strokeDasharray="4 3"
          opacity="0.7"
        />
        <ellipse cx="102" cy="187" rx="50" ry="5" fill={NOEL.cocoa} opacity="0.3" />
        <g transform="translate(45 14) scale(0.95)">
          <Fir />
        </g>
        <g transform="translate(176 180)">
          <Present w={26} h={20} d={10} paper={NOEL.pine} ribbon={NOEL.redLight} />
        </g>
        <g transform="translate(146 192)">
          <Present w={38} h={30} d={13} paper={NOEL.red} ribbon={NOEL.gold} />
        </g>
        <g transform="translate(40 194)">
          <Present w={28} h={20} d={10} paper={NOEL.gold} ribbon={NOEL.red} />
        </g>
        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={NOEL.gold}
              className="noel-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** Santa's hat in red velvet, its tip flopping to the right, with a fur band and pompom. */
function Topper() {
  const velvet = useSvgId("santa-velvet")
  const fur = useSvgId("santa-fur")
  return (
    <g>
      <defs>
        <radialGradient id={velvet} cx="0.3" cy="0.3" r="0.9">
          <stop offset="0" stopColor={mix(NOEL.redLight, "white", 80)} />
          <stop offset="0.45" stopColor={NOEL.red} />
          <stop offset="1" stopColor={NOEL.wine} />
        </radialGradient>
        <radialGradient id={fur} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={NOEL.cream} />
          <stop offset="1" stopColor={NOEL.stoneDeep} />
        </radialGradient>
      </defs>
      <path
        d="M-11.5 -2 C-11 -13 -4 -22.5 6 -22.5 C11 -22.5 15 -19.5 16.5 -14.5 C13.5 -16.5 10 -16 8.6 -12.6 C7.4 -9.6 8.6 -5.6 10.5 -2 Z"
        fill={`url(#${velvet})`}
      />
      <path
        d="M8.6 -12.6 C10 -16 13.5 -16.5 16.5 -14.5 C14 -14.2 11.6 -12.4 10.4 -9.6 Z"
        fill={NOEL.wine}
        opacity="0.5"
      />
      <path
        d="M-7.5 -7 C-6.5 -14 -2 -19 4 -20.5"
        stroke="white"
        strokeWidth="1.4"
        opacity="0.35"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-13.5 -1.2 C-13.8 -3.4 -12 -4.6 -10.4 -4 C-9.4 -5.4 -7.2 -5.4 -6.2 -4.2 C-5 -5.4 -2.8 -5.4 -1.8 -4.2 C-0.6 -5.4 1.6 -5.4 2.6 -4.2 C3.8 -5.4 6 -5.4 7 -4.2 C8 -5.4 10.4 -5.2 11 -3.6 C12.8 -3.8 14 -2.2 13.4 -0.2 C14.2 1.6 13 3.6 11 3.4 C10 4.8 7.6 4.8 6.8 3.6 C5.6 4.8 3.4 4.8 2.4 3.6 C1.2 4.8 -1 4.8 -2 3.6 C-3.2 4.8 -5.4 4.8 -6.4 3.6 C-7.4 4.8 -9.8 4.6 -10.6 3.2 C-12.6 3.4 -14.2 1.4 -13.5 -1.2 Z"
        fill={`url(#${fur})`}
      />
      <path
        d="M-11 2.2 C-6 3.4 6 3.4 11.6 2"
        stroke={NOEL.stoneDeep}
        strokeWidth="0.8"
        opacity="0.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="16.8" cy="-14" r="4.6" fill={`url(#${fur})`} />
      <circle cx="15.6" cy="-15.4" r="1.4" fill="white" opacity="0.9" />
    </g>
  )
}

function Particles() {
  return <Glitter items={BOX_GLITTER} />
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`

export const christmasLook: Look = {
  id: "christmas",
  Scene,
  strip: true,
  night: false,
  cards: true,
  motif: STAR,
  colors: {
    light: NOEL.redLight,
    main: NOEL.red,
    deep: NOEL.redDeep,
    accent: NOEL.gold,
    accentDeep: NOEL.goldDeep,
    accentInk: NOEL.cocoa,
    ink: NOEL.wine,
  },
  snowy: true,
  wheel: {
    segments: [
      { fill: NOEL.red, text: "white" },
      { fill: NOEL.pine, text: "white" },
      { fill: NOEL.gold, text: NOEL.cocoa },
    ],
    mine: { fill: NOEL.cream, text: NOEL.redDeep },
    rim: NOEL.pineDeep,
    seam: NOEL.goldLight,
    bulbs: [NOEL.goldLight, NOEL.redLight, "white", NOEL.gold],
  },
  confetti: [NOEL.red, NOEL.gold, NOEL.pine, NOEL.goldLight, NOEL.redLight, "white", NOEL.pineLight],
  bars: {
    mine: stripes(NOEL.red, "oklch(62% 0.18 27)"),
    other: stripes("oklch(84% 0.06 150)", "oklch(89% 0.045 150)"),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: `linear-gradient(165deg, ${NOEL.redLight}, ${NOEL.redDeep})`, text: "white" },
    weak: { fill: `linear-gradient(165deg, ${NOEL.pineLight}, ${NOEL.pineDeep})`, text: "white" },
    mine: { fill: `linear-gradient(165deg, ${NOEL.goldLight}, ${NOEL.gold})`, text: NOEL.cocoa },
    cap: NOEL.goldDeep,
  },
  podium: [
    { fill: `linear-gradient(180deg, ${NOEL.goldLight}, ${NOEL.goldDeep})`, text: NOEL.cocoa },
    { fill: `linear-gradient(180deg, ${NOEL.redLight}, ${NOEL.redDeep})`, text: "white" },
    { fill: `linear-gradient(180deg, ${NOEL.pineLight}, ${NOEL.pineDeep})`, text: "white" },
  ],
  Hero,
  Topper,
  Particles,
}
