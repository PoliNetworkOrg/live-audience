import type { CSSProperties } from "react"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./lessons-start.css"

/**
 * Inizio lezioni, the first days of the academic year at the Politecnico (September and late
 * February): a bright morning over the campus at Leonardo. A clear sky, paper planes folded from
 * squared paper gliding across, and along the bottom an old university building with its portico,
 * plane trees in the piazza and an orange tram rolling past under its wire; highlighter confetti in
 * the boxes. On the waiting screen everything for the first lecture: a backpack, a squared notebook,
 * an engineering calculator, a pencil and an espresso. Tram orange as the main colour, highlighter
 * yellow as the accent: energetic and welcoming.
 *
 * Nothing here copies the Politecnico's own marks: the building is a generic neoclassical portico.
 * PoliNetwork's part: the logo on the tram's side, like a sticker, and on the backpack's front
 * pocket as a patch; the notebook's cover in PoliNetwork blue with the network on it.
 */

const L = {
  // The sky: a clear morning, warmer towards the ground…
  skyTop: "oklch(86% 0.07 235)",
  sky: "oklch(92% 0.045 225)",
  skyLow: "oklch(96% 0.03 85)",
  // …the old building's stucco and stone, the far roofs…
  stucco: "oklch(88% 0.045 80)",
  stuccoShade: "oklch(76% 0.05 70)",
  stone: "oklch(94% 0.02 85)",
  roof: "oklch(62% 0.09 40)",
  far: "oklch(84% 0.03 240)",
  window: "oklch(48% 0.04 240)",
  // …plane trees and the piazza…
  leafLight: "oklch(80% 0.13 125)",
  leaf: "oklch(64% 0.13 135)",
  leafDeep: "oklch(46% 0.1 145)",
  bark: "oklch(70% 0.04 90)",
  barkPatch: "oklch(85% 0.04 95)",
  paving: "oklch(80% 0.02 70)",
  rail: "oklch(55% 0.01 250)",
  // …tram orange…
  orangeLight: "oklch(80% 0.13 62)",
  orange: "oklch(70% 0.17 52)",
  orangeDeep: "oklch(55% 0.16 42)",
  cream: "oklch(95% 0.035 85)",
  // …highlighters, slate and paper.
  yellow: "oklch(92% 0.17 105)",
  yellowDeep: "oklch(80% 0.16 95)",
  pink: "oklch(78% 0.14 350)",
  green: "oklch(86% 0.16 145)",
  aqua: "oklch(84% 0.1 210)",
  slate: "oklch(36% 0.03 255)",
  slateDeep: "oklch(26% 0.025 255)",
  paper: "oklch(98.5% 0.006 90)",
  grid: "oklch(82% 0.05 240)",
  ink: "oklch(30% 0.05 250)",
  white: "oklch(100% 0 0)",
}

const r1 = (value: number) => Math.round(value * 10) / 10

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** A paper plane in the 0 0 20 20 box, flying up to the right. */
const PLANE = "M0.6 10.4 L19.4 2.6 L8.8 12.6 Z M8.8 12.6 L19.4 2.6 L12.2 17.4 Z M8.8 12.6 L9.6 17 L11 14.6 Z"

// ---- paper planes -------------------------------------------------------------------------------

/** A paper plane folded from squared paper, flying right, about 40 wide. */
function Plane() {
  const id = useSvgId("plane")
  return (
    <svg aria-hidden viewBox="-2 -2 44 26" className="block w-full" overflow="visible">
      <defs>
        <pattern id={`${id}-sq`} width="2.4" height="2.4" patternUnits="userSpaceOnUse">
          <rect width="2.4" height="2.4" fill={L.paper} />
          <path d="M0 0 H2.4 M0 0 V2.4" stroke={L.grid} strokeWidth="0.18" />
        </pattern>
      </defs>
      <path d="M1 12 L40 0 L17 14.6 Z" fill={`url(#${id}-sq)`} />
      <path d="M17 14.6 L40 0 L24 22 Z" fill={mix(L.paper, L.grid, 70)} />
      <path d="M17 14.6 L18.6 21 L21.4 17.6 Z" fill={L.stuccoShade} />
      <path d="M1 12 L40 0 L17 14.6 Z" fill="none" stroke={L.grid} strokeWidth="0.4" strokeLinejoin="round" />
    </svg>
  )
}

