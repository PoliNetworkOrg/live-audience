import type { ReactNode } from "react"
import { useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./anti-mafia.css"

/**
 * Giornata della memoria e dell'impegno in ricordo delle vittime innocenti delle mafie (21 March,
 * the first day of spring): a day of memory and civic commitment, not a feast. Clear spring
 * morning light on a Palermo façade, white sheets hung from its iron balconies as people did in
 * 1992 and still do, an olive branch in the foreground; at the foot of the page a long march of
 * people walking together seen from afar, along a road between olive trees, carrying plain white
 * banners. No faces, no names, nothing from crime films.
 *
 * PoliNetwork takes part the way an association does: on one balcony the sheet is tied to the
 * railing with a cord pinned by a tiny logo badge, and in the march one small blue banner with the
 * logo is carried among the white ones. Never on the sheets' cloth or as a symbol of its own.
 * No hat on the piggy bank, nothing falling, no confetti or sparks on a win (`quiet`).
 */

const AM = {
  sky: "oklch(94.5% 0.022 232)",
  skyHigh: "oklch(91% 0.032 236)",
  paper: "oklch(98.2% 0.006 92)",
  mist: "oklch(96% 0.012 110)",
  meadow: "oklch(88% 0.045 120)",
  stucco: "oklch(89% 0.045 70)",
  stuccoLight: "oklch(94% 0.03 78)",
  stuccoShade: "oklch(80% 0.05 60)",
  stuccoDeep: "oklch(66% 0.05 52)",
  stone: "oklch(92% 0.018 85)",
  stoneShade: "oklch(78% 0.024 75)",
  iron: "oklch(27% 0.014 250)",
  ironLight: "oklch(46% 0.016 250)",
  room: "oklch(30% 0.02 60)",
  roomDeep: "oklch(22% 0.016 60)",
  glass: "oklch(80% 0.03 230)",
  shutter: "oklch(56% 0.045 165)",
  shutterLight: "oklch(66% 0.045 160)",
  shutterDeep: "oklch(42% 0.04 168)",
  sheet: "oklch(99% 0.003 95)",
  sheetShade: "oklch(91% 0.012 240)",
  sheetDeep: "oklch(82% 0.018 245)",
  olive: "oklch(48% 0.055 128)",
  oliveLight: "oklch(62% 0.055 125)",
  oliveDeep: "oklch(35% 0.045 132)",
  silver: "oklch(82% 0.022 140)",
  bark: "oklch(45% 0.025 70)",
  barkDeep: "oklch(34% 0.02 65)",
  road: "oklch(90% 0.025 80)",
  ink: "oklch(28% 0.03 250)",
}

/** Deterministic pseudo-random numbers, so things look placed by hand but never move. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}
const r1 = (value: number) => Math.round(value * 10) / 10
const r2 = (value: number) => Math.round(value * 100) / 100

// ---- the olive leaf, and the theme's symbol made of it --------------------------------------

/**
 * An olive leaf as a closed path: its stalk at (x, y), pointing `angle` degrees clockwise from up,
 * `len` long and `width` wide. Every leaf winds the same way, so leaves that touch stay solid.
 */
function leafPath(x: number, y: number, angle: number, len: number, width: number) {
  const a = (angle * Math.PI) / 180
  const along = { x: Math.sin(a), y: -Math.cos(a) }
  const across = { x: Math.cos(a), y: Math.sin(a) }
  const at = (t: number, w: number) =>
    `${r2(x + along.x * len * t + across.x * w)} ${r2(y + along.y * len * t + across.y * w)}`
  const half = width / 2
  return `M${at(0, 0)} C${at(0.2, half)} ${at(0.7, half)} ${at(1, 0)} C${at(0.7, -half)} ${at(0.2, -half)} ${at(0, 0)} Z`
}

/** The theme's symbol, in a 0 0 20 20 box: an olive sprig, its stem leaning right, six leaves. */
const SPRIG = [
  leafPath(5, 18.4, 34, 17.6, 1.1),
  leafPath(7, 15.4, -28, 6.4, 2.6),
  leafPath(8.2, 13.6, 86, 6.4, 2.6),
  leafPath(9.8, 11, -20, 6, 2.4),
  leafPath(11.2, 8.8, 92, 6, 2.4),
  leafPath(12.8, 6.4, -6, 5.6, 2.3),
  leafPath(14, 4.6, 70, 5.4, 2.2),
].join(" ")

/**
 * An olive branch: a twig from `from` bending to `to`, with leaves along it in pairs, dark green
 * above and silver beneath, some turned to show their silver side as olive leaves do in a breeze.
 */
function OliveBranch({
  points,
  leaves,
  twig,
  className,
}: {
  points: string
  leaves: { x: number; y: number; angle: number; len: number; silver: boolean }[]
  twig: number
  className?: string
}) {
  return (
    <g className={className}>
      <path d={points} stroke={AM.bark} strokeWidth={twig} strokeLinecap="round" fill="none" />
      <path
        d={points}
        stroke={AM.barkDeep}
        strokeOpacity="0.4"
        strokeWidth={twig * 0.4}
        strokeLinecap="round"
        fill="none"
        transform="translate(0.4 0.5)"
      />
      {leaves.map((leaf) => (
        <g key={`${leaf.x}-${leaf.y}-${leaf.angle}`}>
          <path
            d={leafPath(leaf.x, leaf.y, leaf.angle, leaf.len, leaf.len * 0.24)}
            fill={leaf.silver ? AM.silver : AM.olive}
          />
          <path
            d={leafPath(leaf.x, leaf.y, leaf.angle, leaf.len * 0.94, leaf.len * 0.07)}
            fill={leaf.silver ? "oklch(90% 0.012 140)" : AM.oliveLight}
            opacity="0.65"
          />
        </g>
      ))}
    </g>
  )
}

/** Leaves along a cubic from p0 to p3 (through p1, p2), alternating sides, shorter at the tip. */
function leavesAlong(p: number[], count: number, len: number, salt: number) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = p as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ]
  return Array.from({ length: count }, (_, i) => {
    const t = 0.12 + (i / (count - 1)) * 0.86
    const u = 1 - t
    const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3
    const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3
    const dx = 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2)
    const dy = 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2)
    const heading = (Math.atan2(dx, -dy) * 180) / Math.PI
    const side = i % 2 ? 1 : -1
    return {
      x: r1(x),
      y: r1(y),
      angle: r1(heading + side * (38 + scatter(i, salt) * 22)),
      len: r1(len * (1 - t * 0.35) * (0.85 + scatter(i, salt + 1) * 0.3)),
      silver: scatter(i, salt + 2) > 0.66,
    }
  })
}

