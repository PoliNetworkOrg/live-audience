import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnLogoSvg, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./carnival.css"

/**
 * Carnevale, the Venetian way: a little theatre with red velvet curtains and a harlequin pelmet,
 * an ivory backdrop with the lozenges faded into it, coriandoli and stelle filanti raining down, and
 * on the waiting screen a colombina mask painted in harlequin, trimmed in gold, with a plume.
 * Harlequin red, gold as the precious accent, and green, yellow and blue in support.
 * The blue is PoliNetwork's: its lozenges on the mask carry the network, the plume is pinned with
 * the logo, some coriandoli are the logo, streamers come in PoliNetwork blue and white, and the
 * stage's apron bears PoliNetwork's crest.
 */

const C = {
  // Harlequin red, light to deep, down to the curtains' velvet…
  coral: "oklch(70% 0.16 28)",
  red: "oklch(56% 0.2 27)",
  crimson: "oklch(46% 0.18 25)",
  velvet: "oklch(36% 0.14 22)",
  wine: "oklch(26% 0.09 18)",
  // …the other lozenges: emerald, sunflower and royal blue…
  mint: "oklch(83% 0.08 168)",
  green: "oklch(57% 0.12 165)",
  pine: "oklch(44% 0.095 168)",
  lemon: "oklch(93% 0.1 96)",
  yellow: "oklch(86% 0.16 90)",
  ochre: "oklch(72% 0.15 72)",
  sky: "oklch(79% 0.08 250)",
  // The harlequin's blue is PoliNetwork's.
  blue: PN.blue,
  navy: "oklch(36% 0.12 262)",
  // …gold for every trim…
  goldLight: "oklch(95% 0.055 92)",
  gold: "oklch(82% 0.13 84)",
  bronze: "oklch(61% 0.12 68)",
  // …and the stage: an ivory backdrop, warm boards, the near black of the lattice.
  ivory: "oklch(97.5% 0.016 85)",
  cream: "oklch(93% 0.035 80)",
  plank: "oklch(70% 0.085 62)",
  wood: "oklch(58% 0.09 55)",
  woodDeep: "oklch(42% 0.07 45)",
  ink: "oklch(24% 0.03 25)",
  white: "oklch(100% 0 0)",
}

/** A harlequin lozenge in the 0 0 20 20 box, cut in four facets like a gem. */
const LOZENGE =
  "M9.65 0.92 V9.65 H2.29 Z M10.35 0.92 V9.65 H17.71 Z M9.65 19.08 V10.35 H2.29 Z M10.35 19.08 V10.35 H17.71 Z"

const r1 = (value: number) => Math.round(value * 10) / 10

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

type Point = readonly [number, number]

