import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./immacolata.css"

/**
 * Sant'Ambrogio and the Immacolata, 6–9 December in Milan: a cold, clear evening at the blue hour,
 * the sky still amber over the Castello Sforzesco and its Filarete tower. In front of the castle the
 * wooden stalls of the Oh bej! Oh bej! market under striped awnings and strings of warm bulbs, a man's
 * brazier roasting chestnuts in a curl of smoke and sparks; and a fir that people are decorating for
 * the Immacolata, the ladder still against it, the lights half wound, the star waiting in the box.
 * Castello brick and roasted chestnut, with copper and lamplight as the accent. PoliNetwork's
 * touches: glass baubles that are the logo on the fir, one stall's round painted sign and a blue
 * knitted scarf with the network for sale on its counter, and the blue-and-white awning in the row.
 */

const M = {
  // The sky at the blue hour…
  skyTop: "oklch(23% 0.06 278)",
  sky: "oklch(33% 0.08 292)",
  dusk: "oklch(52% 0.09 335)",
  horizon: "oklch(76% 0.11 58)",
  haze: "oklch(86% 0.07 75)",
  lavender: "oklch(78% 0.06 300)",
  // …the Castello's brick…
  brickLight: "oklch(64% 0.12 40)",
  brick: "oklch(53% 0.14 35)",
  brickDeep: "oklch(38% 0.11 30)",
  castle: "oklch(34% 0.07 15)",
  castleLight: "oklch(44% 0.08 25)",
  castleDeep: "oklch(25% 0.05 300)",
  // …chestnuts and wood…
  chestnutLight: "oklch(56% 0.1 52)",
  chestnut: "oklch(42% 0.09 42)",
  chestnutDeep: "oklch(28% 0.06 38)",
  flesh: "oklch(90% 0.06 85)",
  wood: "oklch(62% 0.09 62)",
  woodLight: "oklch(74% 0.08 70)",
  woodDeep: "oklch(42% 0.07 50)",
  card: "oklch(72% 0.08 70)",
  cardDeep: "oklch(58% 0.08 62)",
  // …lamplight and copper…
  flame: "oklch(97% 0.05 95)",
  lampLight: "oklch(94% 0.08 88)",
  lamp: "oklch(85% 0.14 78)",
  ember: "oklch(72% 0.18 48)",
  blaze: "oklch(60% 0.2 33)",
  copperLight: "oklch(86% 0.08 68)",
  copper: "oklch(70% 0.13 55)",
  copperDeep: "oklch(50% 0.11 45)",
  // …the fir, iron, stone and cloth.
  pineLight: "oklch(58% 0.1 152)",
  pine: "oklch(44% 0.09 160)",
  pineDeep: "oklch(29% 0.06 172)",
  iron: "oklch(25% 0.012 260)",
  ironLight: "oklch(44% 0.015 260)",
  granite: "oklch(40% 0.025 285)",
  graniteLight: "oklch(56% 0.03 290)",
  graniteDeep: "oklch(27% 0.025 285)",
  cream: "oklch(96% 0.025 82)",
  creamDeep: "oklch(84% 0.04 75)",
  red: "oklch(52% 0.19 27)",
  redLight: "oklch(66% 0.17 27)",
  ink: "oklch(30% 0.07 30)",
  white: "oklch(99.5% 0.004 90)",
}

/** A chestnut, its tuft at the top, plump and flat at the bottom: the theme's symbol (0 0 20 20). */
const CHESTNUT =
  "M9.2 1.8 L10 0 L10.8 1.8 C12.2 3.2 13.6 4 15 5.1 C17.8 7.3 19.2 10.4 18.8 13.6 C18.4 17 15.4 19.2 10 19.2 C4.6 19.2 1.6 17 1.2 13.6 C0.8 10.4 2.2 7.3 5 5.1 C6.4 4 7.8 3.2 9.2 1.8 Z"

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const r1 = (value: number) => Math.round(value * 10) / 10

/** A row of swallowtail merlons, the Ghibelline battlements of the Castello, standing on y. */
function merlons(x0: number, x1: number, y: number, w = 5, h = 4.4, gap = 2.6) {
  let d = ""
  for (let x = x0; x + w <= x1 + 0.01; x += w + gap) {
    d += `M${r1(x)} ${y} V${r1(y - h)} L${r1(x + w / 2)} ${r1(y - h * 0.5)} L${r1(x + w)} ${r1(y - h)} V${y} Z `
  }
  return d
}

// ---- chestnuts ----------------------------------------------------------------------------------