// ---- the façade --------------------------------------------------------------------------

/** A shutter opened flat against the wall, `w` wide from x, between top and bottom: its louvres. */
function Shutter({ x, top, bottom, w }: { x: number; top: number; bottom: number; w: number }) {
  const slats = Array.from({ length: Math.floor((bottom - top - 6) / 3) }, (_, i) => top + 4 + i * 3)
  return (
    <g>
      <rect x={x + 1.6} y={top + 1.8} width={w} height={bottom - top} fill={AM.stuccoDeep} opacity="0.28" />
      <rect x={x} y={top} width={w} height={bottom - top} rx="0.6" fill={AM.shutter} />
      <rect
        x={x + 1.2}
        y={top + 1.2}
        width={w - 2.4}
        height={bottom - top - 2.4}
        fill="none"
        stroke={AM.shutterDeep}
        strokeWidth="0.5"
      />
      {slats.map((y) => (
        <g key={y}>
          <path d={`M${x + 1.6} ${y} H${x + w - 1.6}`} stroke={AM.shutterDeep} strokeWidth="0.9" />
          <path d={`M${x + 1.6} ${y + 0.9} H${x + w - 1.6}`} stroke={AM.shutterLight} strokeWidth="0.5" />
        </g>
      ))}
    </g>
  )
}

/**
 * The white sheet hung over a railing whose top rail is at (x, rail): the fold over the rail, the
 * cloth falling in soft folds to `drop` below it, and the two cords tying its corners.
 */