/** A smooth curve through the points (Catmull-Rom), starting with M, or with L to go on a path. */
function spline(points: readonly Point[], move = true) {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))] as Point
  const first = at(0)
  let d = `${move ? "M" : "L"}${r1(first[0])} ${r1(first[1])}`
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`
  }
  return d
}

/** A lozenge centred on (x, y), w wide and h tall. */
function lozenge(x: number, y: number, w: number, h: number) {
  return `M${r1(x)} ${r1(y - h / 2)} L${r1(x + w / 2)} ${r1(y)} L${r1(x)} ${r1(y + h / 2)} L${r1(x - w / 2)} ${r1(y)} Z`
}

const odd = (n: number) => ((n % 2) + 2) % 2

/**
 * The lozenges of a harlequin lattice centred on (ox, oy) that cover a box, each with one of four
 * tones: two lozenges that share a side never share a tone.
 */
function harlequin(box: [number, number, number, number], w: number, h: number, ox: number, oy: number) {
  const [x0, y0, x1, y1] = box
  const reach = Math.ceil(Math.max((x1 - x0) / w, (y1 - y0) / h)) * 2 + 4
  const cells: { d: string; tone: number }[] = []
  for (let a = -reach; a <= reach; a++) {
    for (let b = -reach; b <= reach; b++) {
      const x = ox + ((a - b) * w) / 2
      const y = oy + ((a + b) * h) / 2
      if (x < x0 - w / 2 || x > x1 + w / 2 || y < y0 - h / 2 || y > y1 + h / 2) continue
      cells.push({ d: lozenge(x, y, w, h), tone: odd(a) + 2 * odd(b) })
    }
  }
  return cells
}

/** A harlequin tile for CSS backgrounds, 2w × 2h (it repeats), with its lattice drawn over. */
function harlequinTile(
  inks: readonly string[],
  line: string,
  w: number,
  h: number,
  lineWidth: number,
  stretch = false,
) {
  const cells = harlequin([0, 0, 2 * w, 2 * h], w, h, 0, 0)
  const body = cells.map((cell) => `<path d='${cell.d}' fill='${inks[cell.tone]}'/>`).join("")
  const lattice = `<path d='${cells.map((cell) => cell.d).join(" ")}' fill='none' stroke='${line}' stroke-width='${lineWidth}'/>`
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${2 * w} ${2 * h}'${stretch ? " preserveAspectRatio='none'" : ""}>${body}${lattice}</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

const HARLEQUIN = [C.red, C.yellow, C.green, C.blue] as const

// ---- stelle filanti ------------------------------------------------------------------------------

/**
 * A paper streamer curling from one point to another, like a spring seen a little from above: the
 * stretches turned away (`back`) are drawn darker and first, those facing us (`front`) over them.
 */
function curl(from: Point, to: Point, radius: number, turns: number, phase = 0) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const length = Math.hypot(dx, dy)
  const [ux, uy] = [dx / length, dy / length]
  const steps = Math.round(turns * 28)
  const back: Point[][] = []
  const front: Point[][] = []
  let run: Point[] = []
  let facing: boolean | null = null
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = phase + t * turns * Math.PI * 2
    // A little narrower where it starts, as if just unrolled.
    const r = radius * (0.75 + 0.25 * Math.min(1, t * 3))
    const side = r * Math.sin(angle)
    const along = r * 0.9 * Math.cos(angle)
    const point: Point = [
      from[0] + dx * t - uy * side + ux * along,
      from[1] + dy * t + ux * side + uy * along,
    ]
    const nowFacing = Math.cos(angle) > 0
    if (facing !== null && nowFacing !== facing) {
      run.push(point)
      ;(facing ? front : back).push(run)
      run = []
    }
    run.push(point)
    facing = nowFacing
  }
  if (run.length > 1) (facing ? front : back).push(run)
  const toPath = (runs: Point[][]) => runs.map((points) => spline(points)).join(" ")
  return { back: toPath(back), front: toPath(front) }
}

/** Each streamer colour: the face we see, the back of the paper, a glint. */
const PAPER = {
  red: [C.red, C.crimson, C.coral],
  gold: [C.gold, C.bronze, C.goldLight],
  green: [C.green, C.pine, C.mint],
  blue: [C.blue, C.navy, C.sky],
  yellow: [C.yellow, C.ochre, C.lemon],
  white: [C.white, mix(C.sky, C.cream, 50), C.white],
} as const
type Paper = keyof typeof PAPER

function Streamer({ path, paper, width }: { path: ReturnType<typeof curl>; paper: Paper; width: number }) {
  const [face, back, glint] = PAPER[paper]
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={path.back} stroke={back} strokeWidth={width} />
      <path d={path.front} stroke={face} strokeWidth={width} />
      <path
        d={path.front}
        stroke={glint}
        strokeWidth={width * 0.28}
        opacity="0.75"
        transform="translate(-0.4 -0.5)"
      />
    </g>
  )
}

// ---- the colombina mask --------------------------------------------------------------------------

/** viewBox x is 0–260: the mask is symmetric about x = 130. */
function mirror(d: string) {
  return d.replace(
    /(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
    (_, x: string, y: string) => `${r1(260 - Number(x))} ${y}`,
  )
}

/** Swept up into points at the temples over an arch above each brow, dipping round a nose bridge. */
const MASK =
  "M130 72 C118 60 100 58 84 60 C66 62 50 54 34 44 C40 66 42 96 62 116 C76 130 100 132 114 124 C122 119 126 110 130 106 C134 110 138 119 146 124 C160 132 184 130 198 116 C218 96 220 66 226 44 C210 54 194 62 176 60 C160 58 142 60 130 72 Z"
const EYE_LEFT = "M70 92 C80 80 104 82 113 99 C100 106 80 104 70 92 Z"
const EYES = `${EYE_LEFT} ${mirror(EYE_LEFT)}`
/** Gold filigree: an arch over each eye ending in a curl, a volute at each point, a curl on each cheek. */
const FILIGREE_LEFT =
  "M118 90 C108 73 84 70 68 82 C64 85 60 83 61 79 C62 76 66 76 67 79 M34 44 C27 42 22 36 26 31 C29 28 34 30 32 34 M80 113 C90 118 100 117 107 111"
const FILIGREE = `${FILIGREE_LEFT} ${mirror(FILIGREE_LEFT)}`

/** A point and the outward normal along a cubic Bézier, at t. */
function cubicAt(p: readonly [Point, Point, Point, Point], t: number): [Point, Point] {
  const [a, b, c, d] = p
  const u = 1 - t
  const at = (i: 0 | 1) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]
  const slope = (i: 0 | 1) =>
    3 * u * u * (b[i] - a[i]) + 6 * u * t * (c[i] - b[i]) + 3 * t * t * (d[i] - c[i])
  const [dx, dy] = [slope(0), slope(1)]
  const length = Math.hypot(dx, dy) || 1
  return [
    [at(0), at(1)],
    [-dy / length, dx / length],
  ]
}

/** Gold lace along the top edge: little scallops, each with a pearl, from the bridge to each point. */
const LACE = (() => {
  const brow: [Point, Point, Point, Point][] = [
    [
      [130, 72],
      [118, 60],
      [100, 58],
      [84, 60],
    ],
    [
      [84, 60],
      [66, 62],
      [50, 54],
      [34, 44],
    ],
  ]
  const beads: { x: number; y: number; r: number }[] = []
  for (const [i, segment] of brow.entries()) {
    const count = 9
    for (let k = i === 0 ? 1 : 0; k < count; k++) {
      const [[x, y], [nx, ny]] = cubicAt(segment, k / count)
      const r = 3.1 - (i * count + k) * 0.06
      beads.push({ x: r1(x + nx * 1.2), y: r1(y + ny * 1.2), r: r1(r) })
      beads.push({ x: r1(260 - x - nx * 1.2), y: r1(y + ny * 1.2), r: r1(r) })
    }
  }
  return beads
})()

/** The mask's lozenges, centred on the nose bridge. */
const MASK_CELLS = harlequin([30, 44, 230, 136], 24, 30, 130, 89)
/** The middle of each blue lozenge: its path starts at its top corner, half its height above. */
const MASK_NETS = MASK_CELLS.filter((cell) => cell.tone === 3).map((cell) => {
  const [x = 0, y = 0] = cell.d.slice(1).split(" L")[0]?.split(" ").map(Number) ?? []
  return [x, y + 15] as const
})

/** A feather on its quill, its base at (0, 0), pointing up and bending `bend` to the right at the tip. */
function Feather({
  length: L,
  width: w,
  bend,
  vane,
  barbs,
  quill,
  eye,
  fluffy = false,
}: {
  length: number
  width: number
  bend: number
  vane: string
  barbs: string
  quill: string
  eye?: string[]
  /** Barbs reaching past the vane: an ostrich plume's soft edge. */
  fluffy?: boolean
}) {
  const outline = `M0 0 C${r1(-w * 0.7)} ${r1(-L * 0.18)} ${r1(-w * 1.05 + bend * 0.3)} ${r1(-L * 0.55)} ${r1(bend - w * 0.3)} ${r1(-L * 0.9)} Q${r1(bend)} ${r1(-L * 1.03)} ${r1(bend + w * 0.25)} ${r1(-L * 0.93)} C${r1(w * 1.05 + bend * 0.6)} ${r1(-L * 0.6)} ${r1(w * 0.8)} ${r1(-L * 0.2)} 0 0 Z`
  const spine = (t: number): Point => [
    2 * (1 - t) * t * bend * 0.35 + t * t * bend,
    2 * (1 - t) * t * -L * 0.5 + t * t * -L * 0.97,
  ]
  const count = fluffy ? 18 : 11
  const strokes = Array.from({ length: count }, (_, i) => {
    const t = 0.1 + (i * 0.84) / count
    const [x, y] = spine(t)
    const half = w * Math.sin(Math.PI * (0.18 + 0.78 * t)) * (fluffy ? 1.22 : 0.85)
    return `M${r1(x)} ${r1(y)} Q${r1(x - half * 0.45)} ${r1(y - half * 0.05)} ${r1(x - half)} ${r1(y - half * 0.6)} M${r1(x)} ${r1(y)} Q${r1(x + half * 0.45)} ${r1(y - half * 0.05)} ${r1(x + half)} ${r1(y - half * 0.6)}`
  }).join(" ")
  const [ex, ey] = spine(0.8)
  return (
    <g>
      <path d={outline} fill={vane} />
      <path
        d={strokes}
        stroke={barbs}
        strokeWidth={fluffy ? 1.1 : 0.7}
        fill="none"
        opacity={fluffy ? 0.9 : 0.55}
        strokeLinecap="round"
      />
      {eye && (
        // A peacock's eye near the tip: gold, emerald, blue, a dark heart.
        <g transform={`translate(${r1(ex)} ${r1(ey)}) rotate(${r1((Math.atan2(bend, L) * 180) / Math.PI)})`}>
          {eye.map((ink, i) => (
            <ellipse
              key={ink}
              cx="0"
              cy={r1(i * 0.6)}
              rx={r1(w * (0.62 - i * 0.13))}
              ry={r1(w * (0.82 - i * 0.16))}
              fill={ink}
            />
          ))}
          <ellipse cx="-1" cy="-1.6" rx="1.1" ry="0.7" fill="white" opacity="0.6" />
        </g>
      )}
      <path
        d={`M0 6 Q${r1(bend * 0.35)} ${r1(-L * 0.5)} ${r1(bend)} ${r1(-L * 0.97)}`}
        stroke={quill}
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

/** A satin bow round (0, 0): two loops, two tails flowing down. */
function Bow({ satin, shade }: { satin: string; shade: string }) {
  return (
    <g>
      <path d="M-1 1 C-6 10 -12 16 -20 22 L-14 23 L-13 29 C-6 20 -1 10 2 2 Z" fill={`url(#${satin})`} />
      <path d="M1 1 C5 10 8 19 9 30 L13 26 L17 28 C13 18 7 8 3 0 Z" fill={`url(#${satin})`} />
      <path d="M1 1 C5 10 8 19 9 30 L13 26 L17 28 C13 18 7 8 3 0 Z" fill={shade} opacity="0.3" />
      <path d="M0 0 C-5 -10 -19 -14 -21 -5 C-22 2 -12 4 0 0 Z" fill={`url(#${satin})`} />
      <path d="M0 0 C5 -10 19 -14 21 -5 C22 2 12 4 0 0 Z" fill={`url(#${satin})`} />
      <path d="M-2 -0.6 C-8 -6 -14 -7 -16.6 -4.4 C-12 -2.4 -7 -0.6 -2 -0.6 Z" fill={shade} opacity="0.5" />
      <path d="M2 -0.6 C8 -6 14 -7 16.6 -4.4 C12 -2.4 7 -0.6 2 -0.6 Z" fill={shade} opacity="0.5" />
      <path
        d="M-4 -3.6 C-9 -9.6 -15 -10.6 -18.6 -6.8 M4 -3.6 C9 -9.6 15 -10.6 18.6 -6.8"
        stroke="white"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
      <ellipse cx="0" cy="0" rx="4.4" ry="4" fill={`url(#${satin})`} stroke={shade} strokeWidth="0.6" />
      <ellipse cx="-1.2" cy="-1.3" rx="1.7" ry="1" fill="white" opacity="0.55" />
    </g>
  )
}