const PLANES = [
  { top: "22%", width: 44, duration: 19, delay: -4, rise: "-14svh" },
  { top: "44%", width: 32, duration: 24, delay: -15, rise: "-10svh" },
  { top: "64%", width: 38, duration: 21, delay: -9, rise: "-18svh" },
]

// ---- the campus ---------------------------------------------------------------------------------

/** Plane tree canopies: clusters of soft round masses, lit from the top left. */
function Canopy({ id, x, y, r }: { id: string; x: number; y: number; r: number }) {
  const blobs = [
    { dx: 0, dy: 0, k: 1 },
    { dx: -0.7, dy: 0.25, k: 0.72 },
    { dx: 0.72, dy: 0.2, k: 0.74 },
    { dx: -0.35, dy: -0.5, k: 0.66 },
    { dx: 0.4, dy: -0.48, k: 0.62 },
    { dx: 0, dy: 0.5, k: 0.7 },
  ]
  return (
    <g>
      {blobs.map((blob) => (
        <circle
          key={`${blob.dx}-${blob.dy}`}
          cx={r1(x + blob.dx * r)}
          cy={r1(y + blob.dy * r)}
          r={r1(blob.k * r)}
          fill={`url(#${id}-canopy)`}
        />
      ))}
      {/* Lighter leaves where the sun catches the top left. */}
      <circle cx={r1(x - 0.4 * r)} cy={r1(y - 0.45 * r)} r={r1(0.34 * r)} fill={L.leafLight} opacity="0.55" />
      <circle cx={r1(x + 0.1 * r)} cy={r1(y - 0.7 * r)} r={r1(0.22 * r)} fill={L.leafLight} opacity="0.45" />
    </g>
  )
}

/** A plane tree: a trunk with its camouflage bark, a canopy on top. */
function PlaneTree({ id, x, base, h, r }: { id: string; x: number; base: number; h: number; r: number }) {
  return (
    <g>
      <path
        d={`M${x - 5} ${base} C${x - 4} ${base - h * 0.5} ${x - 3} ${base - h * 0.7} ${x - 8} ${base - h} M${x + 4} ${base} C${x + 3} ${base - h * 0.5} ${x + 2} ${base - h * 0.7} ${x + 9} ${base - h}`}
        stroke={L.bark}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path d={`M${x - 6} ${base} H${x + 6} L${x + 3} ${base - h * 0.75} H${x - 3} Z`} fill={L.bark} />
      <g fill={L.barkPatch}>
        <ellipse cx={x - 1.5} cy={base - h * 0.2} rx="2" ry="3" />
        <ellipse cx={x + 2} cy={base - h * 0.45} rx="1.6" ry="2.6" />
        <ellipse cx={x - 1} cy={base - h * 0.62} rx="1.4" ry="2" />
      </g>
      <Canopy id={id} x={x} y={base - h - r * 0.35} r={r} />
    </g>
  )
}

/** Window bays along a wing: arched windows in two rows. */
function windows(x0: number, x1: number, step: number) {
  let d = ""
  for (let x = x0; x <= x1; x += step) {
    d += `M${x} 116 V102 A5 5 0 0 1 ${x + 10} 102 V116 Z M${x} 148 V134 A5 5 0 0 1 ${x + 10} 134 V148 Z `
  }
  return d
}
const WINDOWS = `${windows(136, 226, 22)} ${windows(374, 464, 22)}`

/**
 * The campus along the bottom: far roofs, a long neoclassical building with a portico in the middle,
 * plane trees in the piazza, the paving and the tram rails, the overhead wire. viewBox 0 0 600 200.
 */