function Sheet({
  ids,
  x,
  rail,
  drop,
  delay,
  pinned,
}: {
  ids: { cloth: string }
  x: number
  rail: number
  drop: number
  delay: number
  pinned?: boolean
}) {
  const bottom = rail + drop
  const folds = [-17, -6, 5, 15]
  return (
    <g>
      {/* Its shadow on the wall and the balcony, cast down and right by the morning sun. */}
      <path
        d={`M${x - 24} ${rail + 2} H${x + 30} L${x + 31} ${bottom + 4} C${x + 18} ${bottom + 7} ${x - 4} ${bottom + 2} ${x - 22} ${bottom + 6} Z`}
        fill={AM.stuccoDeep}
        opacity="0.22"
      />
      <g className="am-sheet" style={{ animationDelay: `${delay}s` }}>
        <path
          d={`M${x - 27} ${rail - 1} H${x + 27} L${x + 28.6} ${bottom} C${x + 20} ${bottom + 2.6} ${x + 12} ${bottom - 1.6} ${x + 4} ${bottom + 1.4} C${x - 6} ${bottom + 3.4} ${x - 16} ${bottom - 1} ${x - 28.6} ${bottom + 1.6} Z`}
          fill={`url(#${ids.cloth})`}
        />
        {/* Soft folds falling from the tied corners and the rail. */}
        {folds.map((dx, index) => (
          <path
            key={dx}
            d={`M${x + dx} ${rail + 2} C${x + dx + 1.6} ${rail + drop * 0.4} ${x + dx - 1.2} ${rail + drop * 0.7} ${x + dx + (index % 2 ? 1.2 : -1)} ${bottom - 0.6} L${x + dx + (index % 2 ? 4 : 2.4)} ${bottom} C${x + dx + 2.6} ${rail + drop * 0.6} ${x + dx + 3.4} ${rail + drop * 0.3} ${x + dx} ${rail + 2} Z`}
            fill={AM.sheetDeep}
            opacity={index === 0 ? 0.25 : 0.4}
          />
        ))}
        <path
          d={`M${x - 25.6} ${rail + 2} C${x - 26.4} ${rail + drop * 0.5} ${x - 27.2} ${rail + drop * 0.8} ${x - 27.6} ${bottom}`}
          stroke="white"
          strokeWidth="1"
          fill="none"
        />
        <path
          d={`M${x - 27} ${bottom + 1.2} C${x - 16} ${bottom - 1.4} ${x - 6} ${bottom + 3} ${x + 4} ${bottom + 0.8}`}
          stroke={AM.sheetDeep}
          strokeWidth="0.5"
          strokeOpacity="0.7"
          fill="none"
        />
      </g>
      {/* The fold over the top rail, and the cords at the corners. */}
      <path
        d={`M${x - 27.6} ${rail - 2.4} C${x - 10} ${rail - 3.6} ${x + 10} ${rail - 3.6} ${x + 27.6} ${rail - 2.4} L${x + 27.6} ${rail + 1.6} C${x + 10} ${rail + 0.8} ${x - 10} ${rail + 0.8} ${x - 27.6} ${rail + 1.6} Z`}
        fill={AM.sheet}
      />
      <path
        d={`M${x - 27.6} ${rail + 1.6} C${x - 10} ${rail + 0.8} ${x + 10} ${rail + 0.8} ${x + 27.6} ${rail + 1.6}`}
        stroke={AM.sheetDeep}
        strokeWidth="0.7"
        fill="none"
      />
      {[-26.4, 26.4].map((dx) => (
        <g key={dx}>
          <path
            d={`M${x + dx - 1.6} ${rail - 2.6} C${x + dx - 2} ${rail + 1} ${x + dx + 2} ${rail + 1} ${x + dx + 1.6} ${rail - 2.6}`}
            stroke={AM.stoneShade}
            strokeWidth="0.9"
            fill="none"
          />
          <path
            d={`M${x + dx} ${rail + 0.4} l${dx < 0 ? -1.4 : 1.4} 3.6`}
            stroke={AM.stoneShade}
            strokeWidth="0.7"
            strokeLinecap="round"
          />
        </g>
      ))}
      {pinned && <PnLogo x={x - 26.4} y={rail - 0.6} size={8.6} rim={PN.navy} dotted={false} />}
    </g>
  )
}

/**
 * One bay of the façade: a tall French window with its stone frame and cornice, open green
 * shutters, a balcony slab on two corbels with a bellied iron railing (as in old Palermo), and a
 * white sheet hung over it. `floor` is the balcony's floor.
 */