/** A roasted chestnut centred on (0, 0), `r` its half width, the cross cut open on its flesh. */
function Chestnut({ r, open = true, tilt = 0 }: { r: number; open?: boolean; tilt?: number }) {
  const id = useSvgId("imma-nut")
  const s = r / 9
  return (
    <g transform={`rotate(${tilt}) scale(${r1(s * 100) / 100}) translate(-10 -10)`}>
      <defs>
        <radialGradient id={id} cx="0.34" cy="0.3" r="0.8">
          <stop offset="0" stopColor={M.chestnutLight} />
          <stop offset="0.55" stopColor={M.chestnut} />
          <stop offset="1" stopColor={M.chestnutDeep} />
        </radialGradient>
      </defs>
      <path d={CHESTNUT} fill={`url(#${id})`} />
      <path
        d="M3 15.6 C6 17.6 14 17.6 17 15.6 C16 18.4 13.4 19.2 10 19.2 C6.6 19.2 4 18.4 3 15.6 Z"
        fill={M.creamDeep}
        opacity="0.8"
      />
      {open ? (
        <path
          d="M6.4 6.6 L13.6 12 M13.6 6.6 L6.4 12"
          stroke={M.flesh}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : null}
      <ellipse cx="6.4" cy="8" rx="1.6" ry="2.6" fill="white" opacity="0.28" transform="rotate(30 6.4 8)" />
    </g>
  )
}

// ---- PoliNetwork's bauble -------------------------------------------------------------------------

/** A glass bauble that is the logo, lit from the top left, under a copper cap. Centred on (x, y). */
function PnBauble({ x, y, r }: { x: number; y: number; r: number }) {
  const glass = useSvgId("imma-glass")
  return (
    <g>
      <defs>
        <radialGradient id={glass} cx="0.34" cy="0.28" r="0.85">
          <stop offset="0" stopColor={mix(PN.blue, "white", 50)} />
          <stop offset="0.45" stopColor={PN.blue} />
          <stop offset="1" stopColor={mix(PN.navy, "black", 60)} />
        </radialGradient>
      </defs>
      <PnLogo
        x={x}
        y={y}
        size={2 * r}
        disc={`url(#${glass})`}
        ring={M.cream}
        rim={M.castleDeep}
        dotted={r >= 5}
      />
      <ellipse
        cx={r1(x - r * 0.4)}
        cy={r1(y - r * 0.45)}
        rx={r1(r * 0.28)}
        ry={r1(r * 0.15)}
        fill="white"
        opacity="0.7"
        transform={`rotate(-38 ${r1(x - r * 0.4)} ${r1(y - r * 0.45)})`}
      />
      <rect
        x={r1(x - r * 0.3)}
        y={r1(y - r - r * 0.32)}
        width={r1(r * 0.6)}
        height={r1(r * 0.4)}
        rx="0.4"
        fill={M.copper}
      />
    </g>
  )
}

/** A plain glass bauble in `color`, lit from the top left, centred on (x, y). */
function Bauble({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  const id = useSvgId("imma-bauble")
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.34" cy="0.3" r="0.8">
          <stop offset="0" stopColor={mix(color, "white", 45)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={mix(color, "black", 55)} />
        </radialGradient>
      </defs>
      <rect
        x={r1(x - r * 0.3)}
        y={r1(y - r - r * 0.3)}
        width={r1(r * 0.6)}
        height={r1(r * 0.4)}
        rx="0.3"
        fill={M.copperDeep}
      />
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
      <ellipse
        cx={r1(x - r * 0.35)}
        cy={r1(y - r * 0.4)}
        rx={r1(r * 0.3)}
        ry={r1(r * 0.18)}
        fill="white"
        opacity="0.65"
      />
    </g>
  )
}

// ---- the fir being decorated ----------------------------------------------------------------------

/** The fir's layers, top first (viewBox 0 0 120 176): where each starts, ends, and its half width. */
const TIERS = [
  { top: 10, bottom: 50, half: 18 },
  { top: 30, bottom: 80, half: 29 },
  { top: 54, bottom: 112, half: 40 },
  { top: 82, bottom: 148, half: 52 },
]

/** A layer: concave sides, its lower edge a fringe of branch tips drooping in soft points. */
function tierPath({ top, bottom, half }: (typeof TIERS)[number]) {
  const h = bottom - top
  const tips = Math.max(3, Math.round(half / 7))
  const step = (2 * half) / tips
  let d = `M60 ${top} C${r1(60 + half * 0.2)} ${r1(top + h * 0.45)} ${r1(60 + half * 0.6)} ${r1(top + h * 0.85)} ${60 + half} ${bottom}`
  for (let i = 0; i < tips; i++) {
    const from = 60 + half - i * step
    const lift = i === 0 || i === tips - 1 ? 3 : 5
    d += ` Q${r1(from - step * 0.25)} ${r1(bottom - lift)} ${r1(from - step * 0.5)} ${r1(bottom - lift + 1)}`
    d += ` Q${r1(from - step * 0.75)} ${r1(bottom - lift)} ${r1(from - step)} ${bottom + (i % 2) * 2}`
  }
  d += ` C${r1(60 - half * 0.6)} ${r1(top + h * 0.85)} ${r1(60 - half * 0.2)} ${r1(top + h * 0.45)} 60 ${top} Z`
  return d
}
const TIER_PATHS = TIERS.map(tierPath)

/** Baubles hung so far: only on the lower layers; the top is still bare. */
const HUNG: { x: number; y: number; r: number; kind: "pn" | "red" | "copper" | "cream" }[] = [
  { x: 44, y: 76, r: 3.4, kind: "copper" },
  { x: 74, y: 98, r: 5.2, kind: "pn" },
  { x: 38, y: 104, r: 4, kind: "red" },
  { x: 58, y: 110, r: 3.2, kind: "cream" },
  { x: 92, y: 110, r: 3.6, kind: "copper" },
  { x: 24, y: 138, r: 4.2, kind: "copper" },
  { x: 48, y: 134, r: 6, kind: "pn" },
  { x: 72, y: 142, r: 4, kind: "red" },
  { x: 98, y: 140, r: 4.4, kind: "cream" },
]

/** The light string, wound round the lower half and left hanging, its loose end in the box. */
const LIGHT_STRING =
  "M18 146 Q60 160 108 140 Q70 124 24 112 Q56 126 96 106 Q70 92 40 84 Q34 120 12 150 Q4 160 6 166"
const LIGHT_BULBS = [
  [30, 150],
  [50, 154],
  [72, 153],
  [94, 146],
  [84, 133],
  [62, 125],
  [40, 118],
  [44, 119],
  [66, 115],
  [86, 108],
  [74, 98],
  [56, 91],
] as const

/** A five-point star, waiting in the box. */
const STAR = "M10 0.6 L12.7 7 L19.6 7.5 L14.3 12 L16 18.8 L10 15.1 L4 18.8 L5.7 12 L0.4 7.5 L7.3 7 Z"

/**
 * viewBox 0 0 120 176, standing on (60, 176): a fir in a wooden tub, half decorated for the
 * Immacolata. A ladder leans on its right; on the left a cardboard box of baubles with the star,
 * and the light string still running down into it. One PoliNetwork bauble, just hung, swings.
 */
function Fir() {
  const needles = useSvgId("imma-needles")
  const shade = useSvgId("imma-shade")
  const tub = useSvgId("imma-tub")
  const glow = useSvgId("imma-bulb")
  const star = useSvgId("imma-star")
  const colors = { red: M.red, copper: M.copper, cream: M.cream }
  return (
    <g>
      <defs>
        <linearGradient id={needles} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor={M.pineLight} />
          <stop offset="0.5" stopColor={M.pine} />
          <stop offset="1" stopColor={M.pineDeep} />
        </linearGradient>
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={M.pineDeep} stopOpacity="0.55" />
          <stop offset="0.35" stopColor={M.pineDeep} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={tub} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={M.woodLight} />
          <stop offset="0.5" stopColor={M.wood} />
          <stop offset="1" stopColor={M.woodDeep} />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={M.lampLight} stopOpacity="0.95" />
          <stop offset="1" stopColor={M.lamp} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={star} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="white" />
          <stop offset="0.4" stopColor={M.lampLight} />
          <stop offset="1" stopColor={M.copper} />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="175" rx="58" ry="3.4" fill={M.graniteDeep} opacity="0.5" />
      {/* Trunk and a wooden tub with copper hoops. */}
      <rect x="56" y="140" width="8" height="20" fill={M.woodDeep} />
      <path d="M42 156 H78 L75 175 H45 Z" fill={`url(#${tub})`} />
      <path d="M42.6 160 H77.4 M44.2 170 H75.8" stroke={M.copperDeep} strokeWidth="1.6" />
      <path d="M50 157 V174 M60 157 V175 M70 157 V174" stroke={M.woodDeep} strokeWidth="0.5" opacity="0.5" />
      {[3, 2, 1, 0].map((index) => (
        <g key={index}>
          <path d={TIER_PATHS[index]} fill={`url(#${needles})`} />
          {index > 0 && <path d={TIER_PATHS[index]} fill={`url(#${shade})`} />}
          <path
            d={TIER_PATHS[index]}
            fill="none"
            stroke={M.pineLight}
            strokeWidth="0.8"
            strokeDasharray="1.2 3.4"
            opacity="0.55"
          />
        </g>
      ))}
      {/* The light string, and its bulbs glowing in two turns. */}
      <path d={LIGHT_STRING} stroke={M.pineDeep} strokeWidth="0.8" fill="none" />
      {[0, 1].map((group) => (
        <g key={group} className="imma-blink" style={{ animationDelay: `${group * -1.2}s` }}>
          {LIGHT_BULBS.filter((_, i) => i % 2 === group).map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="4.4" fill={`url(#${glow})`} />
              <circle cx={x} cy={y} r="1.2" fill={M.flame} />
            </g>
          ))}
        </g>
      ))}
      {HUNG.map((ball) =>
        ball.kind === "pn" ? (
          <PnBauble key={`${ball.x}-${ball.y}`} x={ball.x} y={ball.y} r={ball.r} />
        ) : (
          <Bauble key={`${ball.x}-${ball.y}`} x={ball.x} y={ball.y} r={ball.r} color={colors[ball.kind]} />
        ),
      )}
      {/* The one just hung, near the top of the ladder, still swinging. */}
      <g className="imma-swing">
        <path d="M82 70 V76" stroke={M.copperDeep} strokeWidth="0.5" />
        <PnBauble x={82} y={81.6} r={4.4} />
      </g>
      {/* The ladder leaning on the right. */}
      <g strokeLinecap="round">
        <path d="M94 176 L80 66 M106 176 L92 66" stroke={M.woodDeep} strokeWidth="3.2" />
        <path d="M94 176 L80 66 M106 176 L92 66" stroke={M.woodLight} strokeWidth="1.6" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((rung) => {
          const t = 0.08 + rung * 0.12
          const y = r1(176 - 110 * t)
          return (
            <path
              key={rung}
              d={`M${r1(94 - 14 * t)} ${y} H${r1(106 - 14 * t)}`}
              stroke={M.wood}
              strokeWidth="2"
            />
          )
        })}
      </g>
      {/* The box of baubles, the star leaning on it. */}
      <g>
        <path d="M-6 176 V158 H26 V176 Z" fill={M.card} />
        <path d="M26 158 L32 154 V172 L26 176 Z" fill={M.cardDeep} />
        <path d="M-6 158 L-12 150 L20 150 L26 158 Z" fill={M.creamDeep} opacity="0.6" />
        <Bauble x={3} y={156} r={4.2} color={M.red} />
        <Bauble x={13} y={155} r={3.6} color={M.copper} />
        <PnBauble x={21} y={156.6} r={3.8} />
        <path d="M-6 158 H26 L32 154" stroke={M.cardDeep} strokeWidth="0.8" fill="none" />
        <path d="M-6 158 L-10 166" stroke={M.card} strokeWidth="2.4" strokeLinecap="round" />
        <path
          d={STAR}
          transform="translate(-22 158) rotate(-14) scale(0.95)"
          fill={`url(#${star})`}
          stroke={M.copperDeep}
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      </g>
    </g>
  )
}