function Campus() {
  const id = useSvgId("campus")
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 200"
      preserveAspectRatio="xMidYMax meet"
      className="absolute bottom-0 left-1/2 aspect-[600/200] h-[min(130px,17svh)] -translate-x-1/2"
      overflow="visible"
    >
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={mix(L.stucco, "white", 70)} />
          <stop offset="0.6" stopColor={L.stucco} />
          <stop offset="1" stopColor={L.stuccoShade} />
        </linearGradient>
        <linearGradient id={`${id}-column`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={L.white} />
          <stop offset="0.5" stopColor={L.stone} />
          <stop offset="1" stopColor={L.stuccoShade} />
        </linearGradient>
        <radialGradient id={`${id}-canopy`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={L.leafLight} />
          <stop offset="0.55" stopColor={L.leaf} />
          <stop offset="1" stopColor={L.leafDeep} />
        </radialGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(L.paving, "white", 70)} />
          <stop offset="1" stopColor={L.paving} />
        </linearGradient>
      </defs>
      {/* Far roofs, hazy with the distance. */}
      <path
        d="M-300 120 V96 H-250 V84 H-200 V100 H-140 V78 H-110 V92 H-40 V86 H20 V104 H60 V90 H110 V60 H120 V90 H150 V100 H460 V80 H500 V94 H560 V72 H574 V94 H640 V84 H700 V100 H760 V88 H900 V120 Z"
        fill={L.far}
      />
      {/* The building: wings, the cornice, the windows, then the portico in the middle. */}
      <path d="M110 170 V82 H490 V170 Z" fill={`url(#${id}-wall)`} />
      <path d="M104 76 H496 V86 H104 Z" fill={L.stone} />
      <path d="M104 86 H496" stroke={L.stuccoShade} strokeWidth="1.4" />
      <path d="M110 124 H490" stroke={L.stone} strokeWidth="3" />
      <path d={WINDOWS} fill={L.window} />
      <path d={WINDOWS} fill="none" stroke={L.stone} strokeWidth="1.6" />
      <path d="M244 170 V64 H356 V170 Z" fill={mix(L.stuccoShade, L.window, 70)} />
      <path d="M234 66 L300 36 L366 66 Z" fill={L.stone} />
      <path d="M248 62 L300 40 L352 62 Z" fill={L.stucco} />
      <path d="M234 66 H366 V74 H234 Z" fill={L.stone} />
      {[250, 270, 290, 310, 330, 350].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="74" width="10" height="90" fill={`url(#${id}-column)`} />
          <rect x={x - 7} y="74" width="14" height="4" fill={L.stone} />
          <rect x={x - 7} y="160" width="14" height="5" fill={L.stone} />
        </g>
      ))}
      <path d="M236 164 H364 V172 H236 Z" fill={L.stone} />
      {/* The piazza: paving, the tram rails, a strip of grass. */}
      <path d="M-300 168 H900 V220 H-300 Z" fill={`url(#${id}-ground)`} />
      <path d="M-300 168 H900" stroke="white" strokeWidth="1.2" opacity="0.6" />
      <path d="M-300 189 H900 M-300 196 H900" stroke={L.rail} strokeWidth="1.4" opacity="0.7" />
      {/* Plane trees, big and leafy, in front of the building's ends. */}
      <PlaneTree id={id} x={66} base={176} h={62} r={40} />
      <PlaneTree id={id} x={152} base={174} h={50} r={28} />
      <PlaneTree id={id} x={540} base={176} h={66} r={42} />
      <PlaneTree id={id} x={-40} base={178} h={58} r={38} />
      <PlaneTree id={id} x={640} base={178} h={56} r={36} />
      {/* The overhead wire. */}
      <path d="M-300 118 Q300 124 900 118" stroke={L.slate} strokeWidth="0.8" fill="none" opacity="0.6" />
    </svg>
  )
}