function Bay({
  ids,
  x,
  floor,
  drop,
  delay,
  pinned,
}: {
  ids: { cloth: string; room: string; slabShadow: string }
  x: number
  floor: number
  drop: number
  delay: number
  pinned?: boolean
}) {
  const top = floor - 62
  const rail = floor - 22
  const bars = Array.from({ length: 13 }, (_, i) => x - 27 + i * 4.5)
  return (
    <g>
      {/* The cornice over the window, its shadow, the stone frame and the dark room inside. */}
      <path d={`M${x - 26} ${top - 9} H${x + 26} L${x + 24} ${top - 4} H${x - 24} Z`} fill={AM.stone} />
      <path d={`M${x - 26} ${top - 9} H${x + 26}`} stroke="white" strokeWidth="0.8" />
      <rect x={x - 24} y={top - 4} width="48" height="2.6" fill={AM.stuccoDeep} opacity="0.35" />
      <rect x={x - 20} y={top - 4} width="40" height={floor - top + 4} fill={AM.stone} />
      <path d={`M${x - 20} ${top - 4} V${floor}`} stroke="white" strokeOpacity="0.8" strokeWidth="0.8" />
      <rect x={x - 15.5} y={top} width="31" height={floor - top} fill={`url(#${ids.room})`} />
      {/* The glazed doors, opened inwards, catching the sky. */}
      <path
        d={`M${x - 15.5} ${top} L${x - 9} ${top + 3} V${floor - 2} L${x - 15.5} ${floor} Z`}
        fill={AM.glass}
        opacity="0.55"
      />
      <path
        d={`M${x + 15.5} ${top} L${x + 9.6} ${top + 3} V${floor - 2} L${x + 15.5} ${floor} Z`}
        fill={AM.glass}
        opacity="0.3"
      />
      <path
        d={`M${x - 12.4} ${top + 2} V${floor - 1} M${x + 12.6} ${top + 2} V${floor - 1}`}
        stroke={AM.ironLight}
        strokeOpacity="0.6"
        strokeWidth="0.5"
      />
      <Shutter x={x - 36} top={top - 1} bottom={floor} w={14} />
      <Shutter x={x + 22} top={top - 1} bottom={floor} w={14} />

      {/* The balcony slab on two corbels, and its shadow on the wall below. */}
      <rect x={x - 34} y={floor + 6} width="68" height="9" fill={`url(#${ids.slabShadow})`} />
      {[-25, 25].map((dx) => (
        <path
          key={dx}
          d={`M${x + dx - 3.2} ${floor + 5} H${x + dx + 3.2} V${floor + 7} C${x + dx + 3.2} ${floor + 11} ${x + dx + 0.6} ${floor + 13} ${x + dx} ${floor + 15} C${x + dx - 1.6} ${floor + 12} ${x + dx - 3.2} ${floor + 10} ${x + dx - 3.2} ${floor + 7} Z`}
          fill={AM.stone}
          stroke={AM.stoneShade}
          strokeWidth="0.5"
        />
      ))}
      <path
        d={`M${x - 35} ${floor - 1} H${x + 35} L${x + 36} ${floor + 1.6} H${x - 36} Z`}
        fill={AM.stoneShade}
      />
      <rect x={x - 36} y={floor + 1.6} width="72" height="4.4" fill={AM.stone} />
      <path d={`M${x - 36} ${floor + 1.9} H${x + 36}`} stroke="white" strokeWidth="0.7" />
      <path d={`M${x - 36} ${floor + 5.8} H${x + 36}`} stroke={AM.stoneShade} strokeWidth="0.6" />

      {/* The railing, bellied at the bottom: two curved sides, bars, a band of rings. */}
      <g stroke={AM.iron} fill="none" strokeLinecap="round">
        <path
          d={`M${x - 32} ${rail} C${x - 33} ${floor - 12} ${x - 37} ${floor - 8} ${x - 34} ${floor - 1}`}
          strokeWidth="1.2"
        />
        <path
          d={`M${x + 32} ${rail} C${x + 33} ${floor - 12} ${x + 37} ${floor - 8} ${x + 34} ${floor - 1}`}
          strokeWidth="1.2"
        />
        {bars.map((bx) => (
          <path key={bx} d={`M${r1(bx)} ${rail} V${floor - 1}`} strokeWidth="0.7" />
        ))}
        <path d={`M${x - 34} ${floor - 6.4} H${x + 34}`} strokeWidth="0.8" />
        <path d={`M${x - 32.6} ${rail} H${x + 32.6}`} strokeWidth="1.8" />
        <path d={`M${x - 32} ${rail - 0.5} H${x + 32}`} stroke={AM.ironLight} strokeWidth="0.5" />
      </g>
      <g fill="none" stroke={AM.iron} strokeWidth="0.55">
        {bars.slice(0, -1).map((bx) => (
          <circle key={bx} cx={r1(bx + 2.25)} cy={floor - 3.6} r="1.5" />
        ))}
      </g>
      <Sheet ids={ids} x={x} rail={rail} drop={drop} delay={delay} pinned={pinned} />
    </g>
  )
}