const HERO_CURLS = {
  gold: curl([44, 60], [10, 160], 7, 4.4, 0.6),
  blue: curl([204, 122], [244, 198], 6.5, 3.4, 2.2),
}

/** Coriandoli lying around the mask: centre, radius, tilt, how flat they are seen. */
const HERO_DOTS = [
  { x: 30, y: 128, r: 3.4, tilt: 20, flat: 0.55, ink: C.yellow },
  { x: 16, y: 150, r: 2.6, tilt: -30, flat: 1, ink: C.blue },
  { x: 236, y: 112, r: 3, tilt: 40, flat: 0.6, ink: C.red },
  { x: 160, y: 178, r: 3.2, tilt: 10, flat: 0.45, ink: C.green },
  { x: 136, y: 196, r: 2.6, tilt: -20, flat: 0.8, ink: C.gold },
  { x: 72, y: 188, r: 3, tilt: 60, flat: 0.5, ink: C.blue },
  { x: 196, y: 196, r: 3, tilt: -50, flat: 0.7, ink: C.yellow },
  { x: 248, y: 74, r: 2.4, tilt: 0, flat: 1, ink: C.green },
  { x: 182, y: 12, r: 2.6, tilt: 30, flat: 0.6, ink: C.coral },
  { x: 48, y: 22, r: 2.8, tilt: -10, flat: 0.75, ink: C.red },
]

/** Coriandoli fluttering down past the mask. */
const HERO_FALLING = [
  { x: 64, ink: C.red, r: 3, duration: 5.2, delay: -0.4, drift: 10 },
  { x: 118, ink: C.gold, r: 2.6, duration: 6, delay: -3.2, drift: -12 },
  { x: 170, ink: C.blue, r: 3, duration: 5.6, delay: -1.8, drift: 8 },
  { x: 226, ink: C.green, r: 2.6, duration: 6.4, delay: -4.6, drift: -10 },
  { x: 96, ink: C.yellow, r: 2.8, duration: 5.8, delay: -5.4, drift: 12 },
]

const HERO_SPARKLES = [
  { x: 238, y: 140, size: 10, delay: 300 },
  { x: 20, y: 66, size: 8, delay: 1500 },
  { x: 150, y: 30, size: 9, delay: 2400 },
]