// ---- the market stall -----------------------------------------------------------------------------

type Goods = "toys" | "copper" | "nuts" | "scarves"

/** A little wooden rocking horse, standing on (0, 0), about 16 wide. */
function RockingHorse() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M-8 0 Q0 -3 8 0" stroke={M.woodDeep} strokeWidth="1.4" fill="none" />
      <path d="M-5 -1.4 L-3.4 -6 M4.6 -1.4 L3 -6" stroke={M.wood} strokeWidth="1.4" />
      <path
        d="M-5 -6 C-5 -9 4 -9 4.6 -6.4 L6 -9.6 C6.6 -11 8.2 -11 8.6 -9.8 L9 -8 L7 -7 L5.4 -5 Z"
        fill={M.red}
      />
      <path d="M5.6 -10.2 C4.6 -10 4 -8.8 4.4 -7.6" stroke={M.cream} strokeWidth="1.1" fill="none" />
      <path d="M-5 -7 L-7.4 -5" stroke={M.cream} strokeWidth="1.2" />
    </g>
  )
}

/** A spinning top, standing on its point at (0, 0). */
function Top({ color }: { color: string }) {
  return (
    <g>
      <path d="M0 0 L-5 -4.6 C-5 -7 5 -7 5 -4.6 Z" fill={color} />
      <path d="M-5 -4.6 C-5 -7 5 -7 5 -4.6 C3 -5.6 -3 -5.6 -5 -4.6 Z" fill={M.cream} />
      <path d="M0 -6.4 V-9" stroke={M.woodDeep} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

/** A copper pan hanging or standing, its bottom centre at (0, 0). */
function CopperPot({ w }: { w: number }) {
  const id = useSvgId("imma-pot")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={M.copperLight} />
          <stop offset="0.45" stopColor={M.copper} />
          <stop offset="1" stopColor={M.copperDeep} />
        </linearGradient>
      </defs>
      <path
        d={`M${-w / 2} ${-w * 0.6} H${w / 2} L${w * 0.42} -0.6 Q0 0.6 ${-w * 0.42} -0.6 Z`}
        fill={`url(#${id})`}
      />
      <rect x={-w / 2 - 0.6} y={-w * 0.66} width={w + 1.2} height="1.4" rx="0.7" fill={M.copperLight} />
      <path
        d={`M${w / 2} ${-w * 0.5} h${w * 0.4}`}
        stroke={M.copperDeep}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </g>
  )
}

/** A paper cone of roasted chestnuts, its tip at (0, 0) pointing down. */
function NutCone() {
  return (
    <g>
      <Chestnut r={2.4} tilt={-20} />
      <g transform="translate(-2.6 -9)">
        <Chestnut r={2.6} tilt={10} />
      </g>
      <g transform="translate(2.8 -9.4)">
        <Chestnut r={2.5} tilt={-15} />
      </g>
      <path d="M0 0 L-5.4 -8 Q0 -6 5.4 -8 Z" fill={M.cream} />
      <path d="M0 0 L-5.4 -8 Q-2 -7 -1 -6.8 Z" fill={M.creamDeep} />
    </g>
  )
}

/**
 * PoliNetwork's scarf for sale: blue wool knitted with the network in white, folded over the
 * counter's edge with a fringe. Its fold sits at (0, 0), about 22 wide.
 */
function PnScarf() {
  const id = useSvgId("imma-scarf")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(PN.blue, "white", 75)} />
          <stop offset="0.5" stopColor={PN.blue} />
          <stop offset="1" stopColor={PN.navy} />
        </linearGradient>
      </defs>
      <path d="M-12 -3 H12 L11 16 H-11 Z" fill={`url(#${id})`} />
      <path d="M-12 -3 H12 V0 H-12 Z" fill={PN.navy} />
      <path
        d="M-11 2 H11 M-11 12 H11"
        stroke="white"
        strokeWidth="0.9"
        strokeDasharray="1.2 1"
        opacity="0.8"
      />
      <PnNetwork color="white" dotted={false} nodeScale={1.2} transform="translate(0 7) scale(0.42)" />
      <path
        d="M-10 16 V19 M-7 16 V19.4 M-4 16 V19 M-1 16 V19.4 M2 16 V19 M5 16 V19.4 M8 16 V19"
        stroke={PN.blue}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
  )
}