/** The branch across the corner of the picture, as a cubic: start, two controls, end. */
const HERO_BRANCH = [372, 96, 300, 92, 262, 116, 232, 150]
const HERO_TWIG = [292, 106, 280, 88, 266, 78, 248, 74]
const HERO_LOW = [280, 112, 274, 128, 270, 142, 258, 160]
const HERO_LEAVES = [
  ...leavesAlong(HERO_BRANCH, 22, 20, 3),
  ...leavesAlong(HERO_TWIG, 12, 17, 9),
  ...leavesAlong(HERO_LOW, 10, 16, 15),
]
const pathOf = (p: number[]) => `M${p[0]} ${p[1]} C${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}`

/**
 * The façade of an old Palermo house in the morning sun: two floors of balconies, a white sheet
 * hung from each, and an olive branch reaching in from the right.
 */
function Hero() {
  const wall = useSvgId("wall")
  const fadeFill = useSvgId("fade-fill")
  const fadeMask = useSvgId("fade-mask")
  const cloth = useSvgId("cloth")
  const room = useSvgId("room")
  const slabShadow = useSvgId("slab-shadow")
  const sun = useSvgId("sun")
  const ids = { cloth, room, slabShadow }
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-72 max-w-full">
      <svg aria-hidden viewBox="0 0 300 220" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={wall} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={AM.stuccoLight} />
            <stop offset="0.55" stopColor={AM.stucco} />
            <stop offset="1" stopColor={AM.stuccoShade} />
          </linearGradient>
          {/* The house dissolves into the page all round, more at the top. */}
          <radialGradient
            id={fadeFill}
            gradientUnits="userSpaceOnUse"
            cx="140"
            cy="150"
            r="160"
            gradientTransform="translate(140 150) scale(1 0.92) translate(-140 -150)"
          >
            <stop offset="0.45" stopColor="white" />
            <stop offset="0.97" stopColor="black" />
          </radialGradient>
          <mask id={fadeMask} maskContentUnits="userSpaceOnUse">
            <rect x="-20" y="-30" width="340" height="270" fill={`url(#${fadeFill})`} />
          </mask>
          {/* Sheets lit from the upper left: bright on the left, cool in their own shade. */}
          <linearGradient id={cloth} x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor="white" />
            <stop offset="0.55" stopColor={AM.sheet} />
            <stop offset="1" stopColor={AM.sheetShade} />
          </linearGradient>
          <linearGradient id={room} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AM.roomDeep} />
            <stop offset="1" stopColor={AM.room} />
          </linearGradient>
          <linearGradient id={slabShadow} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AM.stuccoDeep} stopOpacity="0.45" />
            <stop offset="1" stopColor={AM.stuccoDeep} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={sun}>
            <stop offset="0" stopColor="oklch(99% 0.03 95)" stopOpacity="0.9" />
            <stop offset="0.5" stopColor="oklch(97% 0.04 90)" stopOpacity="0.35" />
            <stop offset="1" stopColor="oklch(97% 0.04 90)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g mask={`url(#${fadeMask})`}>
          <rect x="-20" y="-30" width="340" height="270" fill={`url(#${wall})`} />
          {/* The string courses between the floors. */}
          {[86, 190].map((y) => (
            <g key={y}>
              <rect x="-20" y={y} width="340" height="4" fill={AM.stone} />
              <path d={`M-20 ${y + 0.3} H320`} stroke="white" strokeWidth="0.7" />
              <rect x="-20" y={y + 4} width="340" height="3" fill={AM.stuccoDeep} opacity="0.25" />
            </g>
          ))}
          <Bay ids={ids} x={84} floor={68} drop={50} delay={-1.6} />
          <Bay ids={ids} x={196} floor={68} drop={48} delay={-3.4} />
          <Bay ids={ids} x={84} floor={170} drop={56} delay={0} pinned />
          <Bay ids={ids} x={196} floor={170} drop={54} delay={-2.4} />
        </g>
        {/* Morning sun from the upper left, and a long soft beam across the wall. */}
        <ellipse cx="40" cy="20" rx="150" ry="120" fill={`url(#${sun})`} />
        <path d="M-20 40 L60 -30 L180 -30 L-20 150 Z" fill="white" opacity="0.12" />

        {/* The olive branch, in front, swaying a little. */}
        <OliveBranch
          className="am-branch"
          points={`${pathOf(HERO_BRANCH)} ${pathOf(HERO_TWIG)} ${pathOf(HERO_LOW)}`}
          leaves={HERO_LEAVES}
          twig={2.2}
        />
      </svg>
    </div>
  )
}

// ---- the scene: the march seen from afar ---------------------------------------------------

const WIDTH = 460
const HEIGHT = 100
/** The road's centre line, from left to right, as y at x. */
const roadY = (x: number) => r1(60 - 6 * Math.sin((x / WIDTH) * Math.PI) + (x / WIDTH) * 3)