function Hero() {
  const id = useSvgId("hero")
  const g = (name: string) => `${id}-${name}`
  const url = (name: string) => `url(#${g(name)})`
  const tones = ["red", "yellow", "green", "blue"] as const
  const toneInks: Record<(typeof tones)[number], [string, string]> = {
    red: [C.coral, C.crimson],
    yellow: [C.lemon, C.ochre],
    green: [C.mint, C.pine],
    blue: [C.sky, C.navy],
  }
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 -12 260 220" className="block w-full" overflow="visible">
        <defs>
          {tones.map((tone) => (
            <linearGradient key={tone} id={g(tone)} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={toneInks[tone][0]} />
              <stop offset="0.5" stopColor={HARLEQUIN[tones.indexOf(tone)]} />
              <stop offset="1" stopColor={toneInks[tone][1]} />
            </linearGradient>
          ))}
          <radialGradient id={g("floor")}>
            <stop offset="0" stopColor={C.wine} stopOpacity="0.24" />
            <stop offset="1" stopColor={C.wine} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={g("round")} cx="0.42" cy="0.3" r="0.72">
            <stop offset="0" stopColor="white" stopOpacity="0.38" />
            <stop offset="0.45" stopColor="white" stopOpacity="0" />
            <stop offset="0.8" stopColor={C.wine} stopOpacity="0.12" />
            <stop offset="1" stopColor={C.wine} stopOpacity="0.45" />
          </radialGradient>
          <linearGradient id={g("trim")} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor={C.goldLight} />
            <stop offset="0.45" stopColor={C.gold} />
            <stop offset="1" stopColor={C.bronze} />
          </linearGradient>
          <linearGradient id={g("rod")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={C.bronze} />
            <stop offset="0.35" stopColor={C.goldLight} />
            <stop offset="0.6" stopColor={C.gold} />
            <stop offset="1" stopColor={C.bronze} />
          </linearGradient>
          <radialGradient id={g("ball")} cx="0.35" cy="0.3" r="0.75">
            <stop offset="0" stopColor="white" />
            <stop offset="0.3" stopColor={C.goldLight} />
            <stop offset="0.7" stopColor={C.gold} />
            <stop offset="1" stopColor={C.bronze} />
          </radialGradient>
          <radialGradient id={g("ruby")} cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor={mix(C.coral, "white", 60)} />
            <stop offset="0.45" stopColor={C.red} />
            <stop offset="1" stopColor={C.wine} />
          </radialGradient>
          <linearGradient id={g("socket")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.ink} />
            <stop offset="1" stopColor={C.velvet} />
          </linearGradient>
          <linearGradient id={g("satin")} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.coral} />
            <stop offset="0.5" stopColor={C.red} />
            <stop offset="1" stopColor={C.crimson} />
          </linearGradient>
          <linearGradient id={g("plume")} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={C.ochre} />
            <stop offset="0.45" stopColor={C.gold} />
            <stop offset="1" stopColor={C.goldLight} />
          </linearGradient>
          <linearGradient id={g("pheasant")} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={C.velvet} />
            <stop offset="0.5" stopColor={C.crimson} />
            <stop offset="1" stopColor={C.coral} />
          </linearGradient>
          <linearGradient id={g("peacock")} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={C.pine} />
            <stop offset="0.6" stopColor={C.green} />
            <stop offset="1" stopColor={C.mint} />
          </linearGradient>
          <clipPath id={g("mask")}>
            <path d={MASK} />
          </clipPath>
          <clipPath id={g("rodclip")}>
            <rect x="-2.8" y="0" width="5.6" height="96" rx="2.8" />
          </clipPath>
        </defs>

        <ellipse cx="130" cy="202" rx="104" ry="7" fill={url("floor")} />

        {/* A streamer behind the left point, and the mask held up on its stick. */}
        <Streamer path={HERO_CURLS.gold} paper="gold" width={2.6} />
        <g className="carnival-sway">
          {/* The plume, behind the right temple: pheasant, ostrich, peacock. */}
          <g className="carnival-plume">
            <g transform="translate(206 64) rotate(-14)">
              <Feather
                length={74}
                width={7.5}
                bend={-10}
                vane={url("pheasant")}
                barbs={C.coral}
                quill={C.wine}
              />
            </g>
            <g transform="translate(206 64) rotate(50)">
              <Feather
                length={64}
                width={12}
                bend={12}
                vane={url("peacock")}
                barbs={C.mint}
                quill={C.pine}
                eye={[C.gold, C.green, C.blue, C.navy]}
              />
            </g>
            <g transform="translate(206 64) rotate(17)">
              <Feather
                length={86}
                width={15}
                bend={16}
                vane={url("plume")}
                barbs={C.goldLight}
                quill={C.bronze}
                fluffy
              />
            </g>
          </g>
          {/* The stick, gold wound with a red ribbon, ending in a gold ball. */}
          <g transform="translate(64 106) rotate(17)">
            <rect x="-2.8" y="0" width="5.6" height="96" rx="2.8" fill={url("rod")} />
            <g clipPath={`url(#${g("rodclip")})`} fill={C.red}>
              {Array.from({ length: 9 }, (_, i) => 22 + i * 9).map((y) => (
                <path key={y} d={`M-4 ${y} L4 ${y - 5} L4 ${y - 2} L-4 ${y + 3} Z`} />
              ))}
            </g>
            <rect x="-2.8" y="0" width="5.6" height="96" rx="2.8" fill={url("rod")} opacity="0.35" />
            <circle cx="0" cy="100" r="5.4" fill={url("ball")} stroke={C.bronze} strokeWidth="0.6" />
          </g>

          {/* The mask: its edge in shade, the painted lozenges, their gold lattice, the light on it. */}
          {LACE.map((bead) => (
            <circle
              key={`${bead.x}-${bead.y}`}
              cx={bead.x}
              cy={bead.y}
              r={bead.r}
              fill={url("trim")}
              stroke={C.bronze}
              strokeWidth="0.6"
            />
          ))}
          {LACE.map((bead) => (
            <circle
              key={`p${bead.x}-${bead.y}`}
              cx={bead.x}
              cy={bead.y - bead.r * 0.35}
              r="0.9"
              fill="white"
              opacity="0.8"
            />
          ))}
          <path d={MASK} fill={C.wine} transform="translate(1.4 3.4)" />
          <g clipPath={`url(#${g("mask")})`}>
            {MASK_CELLS.map((cell) => (
              <path key={cell.d} d={cell.d} fill={url(tones[cell.tone] as string)} />
            ))}
            <path
              d={MASK_CELLS.map((cell) => cell.d).join(" ")}
              fill="none"
              stroke={C.ink}
              strokeWidth="1.8"
              opacity="0.35"
            />
            <path
              d={MASK_CELLS.map((cell) => cell.d).join(" ")}
              fill="none"
              stroke={C.gold}
              strokeWidth="0.9"
            />
            {/* A gold stud where the lozenges meet. */}
            {MASK_CELLS.map((cell) => {
              const [x, y] = cell.d.slice(1).split(" L")[0]?.split(" ").map(Number) ?? [0, 0]
              return (
                <circle
                  key={`s${cell.d}`}
                  cx={x}
                  cy={y}
                  r="1.3"
                  fill={C.goldLight}
                  stroke={C.bronze}
                  strokeWidth="0.5"
                />
              )
            })}
            {/* PoliNetwork's network painted in white on every blue lozenge. */}
            {MASK_NETS.map(([x, y]) => (
              <g key={`n${x}-${y}`} transform={`translate(${x} ${y}) scale(0.78)`} opacity="0.92">
                <PnNetwork dotted={false} nodeScale={1.15} />
              </g>
            ))}
            <rect x="30" y="40" width="200" height="100" fill={url("round")} />
            <path
              d="M44 60 C60 68 90 64 116 74"
              stroke="white"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.4"
            />
          </g>
          <path
            d={MASK}
            transform="translate(130 92) scale(0.92) translate(-130 -92)"
            fill="none"
            stroke={C.goldLight}
            strokeWidth="1.6"
            strokeDasharray="0.1 4.2"
            strokeLinecap="round"
          />
          <path
            d={FILIGREE}
            fill="none"
            stroke={C.wine}
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.3"
          />
          <path d={FILIGREE} fill="none" stroke={url("trim")} strokeWidth="1.5" strokeLinecap="round" />
          {/* The eyes: the shade inside, a gold rim. */}
          <path d={EYES} fill={url("socket")} />
          <path d={EYES} fill="none" stroke={C.bronze} strokeWidth="3.2" strokeLinejoin="round" />
          <path d={EYES} fill="none" stroke={url("trim")} strokeWidth="2" strokeLinejoin="round" />
          {/* The rim round the whole mask, bevelled. */}
          <path d={MASK} fill="none" stroke={C.bronze} strokeWidth="4.6" strokeLinejoin="round" />
          <path d={MASK} fill="none" stroke={url("trim")} strokeWidth="3.2" strokeLinejoin="round" />
          <path
            d="M34 44 C50 54 66 62 84 60 C100 58 118 60 130 72"
            fill="none"
            stroke="white"
            strokeWidth="1"
            opacity="0.7"
            strokeLinecap="round"
            transform="translate(0.6 0.9)"
          />
          {/* A ruby lozenge set in gold over the nose bridge. */}
          <path d={lozenge(130, 82, 14, 19)} fill={url("trim")} stroke={C.bronze} strokeWidth="0.8" />
          <path d={lozenge(130, 82, 8.6, 12.4)} fill={url("ruby")} />
          <path
            d="M127.6 79.6 L130 76.4"
            stroke="white"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* The brooch holding the plume. */}
          <g transform="translate(206 64)">
            {Array.from({ length: 10 }, (_, i) => (i * Math.PI) / 5).map((angle) => (
              <circle
                key={angle}
                cx={r1(Math.cos(angle) * 7.6)}
                cy={r1(Math.sin(angle) * 7.6)}
                r="1.7"
                fill={url("ball")}
                stroke={C.bronze}
                strokeWidth="0.4"
              />
            ))}
            {/* PoliNetwork's logo set in gold, pinning the plume. */}
            <circle r="6.6" fill={url("trim")} stroke={C.bronze} strokeWidth="0.7" />
            <PnLogo size={10.6} rim={C.bronze} />
            <ellipse
              cx="-2"
              cy="-2.6"
              rx="1.6"
              ry="0.8"
              fill="white"
              opacity="0.6"
              transform="rotate(-35 -2 -2.6)"
            />
          </g>
          {/* A satin bow where the stick meets the mask. */}
          <g transform="translate(58 122) rotate(-8) scale(0.78)">
            <Bow satin={g("satin")} shade={C.velvet} />
          </g>
        </g>

        <Streamer path={HERO_CURLS.blue} paper="blue" width={2.6} />
        {HERO_DOTS.map((dot) => (
          <ellipse
            key={`${dot.x}-${dot.y}`}
            cx={dot.x}
            cy={dot.y}
            rx={dot.r}
            ry={r1(dot.r * dot.flat)}
            fill={dot.ink}
            transform={`rotate(${dot.tilt} ${dot.x} ${dot.y})`}
          />
        ))}
        {HERO_FALLING.map((dot) => (
          <g
            key={dot.x}
            className="carnival-flutter"
            style={
              {
                animationDuration: `${dot.duration}s`,
                animationDelay: `${dot.delay}s`,
                "--drift": `${dot.drift}px`,
              } as CSSProperties
            }
          >
            <circle cx={dot.x} cy="-6" r={dot.r} fill={dot.ink} />
          </g>
        ))}
        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={C.gold}
              className="carnival-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- the theatre ---------------------------------------------------------------------------------

