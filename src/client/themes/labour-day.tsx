import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { r1, scatter, TRI } from "./liberation.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./labour-day.css"

/**
 * Festa dei lavoratori, 1 May: work and the people who do it. A warm evening sky over the open-air
 * concert, its stage lit, searchlights sweeping, string lights over the crowd; on the waiting screen
 * a worker's bench with turning gears, a hard hat, a wrench and red carnations tied with the
 * tricolour. Carnation red as the main hue, hard-hat yellow as the accent, denim and steel in support.
 *
 * PoliNetwork works too: its logo is the sticker on the hard hat and the cap on the big gear's hub,
 * a blue PoliNetwork flag waves over the crowd at the concert, and the denim is PoliNetwork blue.
 */

const W = {
  // The evening sky, from the light behind the header down to the crowd.
  skyTop: "oklch(95% 0.03 75)",
  apricot: "oklch(89% 0.07 62)",
  coral: "oklch(76% 0.12 38)",
  dusk: "oklch(55% 0.13 20)",
  plum: "oklch(31% 0.08 10)",
  night: "oklch(22% 0.05 10)",
  // Carnations.
  carnationLight: "oklch(72% 0.17 22)",
  carnation: "oklch(56% 0.21 25)",
  carnationDeep: "oklch(40% 0.16 22)",
  maroon: "oklch(36% 0.12 18)",
  // Hard-hat yellow, amber, and the brass of the small gear.
  yellowLight: "oklch(94% 0.11 95)",
  yellow: "oklch(86% 0.17 88)",
  amber: "oklch(70% 0.16 68)",
  brass: "oklch(80% 0.11 82)",
  brassDeep: "oklch(56% 0.1 70)",
  // Denim and steel.
  denim: PN.blue,
  denimDeep: PN.navy,
  denimLight: "oklch(86% 0.04 245)",
  steelLight: "oklch(95% 0.008 250)",
  steel: "oklch(78% 0.015 250)",
  steelDeep: "oklch(50% 0.02 255)",
  iron: "oklch(30% 0.015 260)",
  // Wood of the workbench.
  wood: "oklch(70% 0.09 65)",
  woodDeep: "oklch(50% 0.08 55)",
  leaf: "oklch(56% 0.1 150)",
  leafDeep: "oklch(38% 0.07 155)",
  cream: "oklch(97% 0.02 80)",
  bulb: "oklch(93% 0.1 85)",
  ink: "oklch(36% 0.12 22)",
  inkBrown: "oklch(28% 0.05 60)",
}

const lighter = (color: string, amount: number) => mix(color, "white", 100 - amount)
const darker = (color: string, amount: number) => mix(color, "black", 100 - amount)

/** A cog: `teeth` trapezoid teeth from `inner` to `outer`, centred on (cx, cy), clockwise. */
function cog(cx: number, cy: number, teeth: number, inner: number, outer: number) {
  const step = (Math.PI * 2) / teeth
  const at = (a: number, r: number) => `${r1(cx + r * Math.cos(a))} ${r1(cy + r * Math.sin(a))}`
  const parts: string[] = []
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    parts.push(
      `${i ? "L" : "M"}${at(a - step * 0.27, inner)}`,
      `L${at(a - step * 0.16, outer)}`,
      `L${at(a + step * 0.16, outer)}`,
      `L${at(a + step * 0.27, inner)}`,
    )
  }
  return `${parts.join(" ")} Z`
}

/** A round hole, anticlockwise, so it cuts through a clockwise shape even without evenodd. */
function hole(cx: number, cy: number, r: number) {
  return `M${r1(cx + r)} ${cy} A${r} ${r} 0 1 0 ${r1(cx - r)} ${cy} A${r} ${r} 0 1 0 ${r1(cx + r)} ${cy} Z`
}

/** A gear with an axle hole, in the 0 0 20 20 box. */
const GEAR = `${cog(10, 10, 8, 7.2, 9.6)} ${hole(10, 10, 3.2)}`

// ---- carnations --------------------------------------------------------------------------------

/** A ruffled ring of petals: a jagged circle, `count` notches between radius `r` and 0.82 r. */
function ruffle(r: number, count: number, salt: number) {
  const points = Array.from({ length: count * 2 }, (_, i) => {
    const a = (i / (count * 2)) * Math.PI * 2
    const radius = i % 2 ? r * (0.8 + scatter(i, salt) * 0.06) : r * (0.97 + scatter(i, salt + 1) * 0.06)
    return `${r1(radius * Math.cos(a))} ${r1(radius * Math.sin(a) * 0.82)}`
  })
  return `M${points.join(" L")} Z`
}

const RUFFLES = [ruffle(9, 15, 3), ruffle(7.2, 13, 5), ruffle(5.2, 11, 7), ruffle(3.2, 9, 9)]

/**
 * A red carnation seen from the side, its ruffled head centred on (0, 0) about 20 across, the calyx
 * below it; the stem is drawn by whoever holds it.
 */