const COATS = [
  "oklch(42% 0.03 250)",
  "oklch(82% 0.02 80)",
  "oklch(55% 0.045 125)",
  "oklch(93% 0.008 90)",
  "oklch(60% 0.03 240)",
  "oklch(50% 0.04 50)",
  "oklch(70% 0.03 70)",
  "oklch(35% 0.02 260)",
  "oklch(76% 0.03 150)",
]
const HAIR = [
  "oklch(30% 0.02 50)",
  "oklch(44% 0.04 60)",
  "oklch(72% 0.01 80)",
  "oklch(24% 0.01 260)",
  "oklch(55% 0.05 65)",
]

/** The people in two ranks, walking right; the back rank a little smaller and higher. */
const WALKERS = [0, 1]
  .flatMap((rank) =>
    Array.from({ length: 52 }, (_, i) => {
      const n = rank * 100 + i
      const x = r1(4 + i * 8.8 + rank * 4.4 + (scatter(n, 1) - 0.5) * 3.4)
      const scale = r2((rank ? 0.86 : 1) * (0.9 + scatter(n, 2) * 0.18))
      return {
        id: n,
        x,
        y: r1(roadY(x) + (rank ? -2.6 : 1.6)),
        scale,
        coat: COATS[Math.floor(scatter(n, 3) * COATS.length)] as string,
        hair: HAIR[Math.floor(scatter(n, 4) * HAIR.length)] as string,
        stride: scatter(n, 5) > 0.5,
      }
    }),
  )
  .sort((a, b) => a.y - b.y)

/** A person walking right, seen from afar: no face, only a coat, legs and a head. Feet at (0, 0). */
function Walker({ coat, hair, stride }: { coat: string; hair: string; stride: boolean }) {
  return (
    <g>
      <ellipse cx="2.4" cy="0.2" rx="3.4" ry="0.7" fill={AM.oliveDeep} opacity="0.18" />
      <path
        d={stride ? "M-0.6 -4.4 L-1.8 0 M0.8 -4.4 L1.8 0" : "M-0.4 -4.4 L-0.8 0 M0.6 -4.4 L0.9 0"}
        stroke="oklch(30% 0.02 250)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path d="M-2.1 -4 L-1.7 -9.2 C-1.6 -10.4 1.6 -10.4 1.7 -9.2 L2.1 -4 Z" fill={coat} />
      <path d="M-1.8 -4.4 L-1.5 -9" stroke="white" strokeOpacity="0.35" strokeWidth="0.5" />
      <circle cy="-11.6" r="1.45" fill={hair} />
    </g>
  )
}

/** A banner carried on two poles between (x0) and (x1), its cloth `h` tall. */
function Banner({
  x0,
  x1,
  base,
  h,
  fill,
  children,
  delay,
}: {
  x0: number
  x1: number
  base: number
  h: number
  fill: string
  children?: ReactNode
  delay: number
}) {
  const top = base - 22
  return (
    <g>
      <path
        d={`M${x0} ${base - 6} V${top - 1} M${x1} ${base - 6} V${top - 1}`}
        stroke={AM.bark}
        strokeWidth="0.7"
        strokeLinecap="round"
      />
      <g className="am-banner" style={{ animationDelay: `${delay}s` }}>
        <path
          d={`M${x0} ${top} C${x0 + (x1 - x0) * 0.35} ${top + 1.2} ${x0 + (x1 - x0) * 0.65} ${top - 1} ${x1} ${top} V${top + h} C${x0 + (x1 - x0) * 0.65} ${top + h - 1} ${x0 + (x1 - x0) * 0.35} ${top + h + 1.2} ${x0} ${top + h} Z`}
          fill={fill}
        />
        <path
          d={`M${x0 + (x1 - x0) * 0.4} ${top + 0.6} V${top + h}`}
          stroke="black"
          strokeOpacity="0.07"
          strokeWidth="2"
        />
        {children}
      </g>
    </g>
  )
}

/** Olive trees dotted over the hills behind the road: x, base y, size. */
const GROVE = Array.from({ length: 12 }, (_, i) => ({
  x: r1(16 + i * 39 + (scatter(i, 21) - 0.5) * 18),
  y: r1(40 + scatter(i, 22) * 6),
  size: r2(0.75 + scatter(i, 23) * 0.5),
}))