/** The pelmet across the top, one 132-wide bay of it: board, harlequin band, swag, fringe, tassels. */
function Valance() {
  const id = useSvgId("valance")
  const g = (name: string) => `${id}-${name}`
  const band = harlequin([0, 22, 132, 36], 22, 14, 11, 29)
  const tassel = (x: number) => (
    <g transform={`translate(${x} 36)`}>
      <path d="M0 0 V12" stroke={C.bronze} strokeWidth="1.4" />
      <circle cy="13.5" r="3.4" fill={`url(#${g("ball")})`} />
      <path d="M-2.6 16 L-5.4 30 C-2 32 2 32 5.4 30 L2.6 16 Z" fill={`url(#${g("gold")})`} />
      <path
        d="M-3.4 20 L-4.2 30 M-1.2 19 L-1.4 31 M1.2 19 L1.4 31 M3.4 20 L4.2 30"
        stroke={C.bronze}
        strokeWidth="0.6"
      />
      <path d="M-3.6 18.6 H3.6" stroke={C.goldLight} strokeWidth="1.2" />
    </g>
  )
  return (
    <svg
      aria-hidden
      className="absolute inset-x-0 top-0 h-[80px] w-full drop-shadow-[0_4px_5px_rgb(40_10_10/0.3)]"
      overflow="visible"
    >
      <defs>
        <linearGradient id={g("board")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.wine} />
          <stop offset="0.6" stopColor={C.velvet} />
          <stop offset="1" stopColor={C.crimson} />
        </linearGradient>
        <radialGradient id={g("swag")} cx="0.45" cy="0.1" r="0.95">
          <stop offset="0" stopColor={C.red} />
          <stop offset="0.55" stopColor={C.crimson} />
          <stop offset="1" stopColor={C.velvet} />
        </radialGradient>
        <linearGradient id={g("gold")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.bronze} />
          <stop offset="0.4" stopColor={C.goldLight} />
          <stop offset="0.7" stopColor={C.gold} />
          <stop offset="1" stopColor={C.bronze} />
        </linearGradient>
        <radialGradient id={g("ball")} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="white" />
          <stop offset="0.35" stopColor={C.gold} />
          <stop offset="1" stopColor={C.bronze} />
        </radialGradient>
        <pattern id={g("bay")} width="132" height="80" patternUnits="userSpaceOnUse" x="50%">
          <rect width="132" height="22" fill={`url(#${g("board")})`} />
          {/* Velvet folds on the board. */}
          <path d="M22 0 V22 M66 0 V22 M110 0 V22" stroke={C.wine} strokeWidth="6" opacity="0.25" />
          <path d="M30 0 V22 M74 0 V22 M118 0 V22" stroke="white" strokeWidth="3" opacity="0.06" />
          {band.map((cell) => (
            <path
              key={cell.d}
              d={cell.d}
              fill={[C.red, C.yellow, C.green, C.blue][cell.tone]}
              stroke={C.ink}
              strokeWidth="0.6"
            />
          ))}
          <rect y="21" width="132" height="2.2" fill={`url(#${g("gold")})`} />
          <rect y="35" width="132" height="2.2" fill={`url(#${g("gold")})`} />
          {/* The swag, its folds, the gold fringe along its hem. */}
          <path d="M0 37 C10 62 40 71 66 71 C92 71 122 62 132 37 Z" fill={`url(#${g("swag")})`} />
          <path
            d="M10 42 C26 58 46 63 66 63 C86 63 106 58 122 42 M22 40 C36 51 50 55 66 55 C82 55 96 51 110 40"
            stroke={C.wine}
            strokeWidth="2.4"
            fill="none"
            opacity="0.35"
          />
          <path
            d="M14 44 C30 59 48 60 66 60 C84 60 102 59 118 44"
            stroke="white"
            strokeWidth="1.6"
            fill="none"
            opacity="0.14"
          />
          <path
            d="M2 41 C12 64 40 73 66 73 C92 73 120 64 130 41"
            stroke={C.bronze}
            strokeWidth="6"
            strokeDasharray="1 1.4"
            fill="none"
          />
          <path
            d="M2 41 C12 64 40 73 66 73 C92 73 120 64 130 41"
            stroke={C.gold}
            strokeWidth="5"
            strokeDasharray="0.8 1.6"
            fill="none"
            transform="translate(0 -0.4)"
          />
          <path
            d="M1 38.5 C11 63 40 71.5 66 71.5 C92 71.5 121 63 131 38.5"
            stroke={C.goldLight}
            strokeWidth="1.4"
            fill="none"
          />
          {tassel(0)}
          {tassel(132)}
        </pattern>
      </defs>
      <rect width="100%" height="80" fill={`url(#${g("bay")})`} />
    </svg>
  )
}

/** The inner edge of the left curtain, top to floor in a 100 × 1000 box: gathered at the tie-back. */
const CURTAIN_EDGE: Point[] = [
  [100, 0],
  [95, 240],
  [77, 440],
  [46, 610],
  [64, 740],
  [85, 880],
  [96, 1000],
]
const CURTAIN = `M0 0 ${spline(CURTAIN_EDGE, false)} L0 1000 Z`
/** A band of the curtain between two fractions of its width: the folds follow the gather. */
function fold(from: number, to: number) {
  const left = CURTAIN_EDGE.map(([x, y]): Point => [x * from, y])
  const right = CURTAIN_EDGE.map(([x, y]): Point => [x * to, y]).reverse()
  return `${spline(left)} ${spline(right, false)} Z`
}
const FOLD_LIGHTS = [0.12, 0.33, 0.55, 0.76, 0.93].map((f) => fold(f - 0.04, f + 0.035)).join(" ")
const FOLD_SHADES = [0.22, 0.44, 0.66, 0.86].map((f) => fold(f - 0.05, f + 0.05)).join(" ")