/** Milan's orange tram, side on, the logo on its side as a sticker. viewBox 0 0 170 72. */
function Tram() {
  const id = useSvgId("tram")
  return (
    <svg aria-hidden viewBox="0 0 170 72" className="block w-full" overflow="visible">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.orangeLight} />
          <stop offset="0.5" stopColor={L.orange} />
          <stop offset="1" stopColor={L.orangeDeep} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(L.sky, "white", 50)} />
          <stop offset="1" stopColor={L.window} />
        </linearGradient>
      </defs>
      {/* The pantograph reaching up to the wire. */}
      <path
        d="M78 14 L90 2 L102 14 M84 2 H96"
        stroke={L.slate}
        strokeWidth="1.4"
        fill="none"
        strokeLinejoin="round"
      />
      {/* Roof, body, the cream band and the windows. */}
      <path d="M8 16 C8 12 12 10 18 10 H152 C158 10 162 12 162 16 Z" fill={L.slate} />
      <path
        d="M4 20 C4 17 7 15 12 15 H158 C163 15 166 17 166 20 V60 C166 63 164 64 161 64 H9 C6 64 4 63 4 60 Z"
        fill={`url(#${id}-body)`}
      />
      <path d="M4 22 H166 V40 H4 Z" fill={L.cream} />
      {[12, 34, 56, 98, 120, 142].map((x) => (
        <rect key={x} x={x} y="24" width="17" height="14" rx="1.6" fill={`url(#${id}-glass)`} />
      ))}
      {/* The doors. */}
      <rect x="77" y="24" width="16" height="38" rx="1.2" fill={L.orangeDeep} />
      <rect x="79" y="26" width="5.4" height="16" fill={`url(#${id}-glass)`} />
      <rect x="85.6" y="26" width="5.4" height="16" fill={`url(#${id}-glass)`} />
      <path d="M4 44 H166" stroke={L.orangeDeep} strokeWidth="1" opacity="0.6" />
      <path d="M6 18 H164" stroke="white" strokeWidth="1.2" opacity="0.5" />
      {/* PoliNetwork's sticker on its side. */}
      <PnLogo x={130} y={52} size={14} />
      <PnLogo x={36} y={52} size={14} />
      {/* The bogies and wheels. */}
      <rect x="14" y="62" width="34" height="5" rx="2" fill={L.slateDeep} />
      <rect x="122" y="62" width="34" height="5" rx="2" fill={L.slateDeep} />
      {[20, 42, 128, 150].map((x) => (
        <circle key={x} cx={x} cy="67" r="4.4" fill={L.slate} stroke={L.slateDeep} strokeWidth="1.2" />
      ))}
      {/* The headlight. */}
      <circle cx="9" cy="52" r="2.2" fill={L.yellow} />
    </svg>
  )
}

// ---- highlighter confetti ----------------------------------------------------------------------

const PIECES = [
  { d: "M-3.6 -1.4 H3.6 V1.4 H-3.6 Z", fill: L.yellow },
  { d: "M-3.6 -1.4 H3.6 V1.4 H-3.6 Z", fill: L.pink },
  { d: "M-3.6 -1.4 H3.6 V1.4 H-3.6 Z", fill: L.green },
  { d: "M-2.6 -2.6 H2.6 V2.6 H-2.6 Z", fill: L.aqua },
  { d: "M0 -3 A3 3 0 1 1 0 3 A3 3 0 1 1 0 -3 Z", fill: L.orange },
  { d: "M-2.6 -2.6 H2.6 V2.6 H-2.6 Z", fill: PN.blue },
]

function confetti(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      piece: Math.floor(scatter(i, salt + 5) * PIECES.length),
      left: r1(scatter(i, salt) * 100),
      size: ([8, 10, 12][layer] as number) + Math.round(scatter(i, salt + 1) * 3),
      opacity: [0.6, 0.8, 1][layer] as number,
      duration: r1(([20, 16, 12][layer] as number) + scatter(i, salt + 2) * 6),
      delay: r1(-scatter(i, salt + 3) * 24),
      drift: Math.round((scatter(i, salt + 4) - 0.5) * 80),
      spin: `${Math.round(360 + scatter(i, salt + 6) * 540) * (i % 2 ? 1 : -1)}deg`,
      fall,
    }
  })
}

const BOX_CONFETTI = confetti(12, 13, "17rem")