/** An olive tree, small and far: a twisted trunk and a crown of silvery green clumps. */
function OliveTree({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="3" cy="0.3" rx="9" ry="1.4" fill={AM.oliveDeep} opacity="0.12" />
      <path d="M-1.4 0 C-0.6 -3 -2 -5 -0.4 -8 L1 -8 C0.4 -5 1.8 -3 1.4 0 Z" fill={AM.bark} />
      <ellipse cx="-3.4" cy="-10.6" rx="5.2" ry="3.6" fill="oklch(66% 0.04 135)" />
      <ellipse cx="3.6" cy="-10" rx="5" ry="3.4" fill="oklch(62% 0.04 132)" />
      <ellipse cx="0" cy="-13.4" rx="5.6" ry="3.8" fill="oklch(72% 0.035 138)" />
      <ellipse cx="-1.6" cy="-14.6" rx="2.8" ry="1.6" fill="oklch(82% 0.025 140)" opacity="0.7" />
    </g>
  )
}

/** The road's far and near edges, as polyline points. */
function roadEdge(dy: number) {
  return Array.from({ length: 24 }, (_, i) => {
    const x = (i / 23) * WIDTH
    return `${r1(x)} ${r1(roadY(x) + dy)}`
  }).join(" L")
}
const ROAD_FAR = roadEdge(-5)
const ROAD_NEAR = roadEdge(6)

/** Small wild flowers of the first day of spring in the grass before the road. */
const FLOWERS = Array.from({ length: 40 }, (_, i) => ({
  x: r1(scatter(i, 31) * WIDTH),
  y: r1(72 + scatter(i, 32) * 26),
  r: r2(0.7 + scatter(i, 33) * 0.6),
  yellow: scatter(i, 34) > 0.7,
}))

/** Tufts of new grass in the meadow. */
const TUFTS = Array.from({ length: 46 }, (_, i) => ({
  x: r1(scatter(i, 41) * WIDTH),
  y: r1(74 + scatter(i, 42) * 26),
  h: r1(1.4 + scatter(i, 43) * 1.4),
}))

function Landscape() {
  const sky = useSvgId("land-fade")
  const skyMask = useSvgId("land-mask")
  const hill = useSvgId("hill")
  const meadow = useSvgId("meadow")
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className="block h-full w-full"
      overflow="visible"
    >
      <defs>
        <linearGradient id={hill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(86% 0.035 130)" />
          <stop offset="1" stopColor="oklch(82% 0.05 120)" />
        </linearGradient>
        <linearGradient id={meadow} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(84% 0.06 122)" />
          <stop offset="1" stopColor="oklch(76% 0.07 128)" />
        </linearGradient>
        {/* The far hills melt into the sky at the top. */}
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.08" stopColor="black" />
          <stop offset="0.42" stopColor="white" />
        </linearGradient>
        <mask id={skyMask} maskUnits="userSpaceOnUse" x="-100" y="-20" width="660" height="140">
          <rect x="-100" y="-20" width="660" height="140" fill={`url(#${sky})`} />
        </mask>
      </defs>
      <g mask={`url(#${skyMask})`}>
        {/* Far hills, bluish with distance, then the nearer slope with its olive grove. */}
        <path
          d="M0 26 C60 14 110 22 170 18 C240 12 300 24 360 16 C400 12 440 18 460 16 V60 H0 Z"
          fill="oklch(87% 0.025 200)"
        />
        <path
          d="M0 40 C50 30 120 36 190 32 C260 28 330 40 400 32 C430 30 450 32 460 32 V70 H0 Z"
          fill={`url(#${hill})`}
        />
        {GROVE.map((tree) => (
          <OliveTree key={tree.x} x={tree.x} y={tree.y} size={tree.size} />
        ))}
      </g>
      {/* The road the march walks along, and the meadow in front. */}
      <path d={`M${ROAD_FAR} L${WIDTH} ${HEIGHT} L0 ${HEIGHT} Z`} fill={AM.road} />
      <path d={`M${ROAD_FAR}`} stroke="white" strokeOpacity="0.6" strokeWidth="0.6" fill="none" />
      <path d={`M${ROAD_NEAR} L${WIDTH} ${HEIGHT} L0 ${HEIGHT} Z`} fill={`url(#${meadow})`} />
      {TUFTS.map((tuft) => (
        <path
          key={`${tuft.x}-${tuft.y}`}
          d={`M${tuft.x - 1.6} ${tuft.y} l-0.8 -${tuft.h} M${tuft.x} ${tuft.y} l0.3 -${r1(tuft.h * 1.3)} M${tuft.x + 1.4} ${tuft.y} l1 -${tuft.h}`}
          stroke="oklch(62% 0.08 130)"
          strokeWidth="0.6"
          strokeLinecap="round"
          opacity="0.5"
        />
      ))}
      {FLOWERS.map((flower) => (
        <g
          key={`${flower.x}-${flower.y}`}
          transform={`translate(${flower.x} ${flower.y}) scale(${flower.r})`}
        >
          {flower.yellow ? (
            <circle r="1.1" fill="oklch(88% 0.13 95)" />
          ) : (
            <>
              <circle r="1.25" fill="white" />
              <circle r="0.5" fill="oklch(84% 0.14 90)" />
            </>
          )}
        </g>
      ))}
      {/* The march: people walking together, two white banners and PoliNetwork's small blue one. */}
      {WALKERS.map((walker) => (
        <g key={walker.id} transform={`translate(${walker.x} ${walker.y}) scale(${walker.scale})`}>
          <Walker coat={walker.coat} hair={walker.hair} stride={walker.stride} />
        </g>
      ))}
      <Banner x0={140} x1={176} base={roadY(158)} h={8} fill={AM.sheet} delay={0} />
      <Banner x0={248} x1={266} base={roadY(257)} h={7.4} fill={PN.blue} delay={-1.4}>
        <path d={`M249.6 ${roadY(257) - 20.6} H264.4`} stroke="white" strokeOpacity="0.5" strokeWidth="0.4" />
        <PnLogo x={257} y={roadY(257) - 18.3} size={5.6} rim={null} dotted={false} />
      </Banner>
      <Banner x0={318} x1={356} base={roadY(337)} h={8} fill={AM.sheet} delay={-2.6} />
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
            // The spring sun high on the left, its light pale gold.
            "radial-gradient(34rem 24rem at 10% 4%, oklch(99% 0.035 95 / 0.95), transparent 65%)",
            "linear-gradient(122deg, transparent 20%, oklch(100% 0 0 / 0.5) 30%, transparent 40%)",
            "radial-gradient(44rem 30rem at 55% 30%, oklch(100% 0 0 / 0.8), transparent 70%)",
            `linear-gradient(to bottom, ${AM.skyHigh} 0%, ${AM.sky} 26%, ${AM.paper} 62%, ${AM.mist} 100%)`,
          ].join(", "),
        }}
      >
        <div className="absolute inset-x-0 bottom-0 h-[max(17svh,7rem)]">
          <Landscape />
        </div>
      </div>
    </div>
  )
}