/**
 * viewBox 0 0 110 100, standing on y 100: a wooden stall of the Oh bej! Oh bej! under a striped
 * canvas awning with a scalloped edge and a string of warm bulbs. `sign` hangs PoliNetwork's logo,
 * painted on a round board, under the awning.
 */
function Stall({
  stripes,
  goods,
  sign = false,
}: {
  stripes: [string, string]
  goods: Goods
  sign?: boolean
}) {
  const canvas = useSvgId("imma-canvas")
  const shadow = useSvgId("imma-awning-shadow")
  const planks = useSvgId("imma-planks")
  const [a, b] = stripes
  return (
    <g>
      <defs>
        <pattern id={canvas} width="16" height="40" patternUnits="userSpaceOnUse">
          <rect width="8" height="40" fill={a} />
          <rect x="8" width="8" height="40" fill={b} />
        </pattern>
        <linearGradient id={shadow} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.3" />
          <stop offset="0.5" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="black" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={planks} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={M.wood} />
          <stop offset="1" stopColor={M.woodDeep} />
        </linearGradient>
      </defs>
      <ellipse cx="55" cy="99.5" rx="56" ry="3" fill={M.graniteDeep} opacity="0.55" />
      {/* Back wall in warm light, posts, and the counter. */}
      <rect x="10" y="30" width="90" height="42" fill={mix(M.woodDeep, M.lamp, 70)} />
      <path
        d="M22 32 V72 M34 32 V72 M46 32 V72 M58 32 V72 M70 32 V72 M82 32 V72 M94 32 V72"
        stroke={M.woodDeep}
        strokeWidth="0.6"
        opacity="0.6"
      />
      <rect x="10" y="30" width="90" height="42" fill={M.lampLight} opacity="0.18" />
      <rect x="6" y="26" width="5" height="74" fill={`url(#${planks})`} />
      <rect x="99" y="26" width="5" height="74" fill={`url(#${planks})`} />
      {/* What's hanging on the back wall. */}
      {goods === "copper" && (
        <g>
          <g transform="translate(30 52)">
            <CopperPot w={12} />
          </g>
          <g transform="translate(56 50)">
            <CopperPot w={15} />
          </g>
          <g transform="translate(82 52)">
            <CopperPot w={11} />
          </g>
        </g>
      )}
      {(goods === "toys" || goods === "scarves") && (
        <g>
          {[24, 40, 56, 72, 88].map((x, i) => (
            <path
              key={x}
              d={STAR}
              transform={`translate(${x - 4} ${44 + (i % 2) * 6}) scale(0.4)`}
              fill={i % 2 ? M.woodLight : M.copper}
            />
          ))}
        </g>
      )}
      {goods === "nuts" && (
        <g>
          {[22, 34, 46, 58, 70, 82].map((x, i) => (
            <g key={x} transform={`translate(${x} ${54 + (i % 2) * 2})`}>
              <NutCone />
            </g>
          ))}
        </g>
      )}
      {/* The counter, its top lit. */}
      <rect x="4" y="72" width="102" height="28" fill={`url(#${planks})`} />
      <path d="M4 80 H106 M4 88 H106" stroke={M.woodDeep} strokeWidth="0.6" opacity="0.6" />
      <rect x="2" y="69" width="106" height="4" rx="1" fill={M.woodLight} />
      {goods === "toys" && (
        <g>
          <g transform="translate(24 69)">
            <RockingHorse />
          </g>
          <g transform="translate(46 69)">
            <Top color={M.red} />
          </g>
          <g transform="translate(58 69)">
            <Top color={PN.blue} />
          </g>
          <rect x="70" y="61" width="9" height="8" rx="1" fill={M.cream} />
          <rect x="80" y="63" width="8" height="6" rx="1" fill={M.red} />
          <rect x="74" y="56" width="8" height="5" rx="1" fill={M.copper} />
        </g>
      )}
      {goods === "copper" && (
        <g>
          <g transform="translate(26 69)">
            <CopperPot w={16} />
          </g>
          <g transform="translate(76 69)">
            <CopperPot w={18} />
          </g>
        </g>
      )}
      {goods === "nuts" && (
        <g>
          <path d="M30 69 C30 62 50 60 54 69 Z" fill={M.chestnut} />
          {[34, 39, 44, 49].map((x, i) => (
            <g key={x} transform={`translate(${x} ${65 - (i % 2) * 2})`}>
              <Chestnut r={2.6} tilt={i * 25} />
            </g>
          ))}
          <path d="M60 69 C60 63 78 62 82 69 Z" fill={M.creamDeep} />
        </g>
      )}
      {goods === "scarves" && (
        <g>
          <g transform="translate(32 72)">
            <PnScarf />
          </g>
          <g transform="translate(60 69)">
            <RockingHorse />
          </g>
          <g transform="translate(78 69)">
            <Top color={M.red} />
          </g>
          <g transform="translate(90 69)">
            <NutCone />
          </g>
        </g>
      )}
      {/* The awning: striped canvas, then the scalloped valance. */}
      <path d="M0 32 L10 8 H100 L110 32 Z" fill={`url(#${canvas})`} />
      <path d="M0 32 L10 8 H100 L110 32 Z" fill={`url(#${shadow})`} />
      <path
        d={`M0 32 ${Array.from({ length: 11 }, (_, i) => `Q${i * 10 + 5} 40 ${i * 10 + 10} 32`).join(" ")} Z`}
        fill={a}
      />
      <path
        d={`M0 32 ${Array.from({ length: 11 }, (_, i) => `Q${i * 10 + 5} 40 ${i * 10 + 10} 32`).join(" ")}`}
        stroke={mix(a, "black", 70)}
        strokeWidth="0.6"
        fill="none"
      />
      <rect x="8" y="5" width="94" height="4" rx="2" fill={M.woodDeep} />
      {/* Bulbs along the edge. */}
      <g className="imma-blink">
        {[10, 30, 50, 70, 90].map((x) => (
          <g key={x}>
            <circle cx={x + 5} cy="39" r="3.6" fill={M.lamp} opacity="0.45" />
            <circle cx={x + 5} cy="39" r="1.3" fill={M.flame} />
          </g>
        ))}
      </g>
      <g className="imma-blink" style={{ animationDelay: "-1.2s" }}>
        {[20, 40, 60, 80, 100].map((x) => (
          <g key={x}>
            <circle cx={x} cy="34" r="3.2" fill={M.lamp} opacity="0.4" />
            <circle cx={x} cy="34" r="1.1" fill={M.flame} />
          </g>
        ))}
      </g>
      {sign && (
        <g>
          <path d="M47 37 L55 31 L63 37" stroke={M.iron} strokeWidth="0.7" fill="none" />
          <circle cx="55" cy="47.6" r="10.6" fill={M.woodDeep} />
          <circle cx="55" cy="47" r="10.4" fill={M.woodLight} />
          <PnLogo x={55} y={47} size={17} rim={M.woodDeep} />
        </g>
      )}
    </g>
  )
}