function ConfettiFall({ items }: { items: ReturnType<typeof confetti> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((bit, i) => {
        const piece = PIECES[bit.piece] as (typeof PIECES)[number]
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
            key={i}
            className="lezioni-fall absolute -top-4 block"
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

// ---- the scene ---------------------------------------------------------------------------------

/** Soft morning clouds. */
const CLOUDS = [
  { left: "6%", top: "15%", width: 120, delay: 0, duration: 60 },
  { left: "58%", top: "30%", width: 90, delay: -20, duration: 75 },
  { left: "30%", top: "52%", width: 70, delay: -40, duration: 90 },
]

function Cloud() {
  return (
    <svg aria-hidden viewBox="0 0 100 40" className="block w-full">
      <path
        d="M8 34 C0 34 0 24 8 23 C8 14 20 10 27 16 C31 6 48 4 54 14 C60 8 74 10 74 20 C84 18 94 24 90 34 Z"
        fill="white"
        opacity="0.85"
      />
    </svg>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: L.skyLow }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(30rem 22rem at 10% 4%, ${mix(L.white, "transparent", 70)}, transparent 70%), linear-gradient(to bottom, ${L.skyTop} 0%, ${L.sky} 40%, ${L.skyLow} 80%)`,
        }}
      >
        {CLOUDS.map((cloud) => (
          <div
            key={cloud.left}
            className="lezioni-cloud absolute"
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
        {PLANES.map((plane) => (
          <div
            key={plane.top}
            className="lezioni-plane absolute left-0"
            style={
              {
                top: plane.top,
                width: plane.width,
                animationDuration: `${plane.duration}s`,
                animationDelay: `${plane.delay}s`,
                "--rise": plane.rise,
              } as CSSProperties
            }
          >
            <Plane />
          </div>
        ))}
        <Campus />
        {/* The tram rolls along the rails, under the wire. */}
        <div className="lezioni-tram absolute bottom-[min(4px,0.55svh)] left-[46%] w-[min(104px,13.6svh)]">
          <Tram />
        </div>
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

/** The backpack: a rounded body, the top handle, the front pocket with its zip and the patch. */
function Backpack({ id }: { id: string }) {
  return (
    <g>
      {/* Shoulder strap behind, the handle on top. */}
      <path
        d="M-30 -44 C-46 -30 -48 20 -40 56"
        stroke={L.orangeDeep}
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-10 -66 C-10 -80 10 -80 10 -66"
        stroke={L.slate}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-38 -30 C-38 -58 -22 -68 0 -68 C22 -68 38 -58 38 -30 V54 C38 62 32 66 24 66 H-24 C-32 66 -38 62 -38 54 Z"
        fill={`url(#${id}-pack)`}
      />
      {/* The zip round the top. */}
      <path
        d="M-34 -30 C-34 -54 -20 -63 0 -63 C20 -63 34 -54 34 -30"
        stroke={L.orangeDeep}
        strokeWidth="1.4"
        fill="none"
        strokeDasharray="2 1.4"
      />
      <path
        d="M-30 -44 C-26 -56 -14 -62 -2 -62"
        stroke="white"
        strokeWidth="2.4"
        fill="none"
        opacity="0.45"
        strokeLinecap="round"
      />
      {/* The front pocket. */}
      <path
        d="M-28 6 C-28 -2 -22 -6 -14 -6 H14 C22 -6 28 -2 28 6 V48 C28 54 24 58 18 58 H-18 C-24 58 -28 54 -28 48 Z"
        fill={`url(#${id}-pocket)`}
      />
      <path
        d="M-24 4 C-24 -1 -20 -2 -14 -2 H14 C20 -2 24 -1 24 4"
        stroke={L.slate}
        strokeWidth="1.4"
        fill="none"
      />
      <path d="M14 -2 V8" stroke={L.slate} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="12.4" y="8" width="3.2" height="6" rx="1" fill={L.yellow} />
      {/* PoliNetwork's patch, stitched on. */}
      <PnLogo x={-4} y={26} size={26} />
      <circle
        cx="-4"
        cy="26"
        r="14.2"
        fill="none"
        stroke={PN.navy}
        strokeWidth="0.6"
        strokeDasharray="1.4 1"
      />
    </g>
  )
}

/** A spiral notebook standing on end: PoliNetwork-blue cover with the network, squared pages. */
function Notebook({ id }: { id: string }) {
  return (
    <g>
      <rect x="-4" y="-2" width="52" height="74" rx="2" fill={L.paper} />
      <path d="M-4 4 H48 M-4 10 H48 M-4 16 H48" stroke={L.grid} strokeWidth="0.4" />
      <rect x="-6" y="-6" width="52" height="74" rx="3" fill={`url(#${id}-cover)`} />
      <PnLogo x={22} y={28} size={30} disc={PN.blue} ring={null} rim={null} />
      <path d="M2 54 H38" stroke={L.yellow} strokeWidth="5" opacity="0.9" />
      {[2, 10, 18, 26, 34, 42, 50, 58].map((y) => (
        <path
          key={y}
          d={`M-9 ${y} C-12 ${y} -12 ${y + 4} -9 ${y + 4} H-3`}
          stroke={L.slate}
          strokeWidth="1.4"
          fill="none"
        />
      ))}
    </g>
  )
}

/** An engineering calculator: slate body, a screen, rows of keys. */
function Calculator({ id }: { id: string }) {
  const keys: { x: number; y: number; fill: string }[] = []
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 5; col++) {
      keys.push({
        x: 3 + col * 6.4,
        y: 26 + row * 7.4,
        fill: row >= 4 && col === 4 ? L.orange : row === 0 ? L.slate : L.slateDeep,
      })
    }
  }
  return (
    <g>
      <rect x="0" y="0" width="38" height="74" rx="4" fill={`url(#${id}-calc)`} />
      <rect x="3.6" y="4" width="30.8" height="14" rx="1.6" fill={mix(L.green, L.slate, 40)} />
      <path
        d="M6 9 H24 M6 13.6 H30"
        stroke={L.slateDeep}
        strokeWidth="1.6"
        opacity="0.45"
        strokeLinecap="round"
      />
      {keys.map((key) => (
        <rect key={`${key.x}-${key.y}`} x={key.x} y={key.y} width="5" height="5" rx="1.2" fill={key.fill} />
      ))}
      <path d="M3 2.4 H35" stroke="white" strokeWidth="0.8" opacity="0.35" />
    </g>
  )
}

/** An espresso on its saucer, steaming. */
function Espresso({ id }: { id: string }) {
  return (
    <g>
      {["M-4 -20 C-8 -26 0 -30 -4 -36 C-7 -40 -2 -44 -4 -48", "M4 -20 C1 -25 8 -30 4 -36"].map((d, i) => (
        <path
          key={d}
          d={d}
          stroke={L.white}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          className="lezioni-steam"
          style={{ animationDelay: `${i * -1.4}s` }}
        />
      ))}
      <ellipse cx="0" cy="2" rx="22" ry="5.4" fill={L.stuccoShade} />
      <ellipse cx="0" cy="0.6" rx="21" ry="4.6" fill={L.white} />
      <path d="M12 -14 C20 -15 20 -5 11 -5" stroke={L.white} strokeWidth="3" fill="none" />
      <path d="M-13 -18 H13 L10 -2 C9 1 -9 1 -10 -2 Z" fill={`url(#${id}-cup)`} />
      <ellipse cx="0" cy="-18" rx="13" ry="3" fill={L.stuccoShade} />
      <ellipse cx="0" cy="-17.6" rx="11.4" ry="2.3" fill="oklch(42% 0.07 50)" />
      <path d="M-9 -14 L-7 -4" stroke="white" strokeWidth="1.6" opacity="0.6" strokeLinecap="round" />
    </g>
  )
}

/** Paper planes in the waiting picture, gliding up and away (in the drawing's units, 260 × 200). */
const HERO_PLANES = [
  { x: 24, y: 30, width: 34, delay: -2, duration: 9 },
  { x: 182, y: 8, width: 26, delay: -6, duration: 11 },
]

function Hero() {
  const id = useSvgId("lezioni")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 200" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={`${id}-halo`} cx="0.5" cy="0.45" r="0.5">
            <stop offset="0" stopColor={L.white} />
            <stop offset="0.55" stopColor={mix(L.sky, L.white, 50)} />
            <stop offset="1" stopColor={L.sky} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-pack`} x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor={L.orangeLight} />
            <stop offset="0.5" stopColor={L.orange} />
            <stop offset="1" stopColor={L.orangeDeep} />
          </linearGradient>
          <linearGradient id={`${id}-pocket`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={L.orange} />
            <stop offset="1" stopColor={L.orangeDeep} />
          </linearGradient>
          <linearGradient id={`${id}-cover`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mix(PN.blue, "white", 80)} />
            <stop offset="1" stopColor={PN.navy} />
          </linearGradient>
          <linearGradient id={`${id}-calc`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={mix(L.slate, "white", 75)} />
            <stop offset="1" stopColor={L.slateDeep} />
          </linearGradient>
          <linearGradient id={`${id}-cup`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={L.white} />
            <stop offset="1" stopColor={L.stone} />
          </linearGradient>
          <radialGradient id={`${id}-floor`}>
            <stop offset="0" stopColor={L.ink} stopOpacity="0.22" />
            <stop offset="1" stopColor={L.ink} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="130" cy="100" r="104" fill={`url(#${id}-halo)`} />
        <ellipse cx="130" cy="190" rx="110" ry="8" fill={`url(#${id}-floor)`} />
        {/* The notebook leaning at the back on the left. */}
        <g transform="translate(46 112) rotate(-12)">
          <Notebook id={id} />
        </g>
        {/* The backpack in the middle. */}
        <g transform="translate(128 120)">
          <Backpack id={id} />
        </g>
        {/* The calculator leaning on it from the right. */}
        <g transform="translate(166 108) rotate(14)">
          <Calculator id={id} />
        </g>
        {/* A pencil and a highlighter lying in front. */}
        <g transform="translate(40 184) rotate(-8)">
          <rect x="0" y="-3" width="56" height="6" fill={L.yellowDeep} />
          <path d="M56 -3 L66 0 L56 3 Z" fill={L.stucco} />
          <path d="M63 -1 L66 0 L63 1 Z" fill={L.slate} />
          <rect x="-6" y="-3" width="6" height="6" rx="1" fill={L.pink} />
          <path d="M0 -1.4 H56" stroke="white" strokeWidth="1" opacity="0.5" />
        </g>
        {/* The espresso, on the right. */}
        <g transform="translate(222 184)">
          <Espresso id={id} />
        </g>
      </svg>
      {HERO_PLANES.map((plane) => (
        <div
          key={plane.x}
          className="lezioni-glide absolute"
          style={{
            left: `${r1((plane.x / 260) * 100)}%`,
            top: `${r1((plane.y / 200) * 100)}%`,
            width: plane.width,
            animationDelay: `${plane.delay}s`,
            animationDuration: `${plane.duration}s`,
          }}
        >
          <Plane />
        </div>
      ))}
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A cap in tram orange with a PoliNetwork-blue button: for the piggy bank and friends. */
function Topper() {
  const id = useSvgId("lezioni-cap")
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={L.orangeLight} />
          <stop offset="0.6" stopColor={L.orange} />
          <stop offset="1" stopColor={L.orangeDeep} />
        </radialGradient>
      </defs>
      <path d="M4 2.6 C10 1 18 1.6 21 4.4 C16 6.4 8 6 3 4.6 Z" fill={L.orangeDeep} />
      <path d="M-13 3 C-14 -8 -6 -12 0 -12 C8 -12 14 -7 13 3 C6 4.6 -6 4.6 -13 3 Z" fill={`url(#${id})`} />
      <path
        d="M0 -12 C-2 -6 -2 0 -1 3.8 M0 -12 C6 -8 8 -2 8 3.6"
        stroke={L.orangeDeep}
        strokeWidth="0.7"
        fill="none"
        opacity="0.6"
      />
      <circle cx="0" cy="-12" r="1.6" fill={PN.blue} />
      <path
        d="M-9 -6 C-7 -9 -4 -10 -1 -10.4"
        stroke="white"
        strokeWidth="1.2"
        fill="none"
        opacity="0.5"
        strokeLinecap="round"
      />
    </g>
  )
}

function Particles() {
  return <ConfettiFall items={BOX_CONFETTI} />
}

const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const lessonsStartLook: Look = {
  id: "lessons-start",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: PLANE,
  colors: {
    light: L.orangeLight,
    main: L.orange,
    deep: L.orangeDeep,
    accent: L.yellow,
    accentDeep: L.yellowDeep,
    accentInk: L.ink,
    ink: "oklch(42% 0.12 255)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: PN.blue, text: L.white },
      { fill: L.yellow, text: L.ink },
      { fill: L.orangeDeep, text: L.white },
      { fill: L.aqua, text: L.ink },
      { fill: L.slate, text: L.white },
      { fill: L.orangeLight, text: L.ink },
    ],
    mine: { fill: L.green, text: L.ink },
    rim: L.slateDeep,
    seam: L.white,
    bulbs: [L.yellow, L.white, L.pink, L.green],
  },
  confetti: [L.yellow, L.pink, L.green, L.aqua, L.orange, PN.blue, L.white],
  bars: {
    mine: sheen(L.orange, L.orangeDeep),
    other: sheen(mix(L.yellow, "white", 60), L.yellow),
    moving: false,
  },
  words: {
    kind: "free",
    inks: [PN.blue, L.orangeDeep, L.slate, "oklch(52% 0.15 350)", "oklch(48% 0.12 160)", PN.navy],
    highlight: mix(L.yellow, "transparent", 75),
  },
  podium: [
    { fill: sheen(mix(L.yellow, "white", 50), L.yellowDeep), text: L.ink },
    { fill: sheen(mix(L.aqua, "white", 50), L.aqua), text: L.ink },
    { fill: sheen(L.orangeLight, L.orange), text: L.ink },
  ],
  Hero,
  Topper,
  Particles,
}