// ---- the look ------------------------------------------------------------------------------

export const antiMafiaLook: Look = {
  id: "anti-mafia",
  Scene,
  strip: false,
  night: false,
  cards: false,
  motif: SPRIG,
  quiet: true,
  colors: {
    light: "oklch(80% 0.04 128)",
    main: AM.olive,
    deep: AM.oliveDeep,
    // Silver, like the underside of olive leaves.
    accent: "oklch(88% 0.012 235)",
    accentDeep: "oklch(64% 0.02 240)",
    accentInk: AM.ink,
    ink: AM.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: AM.oliveDeep, text: "#ffffff" },
      { fill: "oklch(93% 0.02 85)", text: AM.ink },
      { fill: "oklch(48% 0.03 245)", text: "#ffffff" },
      { fill: "oklch(98% 0.004 95)", text: AM.ink },
    ],
    mine: { fill: "oklch(84% 0.07 118)", text: AM.ink },
    rim: AM.paper,
    seam: AM.paper,
    // One colour, and `quiet` keeps them from blinking.
    bulbs: ["oklch(94% 0.01 235)"],
  },
  // `quiet` keeps confetti away; these only colour what is still drawn with them.
  confetti: [AM.olive, AM.silver, AM.sheet, AM.stucco, AM.oliveDeep],
  bars: { mine: AM.olive, other: "oklch(80% 0.02 235 / 0.6)", moving: false },
  words: {
    kind: "free",
    inks: [AM.ink, AM.oliveDeep, "oklch(42% 0.04 245)", "oklch(46% 0.05 125)", "oklch(40% 0.03 60)"],
    highlight: "oklch(84% 0.07 118 / 0.45)",
  },
  podium: [
    { fill: "linear-gradient(180deg, oklch(88% 0.06 118), oklch(74% 0.07 122))", text: AM.ink },
    { fill: "linear-gradient(180deg, oklch(97% 0.006 235), oklch(86% 0.014 235))", text: AM.ink },
    { fill: `linear-gradient(180deg, ${AM.stuccoLight}, ${AM.stucco})`, text: AM.ink },
  ],
  Hero,
  Topper: null,
  Particles: null,
}