function Curtain({ side }: { side: "left" | "right" }) {
  const id = useSvgId("curtain")
  const g = (name: string) => `${id}-${name}`
  return (
    <div
      className={`absolute top-0 bottom-0 w-[15%] min-w-[44px] max-w-[200px] ${side === "left" ? "left-0" : "right-0 -scale-x-100"}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 100 1000"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id={g("velvet")} x1="0" y1="0" x2="100" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={C.velvet} />
            <stop offset="0.45" stopColor={C.crimson} />
            <stop offset="0.8" stopColor={C.red} />
            <stop offset="1" stopColor={C.crimson} />
          </linearGradient>
          <linearGradient id={g("depth")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.wine} stopOpacity="0.6" />
            <stop offset="0.2" stopColor={C.wine} stopOpacity="0" />
            <stop offset="0.85" stopColor={C.wine} stopOpacity="0" />
            <stop offset="1" stopColor={C.wine} stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <path d={CURTAIN} fill={`url(#${g("velvet")})`} />
        <path d={FOLD_SHADES} fill={C.wine} opacity="0.4" />
        <path d={FOLD_LIGHTS} fill={C.coral} opacity="0.28" />
        <path d={CURTAIN} fill={`url(#${g("depth")})`} />
        <path
          d={spline(CURTAIN_EDGE)}
          fill="none"
          stroke={C.goldLight}
          strokeWidth="1.4"
          opacity="0.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* The tie-back: a gold rope round the gathered velvet, and its tassel. */}
      <svg aria-hidden viewBox="0 0 54 70" className="absolute top-[57%] left-0 w-[54%]" overflow="visible">
        <defs>
          <linearGradient id={g("rope")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.goldLight} />
            <stop offset="0.5" stopColor={C.gold} />
            <stop offset="1" stopColor={C.bronze} />
          </linearGradient>
          <linearGradient id={g("skirt")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={C.bronze} />
            <stop offset="0.4" stopColor={C.goldLight} />
            <stop offset="0.7" stopColor={C.gold} />
            <stop offset="1" stopColor={C.bronze} />
          </linearGradient>
        </defs>
        <path d="M-4 14 C14 20 32 20 47 12" stroke={C.wine} strokeWidth="9" fill="none" opacity="0.3" />
        <path d="M-4 12 C14 18 32 18 47 10" stroke={`url(#${g("rope")})`} strokeWidth="6.4" fill="none" />
        <path
          d="M-4 12 C14 18 32 18 47 10"
          stroke={C.bronze}
          strokeWidth="6.4"
          strokeDasharray="1.2 2.6"
          fill="none"
          opacity="0.5"
        />
        <path d="M47 12 C49 18 49 22 48 26" stroke={C.bronze} strokeWidth="1.6" fill="none" />
        <circle cx="48" cy="28" r="4.6" fill={`url(#${g("skirt")})`} stroke={C.bronze} strokeWidth="0.6" />
        <path d="M44.6 32 L40 58 C44 61 52 61 56 58 L51.4 32 Z" fill={`url(#${g("skirt")})`} />
        <path
          d="M43.4 38 L42 58 M46.6 36 L46 60 M49.4 36 L50 60 M52.6 38 L54 58"
          stroke={C.bronze}
          strokeWidth="0.7"
        />
        <path d="M43.6 35 H52.4" stroke={C.goldLight} strokeWidth="1.8" />
      </svg>
    </div>
  )
}

/**
 * PoliNetwork's crest on the front of the stage, where a theatre has its coat of arms: the logo in a
 * gold frame of beads, with a gold scroll curling out on each side. viewBox −40 −24 80 48.
 */
function StageCrest() {
  const id = useSvgId("crest")
  const scroll = "M-22 4 C-28 6 -34 4 -36 -1 C-37.6 -5 -34 -8.6 -30.6 -6.4 C-28 -4.6 -29.6 -1 -32 -2.2"
  return (
    <svg aria-hidden viewBox="-40 -24 80 48" className="block w-full" overflow="visible">
      <defs>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={C.goldLight} />
          <stop offset="0.45" stopColor={C.gold} />
          <stop offset="1" stopColor={C.bronze} />
        </linearGradient>
        <radialGradient id={`${id}-bead`} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="white" />
          <stop offset="0.35" stopColor={C.gold} />
          <stop offset="1" stopColor={C.bronze} />
        </radialGradient>
      </defs>
      <ellipse cy="21" rx="30" ry="3" fill={C.wine} opacity="0.35" />
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path
            d={scroll}
            transform="translate(0 0.8)"
            stroke={C.wine}
            strokeWidth="4.4"
            fill="none"
            strokeLinecap="round"
            opacity="0.35"
          />
          <path d={scroll} stroke={`url(#${id}-gold)`} strokeWidth="3.4" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2).map((a) => (
        <circle key={a} cx={r1(Math.cos(a) * 21)} cy={r1(Math.sin(a) * 21)} r="2" fill={`url(#${id}-bead)`} />
      ))}
      <circle r="19.4" fill={`url(#${id}-gold)`} stroke={C.bronze} strokeWidth="0.8" />
      <PnLogo size={32} rim={C.bronze} />
      <path
        d="M-10 -12.6 C-6 -15 -1 -15.6 3 -15"
        stroke="white"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
        opacity="0.4"
      />
    </svg>
  )
}

/** Planks converging on the middle of the stage, in a 1000 × 48 box. */
const PLANKS = Array.from({ length: 23 }, (_, i) => {
  const bottom = (i - 1) * 50
  return `M${r1(500 + (bottom - 500) * 0.72)} 0 L${bottom} 48`
}).join(" ")

/** A streamer hanging from the pelmet, swaying. */
const HANGING: {
  side: "left" | "right"
  at: string
  length: number
  paper: Paper
  delay: number
  wide: boolean
}[] = [
  { side: "left", at: "3%", length: 150, paper: "gold", delay: 0, wide: false },
  { side: "left", at: "9%", length: 110, paper: "green", delay: -2.2, wide: true },
  { side: "right", at: "3.5%", length: 130, paper: "blue", delay: -1.2, wide: false },
  { side: "right", at: "10%", length: 170, paper: "white", delay: -3.1, wide: true },
]

function HangingStreamer({ length, paper }: { length: number; paper: Paper }) {
  const path = curl([12, 0], [12, length], 6.5, length / 22, 1.2)
  return (
    <svg aria-hidden viewBox={`0 -4 24 ${length + 10}`} width="24" height={length + 10} overflow="visible">
      <Streamer path={path} paper={paper} width={2.6} />
    </svg>
  )
}

/** A short streamer, falling. */
const FALLING_CURLS = (["red", "gold", "blue", "white", "green", "yellow"] as const).map((paper, i) => ({
  paper,
  path: curl([8, 0], [8 + (scatter(i, 9) - 0.5) * 6, 44], 4.6, 2.6, i),
}))

function FallingStreamer({ index }: { index: number }) {
  const curlOf = FALLING_CURLS[index % FALLING_CURLS.length] as (typeof FALLING_CURLS)[number]
  return (
    <svg aria-hidden viewBox="0 -6 16 58" width="16" height="58" overflow="visible">
      <Streamer path={curlOf.path} paper={curlOf.paper} width={2} />
    </svg>
  )
}

const CONFETTI_INKS = [C.red, C.yellow, C.green, C.blue, C.gold, C.coral, C.sky, C.white]

/** Coriandoli across the stage: lane, size, colour, speed; spread along the way down. */
const CORIANDOLI = Array.from({ length: 22 }, (_, i) => {
  const duration = 11 + scatter(i, 2) * 9
  return {
    left: r1(2 + ((i * 0.618 * 96) % 96)),
    size: r1(6 + scatter(i, 3) * 5),
    ink: CONFETTI_INKS[i % CONFETTI_INKS.length] as string,
    duration: r1(duration),
    delay: r1(-scatter(i, 5) * duration),
    drift: Math.round((scatter(i, 6) - 0.5) * 70),
    spin: Math.round(120 + scatter(i, 7) * 300) * (i % 2 ? 1 : -1),
    opacity: r1(0.75 + scatter(i, 8) * 0.25),
    /** One in four is PoliNetwork's logo, a little bigger so it reads. */
    logo: i % 4 === 2,
  }
})

const SCENE_STREAMERS = [6, 30, 58, 80, 94, 44].map((left, i) => {
  const duration = 16 + scatter(i, 12) * 8
  return {
    left,
    duration: r1(duration),
    delay: r1(-((i * 0.37 + 0.1) % 1) * duration),
    drift: Math.round((scatter(i, 13) - 0.5) * 60),
  }
})

const SCENE_SPARKLES = [
  { left: "18%", top: "24%", size: 12, delay: 0 },
  { left: "82%", top: "30%", size: 10, delay: 1400 },
  { left: "10%", top: "70%", size: 9, delay: 2300 },
  { left: "88%", top: "78%", size: 12, delay: 800 },
]

/** The disc of a coriandolo: paper with a soft sheen. */
function disc(ink: string) {
  return `radial-gradient(circle at 35% 30%, ${mix(ink, "white", 55)}, ${ink} 55%, ${mix(ink, "black", 82)})`
}

function Scene() {
  const boards = useSvgId("boards")
  const pool = useSvgId("pool")
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: C.ivory }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(ellipse 70% 50% at 50% 42%, oklch(100% 0 0 / 0.95), transparent 72%), linear-gradient(to bottom, ${C.cream} 0%, ${C.ivory} 30%, ${C.ivory} 60%, ${mix(C.cream, C.gold, 85)} 100%)`,
        }}
      >
        {/* The backdrop: harlequin lozenges, faded towards the light in the middle. */}
        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            background: `${harlequinTile(HARLEQUIN, C.bronze, 36, 52, 1.2)} 50% 0 / 72px 104px`,
            maskImage: "radial-gradient(ellipse 62% 52% at 50% 44%, transparent 35%, black 95%)",
          }}
        />
        {/* The stage floor and, at its front, a harlequin apron between gold rails. */}
        <div className="absolute inset-x-0 bottom-0 h-[64px]">
          <svg
            aria-hidden
            viewBox="0 0 1000 48"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-0 h-[48px] w-full"
          >
            <defs>
              <linearGradient id={boards} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={C.wood} />
                <stop offset="1" stopColor={C.plank} />
              </linearGradient>
              <radialGradient id={pool} cx="0.5" cy="1" r="0.6">
                <stop offset="0" stopColor={C.goldLight} stopOpacity="0.7" />
                <stop offset="1" stopColor={C.goldLight} stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1000" height="48" fill={`url(#${boards})`} />
            <rect width="1000" height="48" fill={`url(#${pool})`} />
            <path
              d={PLANKS}
              stroke={C.woodDeep}
              strokeWidth="1"
              opacity="0.45"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M0 0 H1000"
              stroke={C.woodDeep}
              strokeWidth="2"
              opacity="0.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div
            className="absolute inset-x-0 bottom-0 h-[18px]"
            style={{
              background: `linear-gradient(${C.gold}, ${C.bronze}) top / 100% 2px no-repeat, linear-gradient(${C.bronze}, ${C.gold}) bottom / 100% 2px no-repeat, ${harlequinTile(HARLEQUIN, C.ink, 14, 14, 0.6)} 50% 2px / 28px 28px repeat-x, ${C.velvet}`,
              boxShadow: "0 -3px 6px rgb(40 10 10 / 0.25)",
            }}
          />
          {/* PoliNetwork's crest at the middle of the apron. */}
          <div className="absolute bottom-[3px] left-1/2 w-[76px] -translate-x-1/2">
            <StageCrest />
          </div>
        </div>
        <Curtain side="left" />
        <Curtain side="right" />
        {HANGING.map((hanging) => (
          <div
            key={hanging.side + hanging.at}
            className={`carnival-hang absolute top-[62px] ${hanging.wide ? "hidden md:block" : ""}`}
            style={{ [hanging.side]: hanging.at, animationDelay: `${hanging.delay}s` }}
          >
            <HangingStreamer length={hanging.length} paper={hanging.paper} />
          </div>
        ))}
        {SCENE_SPARKLES.map((sparkle) => (
          <svg
            aria-hidden
            key={sparkle.left}
            viewBox="0 0 20 20"
            className="absolute"
            style={{ left: sparkle.left, top: sparkle.top, width: sparkle.size }}
          >
            <path
              d={SPARKLE_PATH}
              fill={C.gold}
              className="carnival-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </svg>
        ))}
        {SCENE_STREAMERS.map((streamer, i) => (
          <span
            key={streamer.left}
            className="carnival-drift absolute top-[56px] block"
            style={
              {
                left: `${streamer.left}%`,
                animationDuration: `${streamer.duration}s`,
                animationDelay: `${streamer.delay}s`,
                "--drift": `${streamer.drift}px`,
                "--fall": "calc(100svh - 2rem)",
              } as CSSProperties
            }
          >
            <FallingStreamer index={i} />
          </span>
        ))}
        {CORIANDOLI.map((dot, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
            key={i}
            className="carnival-fall absolute top-[64px] block rounded-full"
            style={
              {
                left: `${dot.left}%`,
                width: dot.logo ? dot.size + 6 : dot.size,
                height: dot.logo ? dot.size + 6 : dot.size,
                background: dot.logo ? undefined : disc(dot.ink),
                animationDuration: `${dot.duration}s`,
                animationDelay: `${dot.delay}s`,
                "--drift": `${dot.drift}px`,
                "--spin": `${dot.spin}deg`,
                "--fall": "calc(100svh - 4rem)",
                "--peak": dot.opacity,
              } as CSSProperties
            }
          >
            {dot.logo && <PnLogoSvg className="block size-full" />}
          </span>
        ))}
        <Valance />
      </div>
    </div>
  )
}