function Carnation({ id }: { id: string }) {
  return (
    <g>
      {/* The calyx, a green tube with pointed sepals. */}
      <path d="M-3.6 4 L-2.4 14 H2.4 L3.6 4 Z" fill={`url(#${id}-calyx)`} />
      <path d="M-4.4 4.6 L-3 1.6 L-1.4 4.4 L0 1.2 L1.4 4.4 L3 1.6 L4.4 4.6 Z" fill={W.leaf} />
      {/* The head: back petals in shade, then lighter ruffles towards the front and the top. */}
      <path d={RUFFLES[0]} fill={W.carnationDeep} transform="translate(0 1)" />
      <path d={RUFFLES[0]} fill={`url(#${id}-petals)`} />
      <path d={RUFFLES[1]} fill={`url(#${id}-petals)`} transform="translate(0 -1.6)" />
      <path
        d={RUFFLES[1]}
        fill="none"
        stroke={W.carnationDeep}
        strokeWidth="0.4"
        opacity="0.6"
        transform="translate(0 -1.6)"
      />
      <path d={RUFFLES[2]} fill={`url(#${id}-petals)`} transform="translate(0.4 -3)" />
      <path
        d={RUFFLES[2]}
        fill="none"
        stroke={W.carnationDeep}
        strokeWidth="0.4"
        opacity="0.6"
        transform="translate(0.4 -3)"
      />
      <path d={RUFFLES[3]} fill={W.carnationLight} transform="translate(-0.4 -4)" />
      <path
        d="M-6.4 -2.4 C-5.2 -4.4 -3.2 -5.6 -1 -5.8"
        stroke="white"
        strokeWidth="0.8"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
      />
    </g>
  )
}