// ---- the chestnut brazier --------------------------------------------------------------------------

/** Sparks rising off the coals: where they start (x), how far they wander, their delay (s). */
const SPARKS = [
  { x: 22, dx: -6, delay: 0 },
  { x: 30, dx: 4, delay: -0.7 },
  { x: 38, dx: 8, delay: -1.4 },
  { x: 26, dx: -2, delay: -2.1 },
  { x: 34, dx: -8, delay: -0.35 },
]

/**
 * viewBox 0 0 60 70, standing on y 70: the chestnut seller's brazier, an iron drum on legs with the
 * coals glowing through its door, the wide pan of holes on top heaped with chestnuts, smoke and
 * sparks rising.
 */
function Brazier() {
  const iron = useSvgId("imma-iron")
  const coals = useSvgId("imma-coals")
  const smoke = useSvgId("imma-smoke")
  return (
    <g>
      <defs>
        <linearGradient id={iron} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={M.ironLight} />
          <stop offset="0.4" stopColor={M.iron} />
          <stop offset="1" stopColor="oklch(16% 0.01 260)" />
        </linearGradient>
        <radialGradient id={coals} cx="0.5" cy="0.7" r="0.7">
          <stop offset="0" stopColor={M.lampLight} />
          <stop offset="0.4" stopColor={M.ember} />
          <stop offset="1" stopColor={M.blaze} />
        </radialGradient>
        <radialGradient id={smoke}>
          <stop offset="0" stopColor={M.lavender} stopOpacity="0.75" />
          <stop offset="1" stopColor={M.lavender} stopOpacity="0" />
        </radialGradient>
      </defs>
      {[0, 1, 2, 3].map((puff) => (
        <circle
          key={puff}
          cx={26 + puff * 3}
          cy="18"
          r={6 + puff}
          fill={`url(#${smoke})`}
          className="imma-smoke"
          style={{ animationDelay: `${puff * -1.1}s` }}
        />
      ))}
      {SPARKS.map((spark) => (
        <circle
          key={spark.x}
          cx={spark.x}
          cy="24"
          r="0.9"
          fill={M.lamp}
          className="imma-spark"
          style={{ animationDelay: `${spark.delay}s`, "--dx": `${spark.dx}px` } as CSSProperties}
        />
      ))}
      <ellipse cx="30" cy="69" rx="24" ry="2.6" fill={M.graniteDeep} opacity="0.6" />
      <ellipse cx="30" cy="68" rx="20" ry="5" fill={M.ember} opacity="0.25" className="imma-glow" />
      {/* Legs, drum, the glowing door. */}
      <path
        d="M18 54 L12 70 M42 54 L48 70 M30 58 V70"
        stroke={M.iron}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M14 32 H46 V54 C46 58 14 58 14 54 Z" fill={`url(#${iron})`} />
      <rect x="22" y="40" width="16" height="10" rx="1.6" fill={`url(#${coals})`} className="imma-glow" />
      <path d="M22 45 H38" stroke={M.iron} strokeWidth="0.8" />
      <rect x="13" y="37" width="34" height="1.6" fill={M.ironLight} opacity="0.6" />
      {/* The pan, its long handle to the right. */}
      <path d="M44 28 L60 22" stroke={M.iron} strokeWidth="2" strokeLinecap="round" />
      <path d="M4 28 C8 36 52 36 56 28 Z" fill={`url(#${iron})`} />
      <g fill={M.ember} opacity="0.8">
        {[14, 22, 30, 38, 46].map((x) => (
          <circle key={x} cx={x} cy="31.6" r="0.8" />
        ))}
      </g>
      <path d="M8 28 C10 18 50 18 52 28 Z" fill={M.chestnutDeep} />
      {[
        [12, 26, -20],
        [20, 24, 10],
        [28, 23, -5],
        [36, 24, 20],
        [44, 26, -12],
        [16, 21, 30],
        [24, 19.6, -25],
        [33, 19.4, 0],
        [40, 21, 15],
        [29, 16, -10],
      ].map(([x, y, tilt]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <Chestnut r={3.6} tilt={tilt} />
        </g>
      ))}
      <ellipse cx="30" cy="28" rx="26" ry="2" fill="none" stroke={M.ironLight} strokeWidth="1" />
    </g>
  )
}

// ---- the Castello -----------------------------------------------------------------------------------

/**
 * viewBox 0 0 400 120, standing on y 120: the Castello Sforzesco from Piazza Castello at dusk. The
 * Filarete tower in the middle (its gate, the clock, the stages and the little domed lantern), the
 * curtain walls with swallowtail merlons, the two great round towers at the corners; a few windows
 * lit.
 */