// ---- the piggy bank's jester hat, and what falls in small boxes ------------------------------------

/** Arlecchino's hat: three points in red, green and blue, gold bells, a band of little lozenges. */
function Topper() {
  const id = useSvgId("jester")
  const g = (name: string) => `${id}-${name}`
  const points = [
    {
      key: "left",
      d: "M-12.5 0.5 C-14 -6 -17 -11 -20.5 -16 C-13.5 -15 -6.5 -9.5 -2.5 -1.5 Z",
      tip: [-20.5, -16],
      ink: "red",
    },
    {
      key: "right",
      d: "M12.5 0.5 C14 -6 17 -11 20.5 -16 C13.5 -15 6.5 -9.5 2.5 -1.5 Z",
      tip: [20.5, -16],
      ink: "blue",
    },
    {
      key: "middle",
      d: "M-5 -1.5 C-5.5 -10 -2.5 -18 2.5 -24.5 C4.5 -17 5.8 -9 5 -1.5 Z",
      tip: [2.5, -24.5],
      ink: "green",
    },
  ] as const
  const inks = {
    red: [C.coral, C.red, C.velvet],
    green: [C.mint, C.green, C.pine],
    blue: [C.sky, C.blue, C.navy],
  } as const
  return (
    <g>
      <defs>
        {(["red", "green", "blue"] as const).map((ink) => (
          <linearGradient key={ink} id={g(ink)} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={inks[ink][0]} />
            <stop offset="0.5" stopColor={inks[ink][1]} />
            <stop offset="1" stopColor={inks[ink][2]} />
          </linearGradient>
        ))}
        <radialGradient id={g("bell")} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="white" />
          <stop offset="0.35" stopColor={C.gold} />
          <stop offset="1" stopColor={C.bronze} />
        </radialGradient>
        <linearGradient id={g("band")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.goldLight} />
          <stop offset="0.5" stopColor={C.gold} />
          <stop offset="1" stopColor={C.bronze} />
        </linearGradient>
      </defs>
      {points.map((point) => (
        <g key={point.key}>
          <path
            d={point.d}
            fill={`url(#${g(point.ink)})`}
            stroke={inks[point.ink][2]}
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
          <circle
            cx={point.tip[0]}
            cy={point.tip[1] + 1.6}
            r="2.6"
            fill={`url(#${g("bell")})`}
            stroke={C.bronze}
            strokeWidth="0.4"
          />
          <path
            d={`M${point.tip[0] - 1.4} ${point.tip[1] + 2.4} H${point.tip[0] + 1.4}`}
            stroke={C.bronze}
            strokeWidth="0.6"
            strokeLinecap="round"
          />
        </g>
      ))}
      <path
        d="M-8 -3 C-9 -8 -12 -12 -15.5 -14.6"
        stroke="white"
        strokeWidth="1"
        opacity="0.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-2.6 -4 C-2.6 -11 -0.6 -17 1.6 -21"
        stroke="white"
        strokeWidth="1"
        opacity="0.45"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-13.5 1.6 C-9 -2.4 9 -2.4 13.5 1.6 L12.8 5.4 C8 2 -8 2 -12.8 5.4 Z"
        fill={`url(#${g("band")})`}
        stroke={C.bronze}
        strokeWidth="0.5"
      />
      {[
        [-7.5, 2.2, C.red],
        [7.5, 2.2, C.green],
      ].map(([x, y, ink]) => (
        <path key={String(x)} d={lozenge(Number(x), Number(y), 3.2, 3.4)} fill={String(ink)} />
      ))}
      {/* PoliNetwork's logo set in the middle of the band, like a jewel. */}
      <PnLogo y={1.6} size={5.4} rim={C.bronze} dotted={false} />
    </g>
  )
}