function CarnationDefs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-petals`} cx="0.38" cy="0.25" r="0.85">
        <stop offset="0" stopColor={lighter(W.carnationLight, 55)} />
        <stop offset="0.45" stopColor={W.carnation} />
        <stop offset="1" stopColor={W.carnationDeep} />
      </radialGradient>
      <linearGradient id={`${id}-calyx`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={lighter(W.leaf, 30)} />
        <stop offset="1" stopColor={W.leafDeep} />
      </linearGradient>
    </defs>
  )
}

// ---- the hard hat ------------------------------------------------------------------------------

/** A yellow safety helmet, its brim centred on (0, 0), 100 wide, the crown up to y ≈ −52. */
function HardHat() {
  const id = useSvgId("hat")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-shell`} cx="0.34" cy="0.22" r="0.95">
          <stop offset="0" stopColor={W.yellowLight} />
          <stop offset="0.42" stopColor={W.yellow} />
          <stop offset="1" stopColor={W.amber} />
        </radialGradient>
        <linearGradient id={`${id}-brim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={W.yellow} />
          <stop offset="1" stopColor={darker(W.amber, 10)} />
        </linearGradient>
        <linearGradient id={`${id}-ridge`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={W.yellowLight} />
          <stop offset="0.5" stopColor={W.yellow} />
          <stop offset="1" stopColor={W.amber} />
        </linearGradient>
      </defs>
      {/* The brim, with the dark gap under it at the back. */}
      <path
        d="M-50 2 C-50 -6 -30 -9 0 -9 C30 -9 54 -6 54 2 C54 8 30 10 0 10 C-30 10 -50 8 -50 2 Z"
        fill={`url(#${id}-brim)`}
      />
      <path d="M-38 1 C-30 -2 30 -2 40 1 C30 4 -30 4 -38 1 Z" fill={darker(W.amber, 45)} opacity="0.6" />
      {/* The shell. */}
      <path
        d="M-38 0 C-40 -30 -22 -52 0 -52 C22 -52 40 -30 40 0 C26 3 -24 3 -38 0 Z"
        fill={`url(#${id}-shell)`}
      />
      {/* Its ridges: a raised one on top, two lighter at the sides. */}
      <path d="M-6 -1.6 C-7 -24 -5 -42 0 -52 C5 -42 7 -24 6 -1.6 Z" fill={`url(#${id}-ridge)`} />
      <path d="M-6 -1.6 C-7 -24 -5 -42 0 -52" stroke="white" strokeWidth="1" fill="none" opacity="0.55" />
      <path d="M6 -1.6 C7 -24 5 -42 0 -52" stroke={W.amber} strokeWidth="1" fill="none" opacity="0.8" />
      <path
        d="M-20 -1 C-22 -20 -16 -36 -8 -46"
        stroke={W.amber}
        strokeWidth="1.4"
        fill="none"
        opacity="0.45"
      />
      <path d="M20 -1 C22 -20 16 -36 8 -46" stroke={W.amber} strokeWidth="1.4" fill="none" opacity="0.45" />
      {/* The shine of the plastic, and a carnation sticker on the front. */}
      <path
        d="M-28 -14 C-27 -28 -19 -40 -10 -45"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      <ellipse cx="-14" cy="-38" rx="3" ry="1.6" fill="white" opacity="0.7" transform="rotate(-40 -14 -38)" />
      <path d="M-50 2 C-50 -6 -30 -9 0 -9" stroke="white" strokeWidth="1.2" fill="none" opacity="0.6" />
      {/* PoliNetwork's sticker, a little curved with the shell. */}
      <g transform="translate(21 -21) rotate(8) scale(0.92 1)">
        <circle r="8.6" fill={W.amber} opacity="0.35" transform="translate(0.6 0.8)" />
        <PnLogo size={16.4} rim={PN.navy} />
        <path d="M-5.6 -4.2 A7 7 0 0 1 -1 -7" stroke="white" strokeWidth="1" fill="none" opacity="0.45" />
      </g>
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** The crowd: one row of heads and shoulders, a path along the whole 2200-wide strip from x −200. */
function crowdRow(y: number, salt: number, size: number) {
  let d = ""
  for (let x = -200, i = 0; x < 2000; i++) {
    const r = size * (0.85 + scatter(i, salt) * 0.3)
    const head = y - r * 3 - scatter(i, salt + 1) * size * 0.8
    // One silhouette, clockwise: shoulder, neck, round over the head, neck, the other shoulder.
    const neck = r * 0.45
    const shoulder = head + r * 1.5
    const p = (dx: number, yy: number) => `${r1(x + dx * r)} ${r1(yy)}`
    d += `M${p(-2.1, 300)} L${p(-2.1, shoulder + r * 0.9)} C${p(-2.1, shoulder + r * 0.1)} ${p(-1.6, shoulder)} ${p(-1.1, shoulder)} L${p(-0.45, shoulder - r * 0.15)} L${r1(x - neck)} ${r1(head + r * 0.7)} A${r1(r * 0.86)} ${r1(r)} 0 1 1 ${r1(x + neck)} ${r1(head + r * 0.7)} L${p(0.45, shoulder - r * 0.15)} L${p(1.1, shoulder)} C${p(1.6, shoulder)} ${p(2.1, shoulder + r * 0.1)} ${p(2.1, shoulder + r * 0.9)} L${p(2.1, 300)} Z `
    x += r * 2.9 + scatter(i, salt + 2) * size * 1.4
  }
  return d
}

const CROWD_BACK = crowdRow(278, 11, 9)
const CROWD_FRONT = crowdRow(300, 21, 12)

/** Phones held up in the crowd, their screens glowing (x, height above the heads, lean, blink delay). */
const PHONES = [
  { x: 702, h: 40, lean: -10, delay: 0 },
  { x: 838, h: 48, lean: 6, delay: -1.2 },
  { x: 968, h: 44, lean: -4, delay: -0.5 },
  { x: 1096, h: 38, lean: 9, delay: -2 },
  { x: 452, h: 36, lean: 5, delay: -1.6 },
  { x: 1340, h: 42, lean: -7, delay: -0.8 },
]

/** Bars of the equaliser on the screen: x and how high they jump. */
const EQUALISER = Array.from({ length: 15 }, (_, i) => ({
  x: 760 + i * 20,
  delay: r1(-scatter(i, 71) * 1.6),
  duration: r1(0.9 + scatter(i, 72) * 0.8),
}))

/** String lights from the roof's corners out to the edges: the wire and where each bulb hangs. */
function festoon(from: [number, number], to: [number, number], sag: number, count: number) {
  const [x1, y1] = from
  const [x2, y2] = to
  const point = (t: number) => {
    const x = x1 + (x2 - x1) * t
    const y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)
    return { x: r1(x), y: r1(y) }
  }
  const mid = point(0.5)
  const control = { x: mid.x, y: r1(2 * mid.y - (y1 + y2) / 2) }
  return {
    wire: `M${x1} ${y1} Q${control.x} ${control.y} ${x2} ${y2}`,
    bulbs: Array.from({ length: count }, (_, i) => point((i + 0.5) / count)),
  }
}

const FESTOONS = [
  festoon([600, 52], [-40, 120], 46, 14),
  festoon([1200, 52], [1840, 120], 46, 14),
  festoon([600, 52], [1200, 52], 34, 13),
]

const BULB_TONES = [W.bulb, W.yellow, W.carnationLight, "white", W.bulb]

/** Searchlights behind the stage, sweeping the sky (x of their foot, swing delay). */
const BEAMS = [
  { x: 740, delay: 0 },
  { x: 850, delay: -3 },
  { x: 950, delay: -1.5 },
  { x: 1060, delay: -4.5 },
]

/** Spotlights hanging from the truss, each throwing a warm cone down on the stage. */
const SPOTS = [670, 740, 810, 880, 920, 990, 1060, 1130]

function Stage() {
  const id = useSvgId("stage")
  return (
    <svg
      aria-hidden
      viewBox="0 0 1800 300"
      className="absolute bottom-0 left-1/2 aspect-[6/1] h-[min(300px,40svh)] -translate-x-1/2"
      overflow="visible"
    >
      <defs>
        <linearGradient id={`${id}-beam`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="white" stopOpacity="0.16" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-screen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={W.maroon} />
          <stop offset="0.6" stopColor={W.carnationDeep} />
          <stop offset="1" stopColor={W.carnation} />
        </linearGradient>
        <radialGradient id={`${id}-screen-glow`} cx="0.5" cy="0.55" r="0.6">
          <stop offset="0" stopColor={W.yellow} stopOpacity="0.9" />
          <stop offset="0.5" stopColor={W.carnationLight} stopOpacity="0.4" />
          <stop offset="1" stopColor={W.carnation} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={W.steel} />
          <stop offset="1" stopColor={W.steelDeep} />
        </linearGradient>
        <linearGradient id={`${id}-roof`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(36% 0.02 260)" />
          <stop offset="1" stopColor={W.iron} />
        </linearGradient>
        <linearGradient id={`${id}-deck`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(30% 0.03 20)" />
          <stop offset="1" stopColor={W.night} />
        </linearGradient>
        <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={W.yellowLight} stopOpacity="0.5" />
          <stop offset="1" stopColor={W.yellowLight} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-bar`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={W.carnationLight} />
          <stop offset="0.6" stopColor={W.yellow} />
          <stop offset="1" stopColor={W.yellowLight} />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={W.bulb} stopOpacity="0.9" />
          <stop offset="1" stopColor={W.bulb} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-crowd-back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(W.plum, W.dusk, 70)} />
          <stop offset="1" stopColor={W.plum} />
        </linearGradient>
        <linearGradient id={`${id}-crowd`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={W.plum} />
          <stop offset="1" stopColor={W.night} />
        </linearGradient>
        <radialGradient id={`${id}-speaker`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="oklch(45% 0.01 260)" />
          <stop offset="1" stopColor="oklch(16% 0.01 260)" />
        </radialGradient>
      </defs>
      {/* Searchlights behind everything, sweeping slowly. */}
      {BEAMS.map((beam) => (
        <path
          key={beam.x}
          d={`M${beam.x - 7} 200 L${beam.x + 7} 200 L${beam.x + 70} -460 L${beam.x - 70} -460 Z`}
          fill={`url(#${id}-beam)`}
          className="labour-beam"
          style={{ animationDelay: `${beam.delay}s` }}
        />
      ))}
      {/* The roof: an arched canopy over the top truss. */}
      <path d="M572 54 C700 18 1100 18 1228 54 L1228 64 C1100 30 700 30 572 64 Z" fill={`url(#${id}-roof)`} />
      <path
        d="M572 54 C700 18 1100 18 1228 54"
        stroke="oklch(70% 0.05 40)"
        strokeWidth="1.5"
        fill="none"
        opacity="0.6"
      />
      {/* The LED screen at the back, glowing warm. */}
      <rect x="696" y="92" width="408" height="114" rx="4" fill={W.iron} />
      <rect x="702" y="98" width="396" height="102" rx="2" fill={`url(#${id}-screen)`} />
      <rect
        x="702"
        y="98"
        width="396"
        height="102"
        rx="2"
        fill={`url(#${id}-screen-glow)`}
        className="labour-pulse"
      />

      {/* The music on the screen: an equaliser jumping. */}
      {EQUALISER.map((bar) => (
        <rect
          key={bar.x}
          x={bar.x}
          y="126"
          width="12"
          height="66"
          rx="2"
          fill={`url(#${id}-bar)`}
          className="labour-eq"
          style={{ animationDelay: `${bar.delay}s`, animationDuration: `${bar.duration}s` }}
        />
      ))}
      <path
        d={Array.from({ length: 12 }, (_, i) => `M702 ${106 + i * 8} H1098`).join(" ")}
        stroke="black"
        strokeWidth="1.6"
        opacity="0.3"
      />
      {/* Speaker stacks either side. */}
      {[528, 1212].map((x) => (
        <g key={x}>
          <rect x={x} y="128" width="60" height="122" rx="3" fill="oklch(20% 0.01 260)" />
          <rect x={x} y="128" width="60" height="4" fill="white" opacity="0.12" />
          {[150, 186, 222].map((y) => (
            <g key={y}>
              <circle cx={x + 30} cy={y} r="14" fill={`url(#${id}-speaker)`} />
              <circle cx={x + 30} cy={y} r="5" fill="oklch(12% 0.01 260)" />
              <circle cx={x + 27} cy={y - 4} r="2.5" fill="white" opacity="0.15" />
            </g>
          ))}
        </g>
      ))}
      {/* The truss: two towers and the beam across, lattice of steel. */}
      {[604, 1172].map((x) => (
        <g key={x}>
          <rect
            x={x}
            y="56"
            width="24"
            height="194"
            fill="none"
            stroke={`url(#${id}-metal)`}
            strokeWidth="3"
          />
          <path
            d={Array.from({ length: 8 }, (_, i) => `M${x} ${56 + i * 24} L${x + 24} ${80 + i * 24}`).join(
              " ",
            )}
            stroke={W.steelDeep}
            strokeWidth="1.6"
          />
        </g>
      ))}
      <rect x="604" y="56" width="592" height="20" fill="none" stroke={`url(#${id}-metal)`} strokeWidth="3" />
      <path
        d={Array.from({ length: 29 }, (_, i) => `M${628 + i * 19.5} 56 L${638 + i * 19.5} 76`).join(" ")}
        stroke={W.steelDeep}
        strokeWidth="1.4"
      />
      {/* Spotlights under the truss, their cones falling on the stage. */}
      {SPOTS.map((x, i) => (
        <g key={x}>
          <path
            d={`M${x - 5} 86 L${x + 5} 86 L${x + 34} 210 L${x - 34} 210 Z`}
            fill={`url(#${id}-cone)`}
            className="labour-cone"
            style={{ animationDelay: `${-i * 0.7}s` }}
          />
          <rect x={x - 6} y="76" width="12" height="11" rx="2.5" fill={W.iron} />
          <ellipse cx={x} cy="87" rx="5" ry="2" fill={i % 3 ? W.yellowLight : W.carnationLight} />
        </g>
      ))}
      {/* The deck, its front edge lit by a strip of LEDs. */}
      <rect x="560" y="206" width="680" height="8" fill="oklch(40% 0.04 30)" />
      <rect x="560" y="214" width="680" height="40" fill={`url(#${id}-deck)`} />
      <rect x="560" y="216" width="680" height="2" fill={W.yellow} opacity="0.8" />
      {/* String lights: wires, then bulbs with a soft halo, some twinkling. */}
      {FESTOONS.map((line) => (
        <path
          key={line.wire}
          d={line.wire}
          stroke="oklch(25% 0.02 30)"
          strokeWidth="1.4"
          fill="none"
          opacity="0.7"
        />
      ))}
      {FESTOONS.flatMap((line, f) =>
        line.bulbs.map((bulb, i) => (
          <g key={`${line.wire}${bulb.x}`}>
            <circle
              cx={bulb.x}
              cy={bulb.y + 6}
              r="11"
              fill={`url(#${id}-halo)`}
              className={(i + f) % 3 === 0 ? "labour-blink" : undefined}
              style={{ animationDelay: `${-((i * 0.37 + f) % 2.4)}s` }}
            />
            <path d={`M${bulb.x} ${bulb.y} V${bulb.y + 3}`} stroke="oklch(25% 0.02 30)" strokeWidth="1.2" />
            <ellipse
              cx={bulb.x}
              cy={bulb.y + 6.5}
              rx="3"
              ry="4"
              fill={BULB_TONES[(i + f) % BULB_TONES.length] as string}
            />
            <circle cx={bulb.x - 1} cy={bulb.y + 5} r="1" fill="white" opacity="0.9" />
          </g>
        )),
      )}
      {/* The crowd: each row is lit along its top by the stage, phones held up between them. */}
      <path d={CROWD_BACK} fill={W.coral} opacity="0.55" transform="translate(0 -1.6)" />
      <path d={CROWD_BACK} fill={`url(#${id}-crowd-back)`} />
      {PHONES.map((phone) => (
        <g key={phone.x} transform={`translate(${phone.x} ${300 - phone.h - 30}) rotate(${phone.lean})`}>
          <path d={`M0 6 L-2 ${phone.h + 20}`} stroke={W.plum} strokeWidth="6" strokeLinecap="round" />
          <circle
            cx="0"
            cy="0"
            r="14"
            fill={`url(#${id}-halo)`}
            className="labour-blink"
            style={{ animationDelay: `${phone.delay}s` }}
          />
          <rect x="-3.6" y="-6" width="7.2" height="12" rx="1.4" fill={W.iron} />
          <rect x="-2.6" y="-5" width="5.2" height="10" rx="0.8" fill={W.bulb} />
          <ellipse cx="0" cy="7" rx="4" ry="3" fill={W.plum} />
        </g>
      ))}
      {/* Someone in the crowd waving PoliNetwork's flag. */}
      <g transform="translate(1014 300)">
        <path d="M0 -24 L-3 -118" stroke={W.iron} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="-3" cy="-119" r="2.4" fill={W.brass} />
        <g className="labour-wave" style={{ transformOrigin: "-3px -116px" }}>
          <path
            d="M-2 -116 C10 -121 22 -111 36 -116 C42 -118 48 -117 52 -114 L52 -82 C46 -85 40 -86 34 -84 C20 -79 10 -89 -2 -84 Z"
            fill={PN.blue}
          />
          <path
            d="M-2 -116 C10 -121 22 -111 36 -116 C42 -118 48 -117 52 -114"
            stroke="white"
            strokeWidth="1"
            fill="none"
            opacity="0.4"
          />
          <path
            d="M16 -114 C22 -108 22 -92 16 -86"
            stroke={PN.navy}
            strokeWidth="5"
            fill="none"
            opacity="0.35"
          />
          <PnLogo x={25} y={-100} size={22} rim={null} />
        </g>
        <path d="M-2 -30 L-4 -12" stroke={W.plum} strokeWidth="7" strokeLinecap="round" />
      </g>
      <path d={CROWD_FRONT} fill={W.carnationLight} opacity="0.45" transform="translate(0 -1.6)" />
      <path d={CROWD_FRONT} fill={`url(#${id}-crowd)`} />
    </svg>
  )
}

/** A soft evening cloud, 200 × 60, lit warm from below. */
function Cloud() {
  const id = useSvgId("labour-cloud")
  return (
    <svg aria-hidden viewBox="0 0 200 60" className="block w-full" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(98% 0.02 80)" />
          <stop offset="0.7" stopColor="oklch(93% 0.05 60)" />
          <stop offset="1" stopColor="oklch(84% 0.09 45)" />
        </linearGradient>
      </defs>
      <path
        d="M16 54 C2 54 2 38 16 36 C16 22 36 18 46 26 C54 10 82 8 94 22 C106 6 138 10 140 30 C154 24 172 30 170 42 C186 42 194 54 178 54 Z"
        fill={`url(#${id})`}
        opacity="0.9"
      />
    </svg>
  )
}

const CLOUDS = [
  { left: "-10%", top: "12%", width: 150, delay: 0, duration: 80 },
  { left: "64%", top: "26%", width: 120, delay: -40, duration: 95 },
]

const PETAL =
  "M5 0.6 L6 1.8 L7.4 1 L7.8 2.6 L9.4 2.8 L8.6 4.4 C9 7 7.4 9.4 5 9.4 C2.6 9.4 1 7 1.4 4.4 L0.6 2.8 L2.2 2.6 L2.6 1 L4 1.8 Z"

function petals(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => ({
    left: r1(2 + scatter(i, salt) * 94),
    size: Math.round(7 + scatter(i, salt + 1) * 6),
    kind: i % 4 === 3 ? ("paper" as const) : ("petal" as const),
    color: [W.carnation, W.carnationLight, W.carnationDeep, W.yellow][i % 4] as string,
    opacity: r1(0.65 + scatter(i, salt + 2) * 0.35),
    duration: r1(13 + scatter(i, salt + 3) * 9),
    delay: r1(-scatter(i, salt + 4) * 22),
    drift: Math.round((scatter(i, salt + 5) - 0.5) * 100),
    spin: Math.round((scatter(i, salt + 6) - 0.5) * 600),
    fall,
  }))
}

const SCENE_PETALS = petals(10, 13, "calc(100svh + 2rem)")
const BOX_PETALS = petals(12, 29, "18rem").map((petal) => ({ ...petal, duration: r1(petal.duration * 0.55) }))

/** Carnation petals and bits of golden paper drifting down. */
function Petals({ items }: { items: ReturnType<typeof petals> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((petal) => (
        <svg
          aria-hidden
          key={petal.left}
          viewBox="0 0 10 10"
          width={petal.size}
          height={petal.size}
          className="labour-fall absolute -top-4"
          style={
            {
              left: `${petal.left}%`,
              opacity: petal.opacity,
              animationDuration: `${petal.duration}s`,
              animationDelay: `${petal.delay}s`,
              "--drift": `${petal.drift}px`,
              "--spin": `${petal.spin}deg`,
              "--fall": petal.fall,
            } as CSSProperties
          }
        >
          {petal.kind === "paper" ? (
            <rect
              x="2.5"
              y="1"
              width="5"
              height="8"
              rx="0.8"
              fill={petal.color}
              stroke={W.amber}
              strokeWidth="0.5"
            />
          ) : (
            <>
              <path d={PETAL} fill={petal.color} />
              <path
                d="M5 4 V8.4"
                stroke={W.carnationDeep}
                strokeWidth="0.5"
                strokeLinecap="round"
                opacity="0.5"
              />
            </>
          )}
        </svg>
      ))}
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden [container-type:inline-size]"
      style={{ background: W.night }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(50rem 22rem at 50% 82%, oklch(88% 0.12 70 / 0.65), transparent 70%), linear-gradient(to bottom, ${W.skyTop} 0%, ${W.apricot} 36%, ${W.coral} 60%, ${W.dusk} 80%, ${W.plum} 100%)`,
        }}
      >
        {CLOUDS.map((cloud) => (
          <div
            key={cloud.left}
            className="labour-cloud absolute"
            style={{
              left: cloud.left,
              top: cloud.top,
              width: cloud.width,
              animationDelay: `${cloud.delay}s`,
              animationDuration: `${cloud.duration}s`,
            }}
          >
            <Cloud />
          </div>
        ))}
        <Stage />
        <Petals items={SCENE_PETALS} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

/** The two gears: they mesh, so the small one turns 16/7 as fast the other way. */
const BIG = { cx: 110, cy: 84, teeth: 16, inner: 58, outer: 68 }
const SMALL = { cx: 200, cy: 46, teeth: 7, inner: 22, outer: 32 }
const BIG_GEAR = [
  cog(BIG.cx, BIG.cy, BIG.teeth, BIG.inner, BIG.outer),
  hole(BIG.cx, BIG.cy, 13),
  ...[0, 1, 2, 3, 4, 5].map((i) => {
    const a = (i * Math.PI) / 3 + Math.PI / 6
    return hole(r1(BIG.cx + 36 * Math.cos(a)), r1(BIG.cy + 36 * Math.sin(a)), 10)
  }),
].join(" ")
const SMALL_GEAR = `${cog(SMALL.cx, SMALL.cy, SMALL.teeth, SMALL.inner, SMALL.outer)} ${hole(SMALL.cx, SMALL.cy, 7)}`

const HERO_SPARKLES = [
  { x: 40, y: 40, size: 10, delay: 0 },
  { x: 236, y: 104, size: 8, delay: 1200 },
  { x: 152, y: 18, size: 7, delay: 2200 },
]

function Hero() {
  const steel = useSvgId("labour-steel")
  const brass = useSvgId("labour-brass")
  const wood = useSvgId("labour-wood")
  const wrench = useSvgId("labour-wrench")
  const plinth = useSvgId("labour-plinth")
  const glow = useSvgId("labour-glow")
  const flowers = useSvgId("labour-flowers")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 214" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={steel} x1="0.1" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor={W.steelLight} />
            <stop offset="0.5" stopColor={W.steel} />
            <stop offset="1" stopColor={W.steelDeep} />
          </linearGradient>
          <linearGradient id={brass} x1="0.1" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor={lighter(W.brass, 50)} />
            <stop offset="0.5" stopColor={W.brass} />
            <stop offset="1" stopColor={W.brassDeep} />
          </linearGradient>
          <linearGradient id={wood} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={lighter(W.wood, 25)} />
            <stop offset="1" stopColor={W.wood} />
          </linearGradient>
          <linearGradient id={wrench} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={W.steelDeep} />
            <stop offset="0.35" stopColor={W.steelLight} />
            <stop offset="1" stopColor={W.steelDeep} />
          </linearGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={W.inkBrown} stopOpacity="0.28" />
            <stop offset="1" stopColor={W.inkBrown} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={glow}>
            <stop offset="0" stopColor={W.yellowLight} stopOpacity="0.9" />
            <stop offset="0.6" stopColor={W.apricot} stopOpacity="0.45" />
            <stop offset="1" stopColor={W.apricot} stopOpacity="0" />
          </radialGradient>
        </defs>
        <CarnationDefs id={flowers} />
        <ellipse cx="130" cy="202" rx="118" ry="9" fill={`url(#${plinth})`} />
        <circle cx="128" cy="96" r="104" fill={`url(#${glow})`} />
        {/* The gears turning behind the bench, a shadow under each. */}
        <path d={BIG_GEAR} fill={W.inkBrown} opacity="0.14" transform="translate(3 5)" />
        <g className="labour-turn" style={{ transformOrigin: `${BIG.cx}px ${BIG.cy}px` }}>
          <path d={BIG_GEAR} fill={`url(#${steel})`} stroke={W.steelDeep} strokeWidth="0.8" />
          <circle cx={BIG.cx} cy={BIG.cy} r="47" fill="none" stroke="white" strokeWidth="1.4" opacity="0.5" />
          <circle
            cx={BIG.cx}
            cy={BIG.cy}
            r="22"
            fill="none"
            stroke={W.steelDeep}
            strokeWidth="1.6"
            opacity="0.5"
          />
        </g>
        {/* The hub, capped with PoliNetwork's badge: it stays upright while the gear turns. */}
        <circle cx={BIG.cx} cy={BIG.cy} r="14" fill={W.iron} opacity="0.85" />
        <PnLogo x={BIG.cx} y={BIG.cy} size={24} ring={W.steelLight} rim={PN.navy} />
        <path d={SMALL_GEAR} fill={W.inkBrown} opacity="0.14" transform="translate(3 5)" />
        <g className="labour-turn-back" style={{ transformOrigin: `${SMALL.cx}px ${SMALL.cy}px` }}>
          <path d={SMALL_GEAR} fill={`url(#${brass})`} stroke={W.brassDeep} strokeWidth="0.8" />
          <circle
            cx={SMALL.cx}
            cy={SMALL.cy}
            r="15"
            fill="none"
            stroke="white"
            strokeWidth="1.2"
            opacity="0.5"
          />
        </g>
        <circle cx={SMALL.cx} cy={SMALL.cy} r="7" fill={W.iron} opacity="0.8" />
        <circle cx={SMALL.cx} cy={SMALL.cy} r="3.2" fill={`url(#${brass})`} />
        {/* The workbench top, in wood. */}
        <path d="M18 164 H242 L236 186 H24 Z" fill={`url(#${wood})`} />
        <path d="M18 164 H242" stroke={lighter(W.wood, 50)} strokeWidth="1.6" />
        <path d="M24 186 H236 L234 192 H26 Z" fill={W.woodDeep} />
        <path
          d="M40 172 C80 170 110 174 150 171 S210 173 228 170 M30 180 C70 178 120 182 170 179 S220 181 232 179"
          stroke={W.woodDeep}
          strokeWidth="0.8"
          fill="none"
          opacity="0.45"
        />
        {/* A wrench leaning on the bench, behind the hat. */}
        <g transform="rotate(-24 60 160)">
          <rect x="54" y="64" width="12" height="98" rx="5" fill={`url(#${wrench})`} />
          <rect x="57" y="78" width="6" height="70" rx="3" fill={W.steelDeep} opacity="0.3" />
          <path
            d="M51.5 38 V48 C51.5 52.6 55.4 55.6 60 55.6 C64.6 55.6 68.5 52.6 68.5 48 V38 C75.6 41.4 78.6 51 74.6 59 C71.6 64.6 67 67 65 70 H55 C53 67 48.4 64.6 45.4 59 C41.4 51 44.4 41.4 51.5 38 Z"
            fill={`url(#${wrench})`}
            stroke={W.steelDeep}
            strokeWidth="0.8"
          />
          <circle cx="60" cy="164" r="11" fill={`url(#${wrench})`} stroke={W.steelDeep} strokeWidth="0.8" />
          <circle
            cx="60"
            cy="164"
            r="5.5"
            fill={lighter(W.wood, 25)}
            stroke={W.steelDeep}
            strokeWidth="0.8"
          />
        </g>
        {/* The hard hat on the bench. */}
        <ellipse cx="114" cy="168" rx="52" ry="5" fill={W.inkBrown} opacity="0.25" />
        <g transform="translate(112 160) scale(0.98)">
          <HardHat />
        </g>
        {/* Three carnations lying on the bench, tied with a tricolour ribbon. */}
        <ellipse cx="196" cy="170" rx="40" ry="4" fill={W.inkBrown} opacity="0.22" />
        <g fill="none" strokeLinecap="round">
          <path d="M148 172 C166 166 184 156 198 140" stroke={W.leafDeep} strokeWidth="2.4" />
          <path d="M150 174 C170 170 194 162 214 152" stroke={W.leaf} strokeWidth="2.4" />
          <path d="M152 170 C168 160 180 146 186 128" stroke={W.leaf} strokeWidth="2.4" />
          <path d="M170 166 C174 160 180 158 186 158" stroke={W.leaf} strokeWidth="1.6" />
        </g>
        <g transform="translate(188 124) rotate(30) scale(1.25)">
          <Carnation id={flowers} />
        </g>
        <g transform="translate(204 136) rotate(48) scale(1.35)">
          <Carnation id={flowers} />
        </g>
        <g transform="translate(222 150) rotate(64) scale(1.2)">
          <Carnation id={flowers} />
        </g>
        <g transform="translate(166 164) rotate(-24)">
          <rect x="-3" y="-7" width="2.4" height="14" fill={TRI.green} />
          <rect x="-0.6" y="-7" width="2.4" height="14" fill={TRI.white} />
          <rect x="1.8" y="-7" width="2.4" height="14" fill={TRI.red} />
          <path d="M0 -2 C-8 -12 -14 -6 -8 -1 Z M2 -2 C8 -12 14 -6 8 -1 Z" fill={TRI.red} />
          <path d="M-1 1 L-6 12 L-3 11 L-2 14 Z M2 1 L5 13 L6.5 10.5 L9 11.5 Z" fill={TRI.green} />
          <circle cx="1" cy="-1" r="2.4" fill={TRI.white} stroke={TRI.whiteShade} strokeWidth="0.5" />
        </g>
        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={W.yellow}
              className="labour-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** The hard hat, for the piggy bank and friends. */
function Topper() {
  return (
    <g transform="translate(0 2) scale(0.28)">
      <HardHat />
    </g>
  )
}

function Particles() {
  return <Petals items={BOX_PETALS} />
}

/** Diagonal stripes, 18px apart so a sliding bar loops seamlessly: hazard tape for your own choice. */
const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`
const sheen = (light: string, deep: string) => `linear-gradient(180deg, ${light}, ${deep})`

export const labourDayLook: Look = {
  id: "labour-day",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: GEAR,
  colors: {
    light: W.carnationLight,
    main: W.carnation,
    deep: W.carnationDeep,
    accent: W.yellow,
    accentDeep: W.amber,
    accentInk: W.inkBrown,
    ink: W.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      // A shade deeper than the carnation, so the small white names read well.
      { fill: "oklch(50% 0.19 25)", text: "white" },
      { fill: W.cream, text: W.carnationDeep },
      { fill: W.denim, text: "white" },
      { fill: W.denimLight, text: W.denimDeep },
      { fill: W.maroon, text: W.cream },
      { fill: "oklch(87% 0.06 40)", text: W.maroon },
    ],
    mine: { fill: W.yellow, text: W.inkBrown },
    rim: W.maroon,
    seam: W.cream,
    bulbs: [W.bulb, W.yellow, "white", W.carnationLight],
  },
  confetti: [W.carnation, W.yellow, W.denim, W.cream, TRI.green, TRI.white, TRI.red, W.carnationLight],
  bars: {
    mine: stripes(W.yellow, "oklch(30% 0.02 60)"),
    other: stripes(W.denimLight, "oklch(91% 0.03 245)"),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen("oklch(55% 0.19 24)", W.carnationDeep), text: "white" },
    weak: { fill: sheen("oklch(58% 0.13 256)", W.denimDeep), text: "white" },
    mine: { fill: sheen(W.yellowLight, W.yellow), text: W.inkBrown },
    cap: null,
  },
  podium: [
    { fill: sheen(W.yellowLight, W.amber), text: W.inkBrown },
    { fill: sheen("oklch(55% 0.19 24)", W.carnationDeep), text: "white" },
    { fill: sheen("oklch(58% 0.13 256)", W.denimDeep), text: "white" },
  ],
  Hero,
  Topper,
  Particles,
}