function Castello({ light = M.castleLight, deep = M.castle }: { light?: string; deep?: string }) {
  const wall = useSvgId("imma-castle")
  const round = useSvgId("imma-round")
  const glow = useSvgId("imma-castle-glow")
  return (
    <g>
      <defs>
        <linearGradient id={wall} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={deep} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
        <linearGradient id={round} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={light} />
          <stop offset="0.45" stopColor={deep} />
          <stop offset="1" stopColor={mix(deep, "black", 75)} />
        </linearGradient>
        <radialGradient id={glow} cx="0.5" cy="1" r="0.8">
          <stop offset="0" stopColor={M.lamp} stopOpacity="0.4" />
          <stop offset="1" stopColor={M.lamp} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Curtain walls. */}
      <path
        d={`M56 120 V80 H344 V120 Z ${merlons(58, 176, 80)} ${merlons(226, 344, 80)}`}
        fill={`url(#${wall})`}
      />
      {/* The round corner towers, ringed with a cornice and merlons. */}
      {[40, 360].map((cx) => (
        <g key={cx}>
          <path d={`M${cx - 24} 120 V66 H${cx + 24} V120 Z`} fill={`url(#${round})`} />
          <rect x={cx - 26} y="62" width="52" height="5" fill={deep} />
          <path d={merlons(cx - 26, cx + 26, 62, 5, 4.4, 2.2)} fill={deep} />
          <path
            d={`M${cx - 24} 78 H${cx + 24} M${cx - 24} 92 H${cx + 24} M${cx - 24} 106 H${cx + 24}`}
            stroke={mix(deep, "black", 70)}
            strokeWidth="0.6"
            opacity="0.6"
          />
        </g>
      ))}
      {/* The Filarete tower. */}
      <path d={`M174 120 V52 H226 V120 Z ${merlons(174, 226, 52, 5, 4.6, 2.4)}`} fill={`url(#${wall})`} />
      <path d={`M181 52 V30 H219 V52 Z ${merlons(181, 219, 30, 4.4, 4, 2.2)}`} fill={deep} />
      <path d="M188 30 V16 H212 V30 Z" fill={deep} />
      <path
        d="M192 16 V9 H208 V16 Z M191 9 C192 3 208 3 209 9 Z M200 3.6 V-3"
        fill={deep}
        stroke={deep}
        strokeWidth="1.2"
      />
      <circle cx="200" cy="40" r="5.2" fill={M.lampLight} opacity="0.85" />
      <path d="M200 40 V36.4 M200 40 L202.6 41.4" stroke={M.castle} strokeWidth="0.8" strokeLinecap="round" />
      <path d="M194 22 h4 v6 h-4 Z M202 22 h4 v6 h-4 Z" fill={M.lamp} opacity="0.75" />
      {/* The gate, lit from inside. */}
      <path d="M190 120 V100 Q200 88 210 100 V120 Z" fill={M.ember} opacity="0.75" />
      <path
        d="M190 120 V100 Q200 88 210 100 V120"
        stroke={mix(deep, "black", 70)}
        strokeWidth="1.4"
        fill="none"
      />
      {/* Lit windows. */}
      <g fill={M.lamp}>
        {[
          [84, 96],
          [118, 94],
          [150, 98],
          [252, 96],
          [286, 94],
          [318, 98],
          [186, 66],
          [210, 66],
          [34, 84],
          [366, 88],
        ].map(([x, y], i) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="4"
            height="6"
            rx="2"
            className={i % 3 === 0 ? "imma-window" : undefined}
            style={{ animationDelay: `${i * -1.7}s` }}
          />
        ))}
      </g>
      <rect x="0" y="70" width="400" height="50" fill={`url(#${glow})`} />
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------------

const STARS = Array.from({ length: 22 }, (_, i) => ({
  left: scatter(i, 3) * 100,
  top: scatter(i, 4) * 46,
  size: 1.5 + scatter(i, 5) * 2,
  twinkle: scatter(i, 6) > 0.5,
  delay: -scatter(i, 7) * 4,
}))

/** A six-armed snow crystal in a -10..10 box. */
function Crystal({ color }: { color: string }) {
  return (
    <g stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none">
      {[0, 60, 120].map((angle) => (
        <path
          key={angle}
          d="M0 -8 V8 M-2.6 -5.6 L0 -3.6 L2.6 -5.6 M-2.6 5.6 L0 3.6 L2.6 5.6"
          transform={`rotate(${angle})`}
        />
      ))}
    </g>
  )
}

function flakes(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => ({
    left: scatter(i, salt) * 100,
    size: 7 + scatter(i, salt + 1) * 7,
    warm: scatter(i, salt + 2) > 0.7,
    duration: 18 + scatter(i, salt + 3) * 12,
    delay: -scatter(i, salt + 4) * 30,
    drift: (scatter(i, salt + 5) - 0.5) * 70,
    spin: (scatter(i, salt + 6) - 0.5) * 240,
    fall,
  }))
}

const SCENE_FLAKES = flakes(9, 41, "calc(100svh + 2rem)")
const BOX_FLAKES = flakes(12, 53, "17rem")

/** A few fine snow crystals in the cold air: white on the sky, lavender and copper in the boxes. */
function Flurry({ items, onSky }: { items: ReturnType<typeof flakes>; onSky: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((piece, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          className="imma-fall absolute -top-5 block"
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
          <svg
            viewBox="-10 -10 20 20"
            width={piece.size}
            height={piece.size}
            aria-hidden
            opacity={onSky ? 0.8 : 0.9}
          >
            <Crystal color={onSky ? M.white : piece.warm ? M.copper : M.lavender} />
          </svg>
        </span>
      ))}
    </div>
  )
}

/** The stalls in a row before the castle: awning stripes and what each sells. */
const ROW: { stripes: [string, string]; goods: Goods; sign?: boolean }[] = [
  { stripes: [M.brick, M.cream], goods: "toys" },
  { stripes: [M.pine, M.cream], goods: "copper" },
  { stripes: [PN.blue, M.white], goods: "scarves", sign: true },
  { stripes: [M.red, M.cream], goods: "nuts" },
  { stripes: [M.copperDeep, M.cream], goods: "toys" },
]