const BOX_FALLING = Array.from({ length: 13 }, (_, i) => {
  const duration = 6 + scatter(i, 21) * 4
  return {
    left: r1(3 + ((i * 0.618 * 92) % 92)),
    size: r1(5 + scatter(i, 22) * 3.5),
    ink: CONFETTI_INKS[(i * 3) % CONFETTI_INKS.length] as string,
    duration: r1(duration),
    delay: r1(-scatter(i, 24) * duration),
    drift: Math.round((scatter(i, 25) - 0.5) * 44),
    spin: Math.round(160 + scatter(i, 26) * 200) * (i % 2 ? 1 : -1),
    logo: i % 4 === 1,
  }
})

/** Coriandoli tumbling down, and a couple of little streamers. */
function Particles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Each one rides a strip as tall as the box, so it crosses the box whatever its height. */}
      {BOX_FALLING.map((dot) => (
        <span
          key={dot.left}
          className="carnival-sink absolute bottom-full block h-full"
          style={{
            left: `${dot.left}%`,
            animationDuration: `${dot.duration}s`,
            animationDelay: `${dot.delay}s`,
          }}
        >
          <span
            className="carnival-tumble absolute bottom-0 left-0 block rounded-full"
            style={
              {
                width: dot.logo ? dot.size + 5 : dot.size,
                height: dot.logo ? dot.size + 5 : dot.size,
                background: dot.logo ? undefined : disc(dot.ink === C.white ? C.cream : dot.ink),
                animationDuration: `${r1(dot.duration / 3)}s`,
                animationDelay: `${dot.delay}s`,
                "--drift": `${dot.drift}px`,
                "--spin": `${dot.spin > 0 ? 360 : -360}deg`,
              } as CSSProperties
            }
          >
            {dot.logo && <PnLogoSvg className="block size-full" />}
          </span>
        </span>
      ))}
      {[
        { left: 22, index: 1, duration: 9, delay: -2 },
        { left: 74, index: 2, duration: 10, delay: -7 },
      ].map((streamer) => (
        <span
          key={streamer.left}
          className="carnival-sink absolute bottom-full block h-full"
          style={{
            left: `${streamer.left}%`,
            animationDuration: `${streamer.duration}s`,
            animationDelay: `${streamer.delay}s`,
          }}
        >
          <span className="carnival-hang absolute bottom-0 left-0 block origin-top scale-75">
            <FallingStreamer index={streamer.index} />
          </span>
        </span>
      ))}
    </div>
  )
}

/** A bar: a row of lozenges with their halves above and below, 22.6px wide so the sliding loops. */
function lozengeBar(inks: readonly string[], line: string) {
  return `${harlequinTile(inks, line, 11.3, 5, 0.5, true)} 0 0 / 22.6px 100% repeat-x, ${inks[0]}`
}
const sheen = (light: string, deep: string) => `linear-gradient(180deg, ${light}, ${deep})`
/** A podium step: its colour with a faint lattice of lozenges. */
const step = (light: string, deep: string) =>
  `${harlequinTile(["transparent", "oklch(100% 0 0 / 0.07)", "oklch(100% 0 0 / 0.07)", "transparent"], "oklch(100% 0 0 / 0.22)", 20, 26, 0.8)} 50% 0 / 40px 52px, ${sheen(light, deep)}`

export const carnivalLook: Look = {
  id: "carnival",
  Scene,
  strip: false,
  // The backdrop is ivory, but the curtain behind the header is dark red: the header needs its pill.
  night: true,
  cards: true,
  motif: LOZENGE,
  colors: {
    light: C.coral,
    main: C.red,
    deep: C.crimson,
    accent: C.gold,
    accentDeep: C.bronze,
    accentInk: C.ink,
    ink: "oklch(40% 0.15 25)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: C.red, text: C.white },
      { fill: C.ivory, text: C.crimson },
      { fill: C.pine, text: C.white },
      { fill: C.blue, text: C.white },
      { fill: C.wine, text: C.goldLight },
    ],
    mine: { fill: C.gold, text: C.ink },
    rim: C.velvet,
    seam: C.gold,
    bulbs: [C.goldLight, C.gold, C.white, C.coral],
  },
  confetti: [C.red, C.yellow, C.green, PN.blue, C.gold, PN.white, C.coral, C.sky],
  bars: {
    mine: lozengeBar([C.red, C.yellow, C.green, C.blue], C.ink),
    other: lozengeBar(
      [
        mix(C.coral, "white", 60),
        mix(C.gold, "white", 50),
        mix(C.gold, "white", 50),
        mix(C.coral, "white", 60),
      ],
      C.bronze,
    ),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen(mix(C.red, "white", 82), C.crimson), text: C.white },
    weak: { fill: sheen(mix(C.blue, "white", 82), C.navy), text: C.white },
    mine: { fill: sheen(C.goldLight, C.gold), text: C.ink },
    cap: null,
  },
  podium: [
    { fill: step(C.red, C.crimson), text: C.white },
    { fill: step(C.gold, C.ochre), text: C.ink },
    { fill: step(C.blue, C.navy), text: C.white },
  ],
  Hero,
  Topper,
  Particles,
}