function Piazza() {
  const ground = useSvgId("imma-ground")
  const pools = useSvgId("imma-pools")
  const festoon = useSvgId("imma-festoon")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[max(12rem,29svh)]">
      {/* The castle on the horizon, warm light rising from the market. */}
      <svg
        aria-hidden
        viewBox="0 -4 400 124"
        className="absolute bottom-[40%] left-1/2 w-[max(100%,26rem)] max-w-[40rem] -translate-x-1/2"
      >
        <Castello />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[42%] w-full"
      >
        <defs>
          <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={M.graniteLight} />
            <stop offset="0.4" stopColor={M.granite} />
            <stop offset="1" stopColor={M.graniteDeep} />
          </linearGradient>
          <radialGradient id={pools} cx="0.5" cy="0.2" r="0.6">
            <stop offset="0" stopColor={M.lamp} stopOpacity="0.38" />
            <stop offset="1" stopColor={M.lamp} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="100" fill={`url(#${ground})`} />
        <rect width="400" height="100" fill={`url(#${pools})`} />
        <path
          d="M0 30 H400 M0 52 H400 M0 78 H400"
          stroke={M.graniteDeep}
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
          opacity="0.5"
        />
      </svg>
      {/* The stalls, with strings of bulbs swagged between their roofs. */}
      <svg
        aria-hidden
        viewBox="0 0 600 104"
        className="absolute bottom-[18%] left-1/2 w-[max(115%,28rem)] max-w-[48rem] -translate-x-1/2"
        overflow="visible"
      >
        <defs>
          <radialGradient id={festoon}>
            <stop offset="0" stopColor={M.lampLight} stopOpacity="0.9" />
            <stop offset="1" stopColor={M.lamp} stopOpacity="0" />
          </radialGradient>
        </defs>
        {ROW.map((stall, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          <g key={i} transform={`translate(${i * 120 + 5} 0)`}>
            <Stall {...stall} />
          </g>
        ))}
        {[0, 1, 2, 3].map((gap) => {
          const x0 = gap * 120 + 110
          const x1 = x0 + 15
          return (
            <g key={gap}>
              <path
                d={`M${x0 - 6} 8 Q${(x0 + x1) / 2} 22 ${x1 + 6} 8`}
                stroke={M.iron}
                strokeWidth="0.6"
                fill="none"
              />
              <circle cx={(x0 + x1) / 2} cy="15" r="4" fill={`url(#${festoon})`} className="imma-blink" />
            </g>
          )
        })}
      </svg>
      {/* The brazier on the left, the fir being decorated on the right. */}
      <svg
        aria-hidden
        viewBox="0 0 60 70"
        className="absolute bottom-[3%] left-[0.5rem] w-[clamp(4.5rem,20vw,6rem)]"
        overflow="visible"
      >
        <Brazier />
      </svg>
      <svg
        aria-hidden
        viewBox="-24 0 144 176"
        className="absolute right-[-1.25rem] bottom-[1%] w-[clamp(8.5rem,40vw,12rem)]"
        overflow="visible"
      >
        <Fir />
      </svg>
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: M.graniteDeep }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(40rem 14rem at 50% 76%, ${mix(M.haze, "transparent", 55)}, transparent 70%), linear-gradient(to bottom, ${M.skyTop} 0%, ${M.sky} 34%, ${M.dusk} 58%, ${M.horizon} 76%, ${M.haze} 100%)`,
        }}
      >
        {STARS.map((star) => (
          <span
            key={`${star.left}-${star.top}`}
            className={star.twinkle ? "imma-twinkle absolute rounded-full" : "absolute rounded-full"}
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size,
              height: star.size,
              background: M.lampLight,
              boxShadow: `0 0 ${star.size * 2.5}px ${mix(M.lampLight, "transparent", 50)}`,
              opacity: star.twinkle ? undefined : 0.65,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
        <Piazza />
        <Flurry items={SCENE_FLAKES} onSky />
      </div>
    </div>
  )
}

// ---- the waiting picture ----------------------------------------------------------------------------

const HERO_STARS = Array.from({ length: 12 }, (_, i) => ({
  x: r1(50 + scatter(i, 61) * 160),
  y: r1(14 + scatter(i, 62) * 50),
  r: r1(0.6 + scatter(i, 63) * 0.7),
}))

/** Two strings of bulbs swagged across the top of the view. */
const HERO_SWAGS = ["M36 46 Q84 74 130 52", "M130 52 Q178 74 224 46"]
const swagPoint = (
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number,
): [number, number] => [
  r1((1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1),
  r1((1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1),
]
const HERO_BULBS = [
  ...[0.15, 0.32, 0.5, 0.68, 0.85].map((t) => swagPoint(36, 46, 84, 74, 130, 52, t)),
  ...[0.15, 0.32, 0.5, 0.68, 0.85].map((t) => swagPoint(130, 52, 178, 74, 224, 46, t)),
]

const HERO_SPARKLES = [
  { x: 30, y: 40, size: 9, delay: 0 },
  { x: 236, y: 36, size: 8, delay: -1.3 },
  { x: 120, y: 18, size: 6, delay: -2.2 },
]

function Hero() {
  const sky = useSvgId("hero-sky")
  const ground = useSvgId("hero-ground")
  const base = useSvgId("hero-base")
  const cobbles = useSvgId("hero-cobbles")
  const rim = useSvgId("hero-rim")
  const shadow = useSvgId("hero-shadow")
  const warm = useSvgId("hero-warm")
  const bulb = useSvgId("hero-bulb")
  const disk = useSvgId("hero-disk")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 214" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={M.skyTop} />
            <stop offset="0.35" stopColor={M.sky} />
            <stop offset="0.6" stopColor={M.dusk} />
            <stop offset="0.8" stopColor={M.horizon} />
          </linearGradient>
          <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={M.graniteLight} />
            <stop offset="1" stopColor={M.graniteDeep} />
          </linearGradient>
          <radialGradient id={base} cx="0.5" cy="0.3" r="0.7">
            <stop offset="0" stopColor={mix(M.graniteLight, M.lamp, 70)} />
            <stop offset="0.6" stopColor={M.granite} />
            <stop offset="1" stopColor={M.graniteDeep} />
          </radialGradient>
          <pattern id={cobbles} width="5" height="3" patternUnits="userSpaceOnUse">
            <path
              d="M0.4 2.8 Q2.5 1 4.6 2.8"
              stroke={M.graniteDeep}
              strokeWidth="0.35"
              fill="none"
              opacity="0.45"
            />
          </pattern>
          <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={M.copperLight} />
            <stop offset="0.5" stopColor={M.copper} />
            <stop offset="1" stopColor={M.copperDeep} />
          </linearGradient>
          <radialGradient id={shadow}>
            <stop offset="0" stopColor={M.castleDeep} stopOpacity="0.35" />
            <stop offset="1" stopColor={M.castleDeep} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={warm}>
            <stop offset="0" stopColor={M.lamp} stopOpacity="0.55" />
            <stop offset="1" stopColor={M.lamp} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={bulb}>
            <stop offset="0" stopColor={M.lampLight} stopOpacity="0.95" />
            <stop offset="1" stopColor={M.lamp} stopOpacity="0" />
          </radialGradient>
          <clipPath id={disk}>
            <circle cx="130" cy="100" r="92" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="204" rx="122" ry="9" fill={`url(#${shadow})`} />

        {/* A round view on Piazza Castello at the blue hour. */}
        <g clipPath={`url(#${disk})`}>
          <rect x="30" y="0" width="200" height="200" fill={`url(#${sky})`} />
          {HERO_STARS.map((star) => (
            <circle
              key={`${star.x}-${star.y}`}
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill={M.lampLight}
              opacity="0.8"
            />
          ))}
          <ellipse cx="130" cy="130" rx="110" ry="30" fill={`url(#${warm})`} />
          <svg x="20" y="70" width="220" height="66" viewBox="0 0 400 120" aria-hidden>
            <Castello />
          </svg>
          <rect x="30" y="135" width="200" height="70" fill={`url(#${ground})`} />
          <rect x="30" y="135" width="200" height="70" fill={`url(#${cobbles})`} />
          <ellipse cx="130" cy="138" rx="100" ry="14" fill={`url(#${warm})`} />
          {HERO_SWAGS.map((d) => (
            <path key={d} d={d} stroke={M.iron} strokeWidth="0.8" fill="none" />
          ))}
          {[0, 1].map((group) => (
            <g key={group} className="imma-blink" style={{ animationDelay: `${group * -1.2}s` }}>
              {HERO_BULBS.filter((_, i) => i % 2 === group).map(([x, y]) => (
                <g key={`${x}-${y}`}>
                  <circle cx={x} cy={y + 2} r="5" fill={`url(#${bulb})`} />
                  <circle cx={x} cy={y + 2} r="1.5" fill={M.flame} />
                </g>
              ))}
            </g>
          ))}
        </g>
        <circle cx="130" cy="100" r="92" fill="none" stroke={`url(#${rim})`} strokeWidth="3.5" />

        {/* The paving in front, wider than the window, like a base. */}
        <ellipse cx="130" cy="190" rx="120" ry="17" fill={M.graniteDeep} opacity="0.4" />
        <ellipse cx="130" cy="188" rx="120" ry="17" fill={`url(#${base})`} />
        <ellipse cx="130" cy="188" rx="120" ry="17" fill={`url(#${cobbles})`} />
        <ellipse
          cx="130"
          cy="188"
          rx="114"
          ry="14"
          fill="none"
          stroke={M.graniteLight}
          strokeWidth="0.8"
          opacity="0.5"
        />

        <g transform="translate(140 94) scale(0.98)">
          <Stall stripes={[M.brick, M.cream]} goods="scarves" sign />
        </g>
        <g transform="translate(26 48) scale(0.8)">
          <Fir />
        </g>
        <g transform="translate(112 142) scale(0.78)">
          <Brazier />
        </g>
        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={M.lampLight}
              className="imma-twinkle"
              style={{ animationDelay: `${sparkle.delay}s` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/**
 * Sant'Ambrogio's mitre, Milan's bishop and patron: white silk, gold bands, the red cross of Milan
 * on the front and two lappets falling behind.
 */
function Topper() {
  const silk = useSvgId("imma-silk")
  const gold = useSvgId("imma-gold")
  return (
    <g>
      <defs>
        <linearGradient id={silk} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="white" />
          <stop offset="0.55" stopColor={M.cream} />
          <stop offset="1" stopColor={M.creamDeep} />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={M.lampLight} />
          <stop offset="0.5" stopColor={M.lamp} />
          <stop offset="1" stopColor={M.copperDeep} />
        </linearGradient>
      </defs>
      <path d="M-8 -1 L-11 8 L-7 8.4 L-5 0 Z M8 -1 L11 8 L7 8.4 L5 0 Z" fill={M.creamDeep} />
      <path d="M-11 8 L-7 8.4 M11 8 L7 8.4" stroke={M.lamp} strokeWidth="1.2" />
      <path d="M-11 1 V-12 C-10 -19 -5 -24 0 -27.5 C5 -24 10 -19 11 -12 V1 Z" fill={`url(#${silk})`} />
      <path d="M-11 -3 H11 V1 H-11 Z" fill={`url(#${gold})`} />
      <path d="M-2 -3 V-27 L0 -27.5 L2 -27 V-3 Z" fill={`url(#${gold})`} />
      <path
        d="M-11 1 V-12 C-10 -19 -5 -24 0 -27.5 C5 -24 10 -19 11 -12 V1"
        stroke={M.lamp}
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M-6.4 -13 H-3.4 M-4.9 -14.6 V-10.4 M3.4 -13 H6.4 M4.9 -14.6 V-10.4"
        stroke={M.red}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M-8 -10 C-7 -16 -4 -20 -1 -23"
        stroke="white"
        strokeWidth="1.2"
        opacity="0.6"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="0" cy="-28.4" r="1.4" fill={M.lamp} />
    </g>
  )
}

function Particles() {
  return <Flurry items={BOX_FLAKES} onSky={false} />
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`
const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const immacolataLook: Look = {
  id: "immacolata",
  Scene,
  strip: false,
  night: true,
  cards: true,
  motif: CHESTNUT,
  colors: {
    light: M.brickLight,
    main: M.brick,
    deep: M.brickDeep,
    accent: M.copper,
    accentDeep: M.copperDeep,
    accentInk: M.ink,
    ink: M.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: M.brick, text: M.white },
      { fill: M.cream, text: M.brickDeep },
      { fill: M.chestnut, text: M.cream },
      { fill: PN.blue, text: M.white },
      { fill: M.copper, text: M.ink },
      { fill: M.pine, text: M.white },
    ],
    mine: { fill: M.lampLight, text: M.ink },
    rim: M.chestnutDeep,
    seam: M.copperLight,
    bulbs: [M.lampLight, M.lamp, M.white, M.copperLight],
  },
  confetti: [M.brick, M.copper, M.lamp, M.cream, M.pineLight, PN.blue, M.redLight, M.lavender],
  bars: {
    mine: stripes(M.brick, M.brickLight),
    other: stripes(mix(M.copper, "white", 45), mix(M.copper, "white", 25)),
    moving: true,
  },
  words: {
    kind: "free",
    inks: [M.brickDeep, M.chestnut, PN.blue, M.pine, M.copperDeep, "oklch(42% 0.1 300)"],
    highlight: mix(M.lamp, "transparent", 60),
  },
  podium: [
    { fill: sheen(M.lampLight, M.copper), text: M.ink },
    { fill: sheen(M.brickLight, M.brickDeep), text: M.white },
    { fill: sheen(M.chestnutLight, M.chestnutDeep), text: M.cream },
  ],
  Hero,
  Topper,
  Particles,
}
