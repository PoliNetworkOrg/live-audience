import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./santa-lucia.css"

/**
 * Santa Lucia, the night of 12–13 December in Lombardy: a calm deep-blue sky full of stars and a thin
 * moon, Bergamo's Città Alta and a row of poplars on the horizon, light snow. Saint Lucy walks with
 * her lantern, leading the donkey with baskets of oranges, sweets and chocolate coins towards a house
 * where the children left hay. Her name means light: honey-gold lantern light as the main hue, silver
 * as the accent. PoliNetwork's touches stay gentle: the donkey's basket carries the logo as an enamel
 * badge, the chocolate coins are stamped with its network, and she leaves biscuits iced in its blue.
 */

const L = {
  // The night, deep blue…
  nightTop: "oklch(16% 0.04 258)",
  night: "oklch(21% 0.055 256)",
  blue: "oklch(30% 0.075 253)",
  blueSoft: "oklch(42% 0.085 250)",
  haze: "oklch(62% 0.06 244)",
  ice: "oklch(88% 0.03 242)",
  ink: "oklch(32% 0.075 257)",
  // …the lantern's light…
  flame: "oklch(98.5% 0.04 95)",
  candle: "oklch(92% 0.11 92)",
  honeyLight: "oklch(89% 0.1 86)",
  honey: "oklch(77% 0.145 73)",
  honeyDeep: "oklch(59% 0.13 60)",
  brass: "oklch(74% 0.12 80)",
  brassDeep: "oklch(48% 0.09 66)",
  // …silver and snow…
  silver: "oklch(93% 0.014 250)",
  silverDeep: "oklch(68% 0.035 252)",
  snow: "oklch(98.5% 0.006 250)",
  snowShade: "oklch(84% 0.04 252)",
  snowNight: "oklch(74% 0.05 254)",
  // …the gifts and the hay…
  orange: "oklch(74% 0.17 56)",
  orangeDeep: "oklch(60% 0.17 46)",
  red: "oklch(52% 0.18 25)",
  redDeep: "oklch(40% 0.14 22)",
  leaf: "oklch(55% 0.11 145)",
  leafDeep: "oklch(40% 0.09 150)",
  hay: "oklch(85% 0.11 90)",
  hayDeep: "oklch(66% 0.11 78)",
  gold: "oklch(84% 0.14 88)",
  goldDeep: "oklch(62% 0.13 70)",
  // …and the donkey.
  coat: "oklch(63% 0.025 62)",
  coatLight: "oklch(80% 0.02 72)",
  coatDeep: "oklch(43% 0.025 52)",
  mane: "oklch(30% 0.02 52)",
  muzzle: "oklch(91% 0.015 80)",
  wicker: "oklch(72% 0.09 72)",
  wickerDeep: "oklch(50% 0.08 60)",
  wood: "oklch(46% 0.06 55)",
  woodDeep: "oklch(32% 0.05 50)",
  mantle: "oklch(43% 0.1 252)",
  mantleDeep: "oklch(28% 0.08 256)",
  skin: "oklch(86% 0.04 62)",
  white: "oklch(100% 0 0)",
}

/**
 * A hand lantern: a ring, a roof, a glass with a flame inside (the glass cut out and the flame drawn
 * back in, so the whole symbol is one fill), and a base.
 */
const LANTERN =
  "M10 1 A1.25 1.25 0 1 1 10 3.5 A1.25 1.25 0 1 1 10 1 Z M10 3.2 L15.4 7.2 H4.6 Z M6 7.6 H14 V16.4 H6 Z M7.5 9 V15 H12.5 V9 Z M10 9.8 C11.4 11.4 11.9 12.6 11.6 13.6 C11.3 14.4 10.7 14.7 10 14.7 C9.3 14.7 8.7 14.4 8.4 13.6 C8.1 12.6 8.6 11.4 10 9.8 Z M4.8 16.6 H15.2 L14.4 18.8 H5.6 Z"

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const round = (value: number) => Math.round(value * 100) / 100
const lighter = (color: string, amount: number) => mix(color, "white", 100 - amount)
const darker = (color: string, amount: number) => mix(color, "black", 100 - amount)

// ---- the lantern -------------------------------------------------------------------------------

/** A brass lantern hanging from its ring at (0, 0), about 22 wide and 42 tall, a candle burning inside. */
function Lantern() {
  const id = useSvgId("lantern")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={lighter(L.brass, 40)} />
          <stop offset="0.45" stopColor={L.brass} />
          <stop offset="1" stopColor={L.brassDeep} />
        </linearGradient>
        <radialGradient id={`${id}-light`} cx="0.5" cy="0.55" r="0.65">
          <stop offset="0" stopColor={L.flame} />
          <stop offset="0.45" stopColor={L.candle} />
          <stop offset="1" stopColor={L.honey} />
        </radialGradient>
      </defs>
      <circle cx="0" cy="3" r="2.8" fill="none" stroke={`url(#${id}-brass)`} strokeWidth="1.4" />
      {/* The roof: a little dome on a sloping cap. */}
      <path d="M-4 9 C-4 5.6 4 5.6 4 9 Z" fill={`url(#${id}-brass)`} />
      <path d="M-9.5 14.5 L-5.5 8.6 H5.5 L9.5 14.5 Z" fill={`url(#${id}-brass)`} />
      <path d="M-8 13.6 L-5 9.4" stroke="white" strokeWidth="0.8" opacity="0.5" strokeLinecap="round" />
      {/* The glass, glowing, with the candle and its flame inside. */}
      <rect x="-8" y="14.5" width="16" height="21" fill={`url(#${id}-light)`} />
      <rect x="-2" y="27" width="4" height="8.5" rx="0.8" fill={L.snow} />
      <path
        d="M0 18 C2 21 2.6 23 2.2 24.6 C1.8 26 1 26.6 0 26.6 C-1 26.6 -1.8 26 -2.2 24.6 C-2.6 23 -2 21 0 18 Z"
        fill={L.flame}
        className="lucia-flame"
      />
      <path d="M-5.6 16.5 V33" stroke="white" strokeWidth="1.2" opacity="0.55" strokeLinecap="round" />
      {/* The frame: corner posts, a band at the top, the base. */}
      <rect x="-10" y="13.6" width="20" height="2.4" rx="1" fill={`url(#${id}-brass)`} />
      <rect x="-9.6" y="15" width="2.4" height="21" fill={`url(#${id}-brass)`} />
      <rect x="7.2" y="15" width="2.4" height="21" fill={`url(#${id}-brass)`} />
      <path d="M-10.5 35.5 H10.5 L8.5 40.5 H-8.5 Z" fill={`url(#${id}-brass)`} />
      <path d="M-9 36.5 H9" stroke={L.brassDeep} strokeWidth="0.8" />
    </g>
  )
}

/** The lantern's light, drawn behind it and round it (centre 0, 0). */
function Glow({ r, strength = 0.6 }: { r: number; strength?: number }) {
  const id = useSvgId("glow")
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={L.candle} stopOpacity={strength} />
          <stop offset="0.35" stopColor={L.honey} stopOpacity={strength * 0.4} />
          <stop offset="1" stopColor={L.honey} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r={r} fill={`url(#${id})`} className="lucia-glow" />
    </>
  )
}

// ---- gifts ---------------------------------------------------------------------------------------

/** An orange with a leaf, centred on (0, 0), radius `r`. */
function Orange({ r }: { r: number }) {
  const id = useSvgId("orange")
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stopColor={lighter(L.orange, 45)} />
          <stop offset="0.5" stopColor={L.orange} />
          <stop offset="1" stopColor={L.orangeDeep} />
        </radialGradient>
      </defs>
      <circle r={r} fill={`url(#${id})`} />
      <g fill={L.orangeDeep} opacity="0.3">
        <circle cx={r * 0.3} cy={r * 0.2} r={r * 0.07} />
        <circle cx={-r * 0.2} cy={r * 0.45} r={r * 0.07} />
        <circle cx={r * 0.5} cy={-r * 0.25} r={r * 0.06} />
      </g>
      <ellipse
        cx={-r * 0.35}
        cy={-r * 0.38}
        rx={r * 0.28}
        ry={r * 0.16}
        fill="white"
        opacity="0.6"
        transform={`rotate(-35 ${-r * 0.35} ${-r * 0.38})`}
      />
      <path
        d={`M0 ${-r * 0.95} C${r * 0.4} ${-r * 1.5} ${r * 1.1} ${-r * 1.5} ${r * 1.3} ${-r * 1.25} C${r * 0.9} ${-r * 0.9} ${r * 0.4} ${-r * 0.8} 0 ${-r * 0.95} Z`}
        fill={L.leaf}
      />
      <path
        d={`M0 ${-r * 0.95} C${r * 0.5} ${-r * 1.2} ${r * 0.9} ${-r * 1.25} ${r * 1.2} ${-r * 1.24}`}
        stroke={L.leafDeep}
        strokeWidth="0.6"
        fill="none"
      />
      <circle cy={-r * 0.92} r={r * 0.1} fill={L.leafDeep} />
    </g>
  )
}

/** A chocolate coin in gold foil stamped with the network, centred on (0, 0), radius `r`, seen a little from the side. */
function Coin({ r }: { r: number }) {
  const id = useSvgId("coin")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lighter(L.gold, 50)} />
          <stop offset="0.5" stopColor={L.gold} />
          <stop offset="1" stopColor={L.goldDeep} />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy={r * 0.12} rx={r} ry={r * 0.86} fill={L.goldDeep} />
      <ellipse rx={r} ry={r * 0.86} fill={`url(#${id})`} />
      <ellipse
        rx={r * 0.72}
        ry={r * 0.6}
        fill="none"
        stroke={L.goldDeep}
        strokeWidth={r * 0.1}
        opacity="0.6"
      />
      {/* Stamped with PoliNetwork's network. */}
      <PnNetwork
        color={L.goldDeep}
        dotted={false}
        nodeScale={1.2}
        opacity="0.6"
        transform={`scale(${round(r * 0.062)} ${round(r * 0.053)})`}
      />
      <path
        d={`M${-r * 0.75} ${-r * 0.2} A${r * 0.8} ${r * 0.7} 0 0 1 ${-r * 0.1} ${-r * 0.78}`}
        stroke="white"
        strokeWidth={r * 0.14}
        opacity="0.7"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

/**
 * A round shortbread biscuit with a fluted edge, iced in PoliNetwork's blue with the network piped
 * on in white icing: the logo as a sweet. Centred on (0, 0), radius `r`, standing face on.
 */
function PnBiscuit({ r }: { r: number }) {
  const id = useSvgId("biscuit")
  const bumps = 14
  const edge = (cy: number) =>
    `${Array.from({ length: bumps }, (_, i) => {
      const a0 = (i / bumps) * Math.PI * 2
      const a1 = ((i + 0.5) / bumps) * Math.PI * 2
      const a2 = ((i + 1) / bumps) * Math.PI * 2
      const [x0, y0] = [Math.cos(a0) * r, cy + Math.sin(a0) * r]
      const [x1, y1] = [Math.cos(a1) * r * 1.12, cy + Math.sin(a1) * r * 1.12]
      const [x2, y2] = [Math.cos(a2) * r, cy + Math.sin(a2) * r]
      return `${i ? "" : `M${round(x0)} ${round(y0)} `}Q${round(x1)} ${round(y1)} ${round(x2)} ${round(y2)}`
    }).join(" ")} Z`
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor={lighter(L.honeyLight, 40)} />
          <stop offset="0.6" stopColor={L.honeyLight} />
          <stop offset="1" stopColor={L.honey} />
        </radialGradient>
      </defs>
      <ellipse cy={r * 1.05} rx={r * 1.05} ry={r * 0.22} fill={L.ink} opacity="0.2" />
      <path d={edge(r * 0.14)} fill={L.honeyDeep} />
      <path d={edge(0)} fill={`url(#${id})`} />
      <PnLogo size={r * 1.56} disc={PN.blue} ring={null} rim={null} dotted={r > 8} />
      <circle r={r * 0.78} fill="none" stroke="white" strokeWidth={r * 0.07} opacity="0.85" />
      <ellipse
        cx={-r * 0.32}
        cy={-r * 0.42}
        rx={r * 0.22}
        ry={r * 0.1}
        fill="white"
        opacity="0.45"
        transform={`rotate(-35 ${round(-r * 0.32)} ${round(-r * 0.42)})`}
      />
    </g>
  )
}

/** A wrapped candy, red with white stripes, centred on (0, 0), about 22 wide. */
function Candy() {
  const id = useSvgId("candy")
  const clip = useSvgId("candy-clip")
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={lighter(L.red, 45)} />
          <stop offset="0.5" stopColor={L.red} />
          <stop offset="1" stopColor={L.redDeep} />
        </radialGradient>
        <clipPath id={clip}>
          <ellipse rx="6" ry="5.2" />
        </clipPath>
      </defs>
      <path
        d="M-5 -1 L-11 -5 C-12 -2 -12 2 -11 5 L-5 1 Z M5 -1 L11 -5 C12 -2 12 2 11 5 L5 1 Z"
        fill={lighter(L.red, 25)}
      />
      <path
        d="M-5 0 L-10.5 -2.5 M-5 0 L-10.5 2.5 M5 0 L10.5 -2.5 M5 0 L10.5 2.5"
        stroke={L.redDeep}
        strokeWidth="0.5"
        opacity="0.6"
      />
      <ellipse rx="6" ry="5.2" fill={`url(#${id})`} />
      <g clipPath={`url(#${clip})`} fill={L.snow} opacity="0.9">
        <path d="M-7 4 L-2 -6 L0 -6 L-5 4 Z M-1 5 L4 -5 L6 -5 L1 5 Z" />
      </g>
      <ellipse
        cx="-2.2"
        cy="-2.4"
        rx="1.8"
        ry="0.9"
        fill="white"
        opacity="0.7"
        transform="rotate(-30 -2.2 -2.4)"
      />
    </g>
  )
}

/** A little parcel in night blue with a gold ribbon, its bottom centre at (0, 0). */
function Parcel({ w = 14, h = 11 }: { w?: number; h?: number }) {
  const id = useSvgId("parcel")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lighter(L.blueSoft, 25)} />
          <stop offset="1" stopColor={L.blue} />
        </linearGradient>
      </defs>
      <rect x={-w / 2} y={-h} width={w} height={h} rx="1.4" fill={`url(#${id})`} />
      <rect x="-1.4" y={-h} width="2.8" height={h} fill={L.gold} />
      <path
        d={`M0 ${-h} C-5 ${-h - 6} -8 ${-h - 1} 0 ${-h} C8 ${-h - 1} 5 ${-h - 6} 0 ${-h} Z`}
        fill={L.gold}
        stroke={L.goldDeep}
        strokeWidth="0.5"
      />
    </g>
  )
}

/** A bundle of hay tied with a red string, standing on (0, 0), about 44 wide. */
function Hay() {
  const id = useSvgId("hay")
  const straws = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12
    const top = -26 + scatter(i, 4) * 5
    const x = -5 + t * 10
    return `M${round(x)} ${round(top)} C${round(x + (t - 0.5) * 8)} -14 ${round((t - 0.5) * 30)} -6 ${round((t - 0.5) * 38)} -0.5`
  }).join(" ")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lighter(L.hay, 40)} />
          <stop offset="0.5" stopColor={L.hay} />
          <stop offset="1" stopColor={L.hayDeep} />
        </linearGradient>
      </defs>
      <ellipse cx="2" cy="0" rx="24" ry="3.2" fill={L.blue} opacity="0.25" />
      <path d="M-20 0 C-16 -8 -10 -16 -6 -26 L6 -26 C10 -16 16 -8 20 0 Z" fill={`url(#${id})`} />
      <path d={straws} stroke={L.hayDeep} strokeWidth="0.7" fill="none" opacity="0.7" />
      <path
        d="M-6 -26 C-8 -32 -10 -34 -13 -35 M-2 -26 C-2 -32 -1 -35 1 -37 M4 -26 C6 -31 9 -33 12 -33 M0 -26 C-4 -30 -5 -33 -5 -36"
        stroke={L.hay}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M-24 0.5 L-14 -1.5 M18 -1 L27 1" stroke={L.hayDeep} strokeWidth="0.9" strokeLinecap="round" />
      <path d="M-9.6 -15 C-3 -12.6 3 -12.6 9.6 -15 L10.4 -12.4 C3 -10 -3 -10 -10.4 -12.4 Z" fill={L.red} />
      <path
        d="M0 -12 C-2 -8 -4 -6 -6 -5 M0 -12 C2 -8 4 -6 6 -4.6"
        stroke={L.red}
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

// ---- the donkey ----------------------------------------------------------------------------------

/** A tapered leg from the body down to its hoof at y 116. */
function leg(x: number) {
  return `M${x - 5.5} 72 C${x - 6} 86 ${x - 3.5} 94 ${x - 4} 102 C${x - 4} 106 ${x - 3.6} 109 ${x - 3.6} 111 H${x + 3.6} C${x + 3.6} 109 ${x + 4.4} 106 ${x + 4.4} 102 C${x + 4.4} 94 ${x + 6} 86 ${x + 6} 72 Z`
}

const DONKEY_BODY =
  "M48 52 C48 40 62 34 82 34 C104 34 122 37 128 49 C133 59 131 72 122 78 C108 85 70 85 56 79 C49 75 48 64 48 52 Z"

/**
 * viewBox 0 0 150 120, facing left, hooves at y 116: a soft grey donkey with a pale muzzle and long
 * ears, a red blanket on its back and a wicker basket full of oranges, sweets, chocolate coins and a
 * parcel. `grazing` lowers its head to the ground.
 */
function Donkey({ grazing = false }: { grazing?: boolean }) {
  const id = useSvgId("donkey")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-coat`} gradientUnits="userSpaceOnUse" cx="70" cy="34" r="90">
          <stop offset="0" stopColor={L.coatLight} />
          <stop offset="0.55" stopColor={L.coat} />
          <stop offset="1" stopColor={L.coatDeep} />
        </radialGradient>
        <linearGradient id={`${id}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.coatDeep} />
          <stop offset="1" stopColor={darker(L.coatDeep, 25)} />
        </linearGradient>
        <linearGradient id={`${id}-near`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={L.coatLight} />
          <stop offset="1" stopColor={L.coat} />
        </linearGradient>
        <linearGradient id={`${id}-blanket`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(L.red, 15)} />
          <stop offset="1" stopColor={L.redDeep} />
        </linearGradient>
        <linearGradient id={`${id}-wicker`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lighter(L.wicker, 30)} />
          <stop offset="0.55" stopColor={L.wicker} />
          <stop offset="1" stopColor={L.wickerDeep} />
        </linearGradient>
        <clipPath id={`${id}-body`}>
          <path d={DONKEY_BODY} />
        </clipPath>
        <clipPath id={`${id}-basket`}>
          <path d="M70 52 H106 L101 78 C93 82 83 82 75 78 Z" />
        </clipPath>
      </defs>
      <ellipse cx="88" cy="116" rx="52" ry="4" fill={L.mantleDeep} opacity="0.25" />
      {/* The far legs, in shade. */}
      <path d={leg(64)} fill={`url(#${id}-far)`} />
      <path d={leg(118)} fill={`url(#${id}-far)`} />
      <path d="M60 111 h8 v5 h-8 Z M114 111 h8 v5 h-8 Z" fill={L.mane} />
      {/* The tail, swishing. */}
      <g className="lucia-tail">
        <path
          d="M128 50 C135 58 137 72 134 84"
          stroke={L.coat}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M134 82 C129 88 130 96 134 99 C138 96 139 88 134 82 Z" fill={L.mane} />
      </g>
      {/* The body, its belly paler, the haunch and the shoulder suggested. */}
      <path d={DONKEY_BODY} fill={`url(#${id}-coat)`} />
      <g clipPath={`url(#${id}-body)`}>
        <ellipse cx="88" cy="84" rx="40" ry="10" fill={L.muzzle} opacity="0.3" />
        <path
          d="M104 46 C118 50 124 64 118 82"
          stroke={L.coatDeep}
          strokeWidth="2"
          opacity="0.25"
          fill="none"
        />
        <path d="M60 44 C56 56 56 68 60 80" stroke={L.coatDeep} strokeWidth="2" opacity="0.2" fill="none" />
      </g>
      {/* The near legs. */}
      <path d={leg(56)} fill={`url(#${id}-near)`} />
      <path d={leg(110)} fill={`url(#${id}-near)`} />
      <path d="M52 111 h8 v5 h-8 Z M106 111 h8 v5 h-8 Z" fill={L.mane} />
      <path d="M51.6 110.6 h8.8 M105.6 110.6 h8.8" stroke={L.muzzle} strokeWidth="1.2" opacity="0.7" />
      {/* The blanket, trimmed in gold, with tassels. */}
      <path d="M66 35 C78 32 96 32 106 35 L108 64 C96 68 78 68 66 64 Z" fill={`url(#${id}-blanket)`} />
      <path d="M66 61 C78 65 96 65 108 61 L108 64 C96 68 78 68 66 64 Z" fill={L.gold} />
      <g fill={L.gold}>
        {[70, 78, 86, 94, 102].map((x) => (
          <path key={x} d={`M${x} 66.4 l-1.4 5 h2.8 Z`} />
        ))}
      </g>
      {/* The gifts heaped in the basket, then the basket in front of them. */}
      <g transform="translate(96 46) rotate(8)">
        <Parcel />
      </g>
      <g transform="translate(78 48)">
        <Orange r={6.4} />
      </g>
      <g transform="translate(90 50) rotate(-20)">
        <Coin r={5.2} />
      </g>
      <g transform="translate(100 52) rotate(28)">
        <Candy />
      </g>
      <g transform="translate(86 46) rotate(12)">
        <Orange r={5.6} />
      </g>
      <path d="M70 52 H106 L101 78 C93 82 83 82 75 78 Z" fill={`url(#${id}-wicker)`} />
      <g clipPath={`url(#${id}-basket)`}>
        <g stroke={L.wickerDeep} strokeWidth="1" fill="none" opacity="0.55">
          {[58, 64, 70, 76].map((y) => (
            <path key={y} d={`M68 ${y} Q88 ${y + 3} 108 ${y}`} />
          ))}
        </g>
        <g stroke={L.wickerDeep} strokeWidth="1.4" opacity="0.35">
          {[74, 80, 86, 92, 98, 104].map((x) => (
            <path key={x} d={`M${x} 52 L${x - 2} 82`} />
          ))}
        </g>
        <path d="M100 52 L94 82 H110 Z" fill={L.wickerDeep} opacity="0.3" />
      </g>
      <rect
        x="68"
        y="49.5"
        width="40"
        height="5"
        rx="2.5"
        fill={L.wicker}
        stroke={L.wickerDeep}
        strokeWidth="0.8"
      />
      <path d="M70 50.6 H104" stroke="white" strokeWidth="0.8" opacity="0.5" />
      {/* PoliNetwork's badge, in enamel with a brass rim, tied to the basket. */}
      <path d="M84 55.4 L88 59 L92 55.4" stroke={L.red} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <PnLogo x={88} y={66.5} size={14} ring={L.silver} rim={L.brass} />
      <ellipse
        cx="85"
        cy="62.6"
        rx="2.2"
        ry="1"
        fill="white"
        opacity="0.35"
        transform="rotate(-30 85 62.6)"
      />
      {/* The breast strap. */}
      <path d="M67 42 C61 50 57 58 55 66" stroke={L.wood} strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* The neck and head, lowered to the hay when grazing. */}
      <g transform={grazing ? "rotate(-52 60 48)" : undefined}>
        <g className={grazing ? "lucia-munch" : "lucia-nod"}>
          <path d="M50 60 C46 48 42 36 36 26 L52 17 C58 30 64 40 70 50 Z" fill={`url(#${id}-coat)`} />
          <path d="M48 12 C55 20 61 32 68 44 L71 41 C65 29 59 17 51 9 Z" fill={L.mane} />
          <path
            d="M51 13 l3 -2 M55 19 l3 -2 M59 26 l3 -2 M63 33 l3 -2"
            stroke={L.coatDeep}
            strokeWidth="1"
            opacity="0.6"
          />
          {/* The far ear, then the head. */}
          <path d="M47 15 C47 5 51 -7 57 -11 C59 -3 57 7 52 17 Z" fill={L.coatDeep} />
          <path
            d="M54 22 C52 13 44 9 37 11 C30 13 23 20 17 27 C12 33 11 40 16 43 C21 46 27 43 31 39 C37 34 46 31 52 29 Z"
            fill={`url(#${id}-coat)`}
          />
          <ellipse cx="19" cy="37" rx="9" ry="7.4" fill={L.muzzle} transform="rotate(-32 19 37)" />
          <ellipse cx="14.6" cy="36" rx="1.6" ry="1" fill={L.mane} transform="rotate(-50 14.6 36)" />
          <path
            d="M13.5 41.4 C16 43.2 19.6 43.4 22.4 42"
            stroke={L.coatDeep}
            strokeWidth="0.9"
            fill="none"
            strokeLinecap="round"
          />
          {/* A gentle eye, its lid and lashes. */}
          <ellipse cx="37" cy="20.5" rx="2.8" ry="2.2" fill={L.mane} />
          <circle cx="37.8" cy="19.8" r="0.8" fill="white" />
          <path
            d="M33.6 19.4 C35.4 17.4 38.6 17.2 40.6 19"
            stroke={L.coatDeep}
            strokeWidth="0.9"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M34 18.4 l-1 -1.4 M36 17.6 l-0.4 -1.6"
            stroke={L.mane}
            strokeWidth="0.6"
            strokeLinecap="round"
          />
          <circle cx="40" cy="22.4" r="5" fill={L.coatLight} opacity="0.25" />
          {/* The halter: red straps round the nose and the cheek, a ring for the rope. */}
          <path
            d="M23 30 C26 35 27 40 24.5 44.5 M45 15 C46 20 47.6 25 50 29 M24 33.4 L46 23"
            stroke={L.red}
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="24.6" cy="44.2" r="1.6" fill="none" stroke={L.gold} strokeWidth="1" />
          {/* The near ear, twitching now and then, and the forelock. */}
          <g className="lucia-ear">
            <path d="M40 14 C38 4 39 -9 44 -15 C48 -7 48 4 45.5 15 Z" fill={`url(#${id}-coat)`} />
            <path d="M41.6 11.6 C40.6 3 41.4 -5 44 -10 C46 -4 46 4 44.4 11.6 Z" fill="oklch(80% 0.04 30)" />
            <path d="M42.6 -11 C43 -13 43.6 -14.4 44 -15 C45 -13.8 45.8 -12 46.2 -10.6 Z" fill={L.mane} />
          </g>
          <path d="M42 13 C44 9 48 8 50 10 C48 11 46 12.6 45 15 Z" fill={L.mane} />
        </g>
      </g>
    </g>
  )
}

// ---- Saint Lucy --------------------------------------------------------------------------------

/**
 * viewBox 0 0 60 100, walking left, feet at y 98: Saint Lucy, kept simple and modest. A long blue
 * mantle with its hood over a white veil, a white dress with a red sash, her face calm in profile, a
 * faint golden halo; one hand holds the lantern out in front, the other the donkey's rope.
 */
function Lucia() {
  const id = useSvgId("lucia")
  return (
    <svg aria-hidden viewBox="0 0 60 100" className="block size-full" overflow="visible">
      <defs>
        <linearGradient id={`${id}-mantle`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={lighter(L.mantle, 30)} />
          <stop offset="0.45" stopColor={L.mantle} />
          <stop offset="1" stopColor={L.mantleDeep} />
        </linearGradient>
        <linearGradient id={`${id}-dress`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={L.snow} />
          <stop offset="1" stopColor={L.snowShade} />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={lighter(L.skin, 40)} />
          <stop offset="1" stopColor={L.skin} />
        </linearGradient>
      </defs>
      {/* A faint halo. */}
      <circle cx="30" cy="16" r="12.5" fill={L.candle} opacity="0.12" />
      <circle cx="30" cy="16" r="12.5" fill="none" stroke={L.gold} strokeWidth="1" opacity="0.55" />
      {/* The white dress showing at the front, and its red sash. */}
      <path d="M20 46 C19 64 17 82 15 97 H33 C31 82 29 64 28 46 Z" fill={`url(#${id}-dress)`} />
      <path
        d="M18 97 C18.6 95.6 22 95.4 23.6 97.4 Z M25 97.4 C25.6 96 29 95.8 30.6 97.6 Z"
        fill={L.woodDeep}
      />
      {/* The mantle, falling from the hood to the ground behind her. */}
      <path
        d="M30 4 C22 4 17 10 18 18 C18 26 20 32 22 38 C26 56 26 76 28 97 H50 C48 76 44 54 41 34 C41 20 39 4 30 4 Z"
        fill={`url(#${id}-mantle)`}
      />
      <path d="M30 40 C32 58 34 78 36 96" stroke={L.mantleDeep} strokeWidth="1" opacity="0.4" fill="none" />
      <path d="M38 34 C41 52 44 74 46 96" stroke={L.mantleDeep} strokeWidth="1" opacity="0.4" fill="none" />
      <path
        d="M22 22 C21 32 23 40 26 50"
        stroke={L.candle}
        strokeWidth="1.2"
        opacity="0.45"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M19 54 C21 53 24 53 28 54 L28 57.6 C24 56.6 21 56.6 19.4 57.6 Z" fill={L.red} />
      {/* The veil and the face in profile, eyes lowered. */}
      <path
        d="M21 10 C24 7 30 7 32 10 C33 14 33 22 31 28 C28 30 24 30 21.6 28 C20 22 19.6 15 21 10 Z"
        fill={L.snow}
      />
      <path
        d="M23.4 13.4 C23.4 11.6 25.6 10.8 27.6 11.6 C29 12.4 29.6 14.6 29.4 17 C29.2 20.4 27.6 23.2 25 23.4 C24 23.4 23.4 22.6 23.4 21.6 L22.4 21 L23.4 20 L22.2 17.2 Z"
        fill={`url(#${id}-face)`}
      />
      <path
        d="M23.8 15.6 Q25 16.4 26.2 15.8"
        stroke={L.coatDeep}
        strokeWidth="0.6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M24 20.6 Q24.8 21 25.4 20.6"
        stroke={L.red}
        strokeWidth="0.5"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="26.8" cy="18.4" r="1.2" fill={L.red} opacity="0.15" />
      {/* The hood framing it. */}
      <path
        d="M30 4 C22 4 18 10 18.6 17 C19.6 12 22.4 8.6 27 8.2 C31 8 33.4 11 33.6 15 C34 20 33 26 31 30 C35 28 38 22 38 15 C38 8 35 4 30 4 Z"
        fill={`url(#${id}-mantle)`}
      />
      {/* The arm holding the rope, behind. */}
      <path
        d="M36 36 C40 40 44 44 48 46"
        stroke={L.mantleDeep}
        strokeWidth="4.4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="49" cy="46.6" r="2" fill={L.skin} />
      {/* The arm reaching forward with the lantern. */}
      <path
        d="M26 32 C22 36 17 40 12 42"
        stroke={L.mantle}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M26 31 C22 35 17 39 12.4 40.6"
        stroke={L.candle}
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />
      <circle cx="10.6" cy="42.6" r="2.2" fill={L.skin} />
    </svg>
  )
}

// ---- the town on the hill and the house ----------------------------------------------------------

/**
 * viewBox 0 0 420 96, standing on y 96: Bergamo's Città Alta on its hill, inside the Venetian walls:
 * the Campanone, the domes of the cathedral and the Colleoni chapel, bell towers and the Rocca, a few
 * windows still lit.
 */
function CittaAlta() {
  const id = useSvgId("citta")
  const lit = [
    [148, 58],
    [162, 62],
    [190, 56],
    [214, 60],
    [238, 57],
    [262, 63],
    [282, 60],
    [176, 66],
    [252, 67],
    [302, 64],
  ]
  return (
    <svg aria-hidden viewBox="0 0 420 96" className="block size-full" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(33% 0.07 252)" />
          <stop offset="1" stopColor="oklch(27% 0.065 254)" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        {/* The hill and the walls round it. */}
        <path d="M0 96 C50 84 90 74 126 70 L300 70 C336 74 380 84 420 96 Z" />
        {/* Houses packed along the ridge. */}
        <path d="M128 70 V60 L136 55 L144 60 V56 H160 V62 L168 57 L176 62 V58 H196 V70 Z M222 70 V58 L232 53 L242 58 V60 H264 V56 L272 52 L280 56 V62 H300 V70 Z" />
        {/* The cathedral's dome, the Colleoni chapel's dome with its lantern, a bell tower. */}
        <path d="M150 58 C150 48 166 48 166 58 Z M157.4 48.6 V44 H158.6 V48.6 Z" />
        <path d="M178 60 V54 H196 V60 Z M180 54 C180 44 194 44 194 54 Z M185.6 45 V39 H188.4 V45 Z M186.4 39 V35 H187.6 V39 Z" />
        <path d="M200 70 V40 H206 V70 Z M199 40 L203 33 L207 40 Z" />
        {/* The Campanone, tall and square, its bell chamber and little roof. */}
        <path d="M214 70 V30 H226 V70 Z M213 30 H227 V27 H213 Z M215 27 L220 20 L225 27 Z" />
        {/* Santa Maria Maggiore's bell tower and the Torre del Gombito. */}
        <path d="M244 64 V36 H250 V64 Z M243 36 L247 26 L251 36 Z M262 66 V42 H268 V66 Z M261 42 H269 V40 H261 Z" />
        {/* The Rocca on its spur, with its round keep. */}
        <path d="M296 70 V58 H322 V70 Z M304 58 V48 H316 V58 Z M302 48 H318 V45 H302 Z" />
      </g>
      <path
        d="M100 79 C112 75 122 72 130 71.5 H296 C306 72 318 75 330 79"
        stroke={L.haze}
        strokeWidth="1.4"
        opacity="0.5"
        fill="none"
      />
      <path d="M96 84 L132 74 H294 L334 84" stroke="oklch(24% 0.06 255)" strokeWidth="4" fill="none" />
      <path d="M215 31 V69 M199.6 41 V69" stroke={L.haze} strokeWidth="0.8" opacity="0.5" />
      <g fill={L.candle}>
        {lit.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="2.2" height="2.6" opacity="0.85" />
        ))}
        <rect x="218.4" y="32" width="3.2" height="4" rx="1.6" opacity="0.9" className="lucia-window" />
      </g>
    </svg>
  )
}

/**
 * viewBox 0 0 120 112, standing on y 112: the corner of an old stone house, its roof under snow, a
 * lit window with green shutters, the door, and on the step the hay and a plate of biscuits left out.
 */
function House() {
  const id = useSvgId("house")
  return (
    <svg aria-hidden viewBox="0 0 120 112" className="block size-full" overflow="visible">
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="oklch(48% 0.04 60)" />
          <stop offset="1" stopColor="oklch(34% 0.04 250)" />
        </linearGradient>
        <radialGradient id={`${id}-pane`} cx="0.5" cy="0.6" r="0.7">
          <stop offset="0" stopColor={L.flame} />
          <stop offset="0.5" stopColor={L.candle} />
          <stop offset="1" stopColor={L.honey} />
        </radialGradient>
        <radialGradient id={`${id}-spill`}>
          <stop offset="0" stopColor={L.candle} stopOpacity="0.5" />
          <stop offset="1" stopColor={L.candle} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Walls, the roof and its snow. */}
      <path d="M0 112 V40 H92 V112 Z" fill={`url(#${id}-wall)`} />
      <g stroke="oklch(30% 0.03 250)" strokeWidth="0.8" opacity="0.35">
        <path d="M0 56 H20 M30 72 H50 M60 50 H80 M4 92 H24 M66 96 H88 M40 104 H56" />
      </g>
      <path d="M-6 42 L46 16 L98 42 Z" fill="oklch(34% 0.07 30)" />
      <path
        d="M-8 43 C-8 38 4 36 10 33 C20 28 32 22 40 17 C44 14 48 14 52 17 C62 23 78 31 92 37 C98 39 100 42 100 44 C90 44 84 47 78 45 C70 47 62 44 56 46 C48 44 40 47 32 45 C24 47 16 44 8 46 C2 45 -4 46 -8 43 Z"
        fill={L.snow}
      />
      <path
        d="M52 17 C62 23 78 31 92 37 C98 39 100 42 100 44 C90 44 84 47 78 45"
        stroke={L.snowShade}
        strokeWidth="1.4"
        fill="none"
      />
      {/* The lit window with its shutters, its light on the snow. */}
      <ellipse cx="40" cy="112" rx="34" ry="8" fill={`url(#${id}-spill)`} className="lucia-window" />
      <rect
        x="30"
        y="56"
        width="20"
        height="24"
        rx="1.5"
        fill={`url(#${id}-pane)`}
        className="lucia-window"
      />
      <path d="M40 56 V80 M30 68 H50" stroke="oklch(38% 0.05 55)" strokeWidth="1.6" />
      <rect x="22" y="56" width="8" height="24" fill="oklch(42% 0.07 160)" />
      <rect x="50" y="56" width="8" height="24" fill="oklch(36% 0.07 160)" />
      <path
        d="M22 60 h8 M22 64 h8 M22 68 h8 M22 72 h8 M22 76 h8 M50 60 h8 M50 64 h8 M50 68 h8 M50 72 h8 M50 76 h8"
        stroke="black"
        strokeWidth="0.6"
        opacity="0.25"
      />
      <path d="M26 80 H54 V83 H26 Z" fill="oklch(60% 0.03 70)" />
      <path d="M25 79.5 C30 77 50 77 55 79.5 V81 H25 Z" fill={L.snow} />
      {/* The door, arched. */}
      <path d="M66 112 V82 C66 72 84 72 84 82 V112 Z" fill="oklch(32% 0.06 45)" />
      <path d="M75 76 V112" stroke="oklch(24% 0.05 45)" strokeWidth="1" />
      <circle cx="80" cy="96" r="1.2" fill={L.brass} />
      {/* The step, the hay and a plate of biscuits for the saint. */}
      <rect x="60" y="108" width="34" height="4" fill="oklch(62% 0.02 250)" />
      <g transform="translate(102 112) scale(0.62)">
        <Hay />
      </g>
      <ellipse cx="86" cy="107" rx="7" ry="1.8" fill={L.silver} stroke={L.silverDeep} strokeWidth="0.6" />
      <circle cx="83.4" cy="105.6" r="2" fill={L.honey} />
      <g transform="translate(88 104.6)">
        <PnBiscuit r={2.8} />
      </g>
    </svg>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

const STARS = Array.from({ length: 30 }, (_, i) => ({
  left: round(scatter(i, 1) * 100),
  top: round(4 + scatter(i, 2) * 58),
  size: round(1 + scatter(i, 3) * 1.8),
  twinkle: i % 4 === 0,
  delay: round(-scatter(i, 4) * 5),
  duration: round(3.2 + scatter(i, 5) * 3),
  warm: scatter(i, 6) > 0.7,
}))

const SPARKLES = [
  { left: "14%", top: "18%", size: 12, delay: 0 },
  { left: "62%", top: "9%", size: 9, delay: -1.6 },
  { left: "86%", top: "38%", size: 10, delay: -2.8 },
  { left: "36%", top: "44%", size: 8, delay: -0.9 },
]

function flakes(count: number, salt: number, fall: string, stars: boolean) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      left: round(scatter(i, salt) * 100),
      star: stars && scatter(i, salt + 6) > 0.7,
      size: [3.5, 5, 6.5][layer] as number,
      opacity: [0.5, 0.7, 0.9][layer] as number,
      duration: round(([28, 21, 16][layer] as number) + scatter(i, salt + 2) * 6),
      delay: round(-scatter(i, salt + 3) * 30),
      drift: Math.round((scatter(i, salt + 4) - 0.5) * 70),
      fall,
    }
  })
}

const SCENE_FLAKES = flakes(14, 17, "calc(100svh + 2rem)", false)
const BOX_FLAKES = flakes(14, 37, "17rem", true)

/** Soft snow, and in small boxes a few little gold stars among it. */
function Snowfall({ items }: { items: ReturnType<typeof flakes> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((flake, i) =>
        flake.star ? (
          <svg
            aria-hidden
            // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
            key={i}
            viewBox="0 0 20 20"
            width={flake.size * 2}
            height={flake.size * 2}
            className="lucia-fall absolute -top-5"
            style={
              {
                left: `${flake.left}%`,
                animationDuration: `${flake.duration}s`,
                animationDelay: `${flake.delay}s`,
                "--drift": `${flake.drift}px`,
                "--fall": flake.fall,
              } as CSSProperties
            }
          >
            <path d={SPARKLE_PATH} fill={L.gold} />
          </svg>
        ) : (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
            key={i}
            className="lucia-fall absolute -top-5 block rounded-full"
            style={
              {
                left: `${flake.left}%`,
                width: flake.size,
                height: flake.size,
                opacity: flake.opacity,
                background: `radial-gradient(circle at 35% 35%, white 0 35%, ${mix(L.ice, "transparent", 70)})`,
                animationDuration: `${flake.duration}s`,
                animationDelay: `${flake.delay}s`,
                "--drift": `${flake.drift}px`,
                "--fall": flake.fall,
              } as CSSProperties
            }
          />
        ),
      )}
    </div>
  )
}

/** A thin crescent moon, silver with a warm edge, in a 0 0 100 100 box. */
function Crescent() {
  const id = useSvgId("crescent")
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={L.silver} />
          <stop offset="1" stopColor={L.honeyLight} />
        </linearGradient>
      </defs>
      <path d="M62 6 A45 45 0 1 0 95 74 A37 37 0 1 1 62 6 Z" fill={`url(#${id})`} />
    </>
  )
}

/** Lombard poplars: tall, narrow, dark against the snow. viewBox 0 0 20 80, standing on (10, 80). */
function Poplar() {
  return (
    <path
      d="M9.4 80 V70 C5 64 3 50 4 36 C5 20 8 8 10 2 C12 8 15 20 16 36 C17 50 15 64 10.6 70 V80 Z"
      fill="oklch(27% 0.05 245)"
    />
  )
}

const POPLARS = [
  { left: "6%", h: 46 },
  { left: "10%", h: 54 },
  { left: "14%", h: 40 },
  { left: "71%", h: 50 },
  { left: "75%", h: 42 },
  { left: "79%", h: 56 },
  { left: "83%", h: 44 },
]

/** Hoofprints and footprints left in the snow behind the saint and the donkey. */
const PRINTS = Array.from({ length: 7 }, (_, i) => ({ x: 10 + i * 14, y: 8 + (i % 2) * 5 }))

function Countryside() {
  const back = useSvgId("snow-back")
  const front = useSvgId("snow-front")
  const pool = useSvgId("pool")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[max(10.5rem,24svh)]">
      {/* The town on the far hill, and the poplars on the fields. */}
      <div className="absolute bottom-[56%] left-1/2 h-[80px] w-[350px] -translate-x-[46%]">
        <CittaAlta />
      </div>
      <svg
        aria-hidden
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={back} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(60% 0.05 250)" />
            <stop offset="0.5" stopColor="oklch(50% 0.06 252)" />
          </linearGradient>
        </defs>
        <path d="M0 130 C300 100 600 104 900 124 S1400 96 1600 112 V300 H0 Z" fill={`url(#${back})`} />
        <path
          d="M0 130 C300 100 600 104 900 124 S1400 96 1600 112"
          stroke={L.ice}
          strokeWidth="2"
          opacity="0.5"
          fill="none"
        />
      </svg>
      {POPLARS.map((tree) => (
        <svg
          aria-hidden
          key={tree.left}
          viewBox="0 0 20 80"
          className="absolute -translate-x-1/2"
          style={{ left: tree.left, bottom: "52%", width: tree.h / 4, height: tree.h }}
        >
          <Poplar />
        </svg>
      ))}
      <svg
        aria-hidden
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(88% 0.03 248)" />
            <stop offset="0.6" stopColor="oklch(76% 0.045 252)" />
            <stop offset="1" stopColor="oklch(68% 0.05 254)" />
          </linearGradient>
          <radialGradient id={pool} cx="0.8" cy="0.85" r="0.4">
            <stop offset="0" stopColor={L.candle} stopOpacity="0.45" />
            <stop offset="1" stopColor={L.candle} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M0 196 C300 160 640 168 940 186 S1420 150 1600 168 V300 H0 Z" fill={`url(#${front})`} />
        <path
          d="M0 196 C300 160 640 168 940 186 S1420 150 1600 168"
          stroke="white"
          strokeWidth="2.4"
          opacity="0.8"
          fill="none"
        />
        <rect x="0" y="140" width="1600" height="160" fill={`url(#${pool})`} />
      </svg>
      <div className="absolute bottom-[3%] -left-3 h-[104px] w-[112px]">
        <House />
      </div>
      {/* Saint Lucy leading the donkey, her lantern lighting the way. */}
      <div className="absolute right-[3%] bottom-[5%] h-[92px] w-[170px]">
        <svg aria-hidden viewBox="0 0 170 92" className="absolute inset-0 size-full" overflow="visible">
          <g fill={L.snowNight} opacity="0.6">
            {PRINTS.map((print) => (
              <ellipse key={print.x} cx={150 + print.x} cy={86 + print.y * 0.4} rx="2.6" ry="1.2" />
            ))}
          </g>
          <g transform="translate(14 46)">
            <Glow r={46} />
          </g>
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 150 120"
          className="absolute right-0 bottom-0 h-[82px] w-[103px]"
          overflow="visible"
        >
          <Donkey />
        </svg>
        <div className="absolute bottom-0 left-[14px] h-[84px] w-[50px]">
          <Lucia />
          <svg aria-hidden viewBox="0 0 60 100" className="absolute inset-0 size-full" overflow="visible">
            <g transform="translate(10.6 43)">
              <g className="lucia-swing">
                <g transform="scale(0.5)">
                  <Lantern />
                </g>
              </g>
            </g>
          </svg>
        </div>
        {/* The rope from her hand to the halter. */}
        <svg aria-hidden viewBox="0 0 170 92" className="absolute inset-0 size-full" overflow="visible">
          <path d="M55 39 C62 48 70 50 80 44" stroke={L.wood} strokeWidth="0.9" fill="none" />
        </svg>
      </div>
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: L.blue }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(36rem 16rem at 82% 100%, oklch(80% 0.12 78 / 0.3), transparent 70%), radial-gradient(60rem 22rem at 35% 100%, oklch(62% 0.06 244 / 0.45), transparent 75%), linear-gradient(to bottom, ${L.nightTop} 0%, ${L.night} 32%, ${L.blue} 68%, oklch(38% 0.08 250) 100%)`,
        }}
      >
        {/* A faint band of the Milky Way across the sky. */}
        <span
          className="absolute top-[8%] left-[-20%] block h-[28%] w-[140%] -rotate-[18deg]"
          style={{
            background: `radial-gradient(closest-side, ${mix(L.ice, "transparent", 12)}, ${mix(L.ice, "transparent", 5)} 60%, transparent)`,
          }}
        />
        {STARS.map((star) => (
          <span
            key={`${star.left}-${star.top}`}
            className={star.twinkle ? "lucia-twinkle absolute rounded-full" : "absolute rounded-full"}
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size,
              height: star.size,
              background: star.warm ? L.candle : L.silver,
              boxShadow: `0 0 ${star.size * 2.5}px ${mix(star.warm ? L.candle : L.ice, "transparent", 55)}`,
              opacity: star.twinkle ? undefined : 0.6,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
        {SPARKLES.map((sparkle) => (
          <svg
            aria-hidden
            key={sparkle.left}
            viewBox="0 0 20 20"
            className="lucia-twinkle absolute"
            style={{
              left: sparkle.left,
              top: sparkle.top,
              width: sparkle.size,
              animationDelay: `${sparkle.delay}s`,
            }}
          >
            <path d={SPARKLE_PATH} fill={L.silver} />
          </svg>
        ))}
        {/* The thin moon, high on the right. */}
        <div className="absolute top-[max(5.5rem,12svh)] right-[12%] size-16">
          <span
            className="lucia-halo absolute -inset-[90%] block rounded-full"
            style={{
              background: `radial-gradient(closest-side, ${mix(L.ice, "transparent", 22)}, transparent)`,
            }}
          />
          <svg aria-hidden viewBox="0 0 100 100" className="relative block size-full -rotate-12">
            <Crescent />
          </svg>
        </div>
        <Countryside />
        <Snowfall items={SCENE_FLAKES} />
      </div>
    </div>
  )
}

// ---- the waiting screen: the donkey eating the children's hay, by the lantern ----------------------

const HERO_STARS = Array.from({ length: 16 }, (_, i) => ({
  x: round(40 + scatter(i, 21) * 180),
  y: round(10 + scatter(i, 22) * 90),
  r: round(0.6 + scatter(i, 23) * 0.8),
}))

const HERO_SPARKLES = [
  { x: 84, y: 34, size: 8, delay: 0 },
  { x: 150, y: 20, size: 6, delay: -1.3 },
  { x: 214, y: 100, size: 7, delay: -2.4 },
]

const HERO_FLAKES = [
  { x: 70, y: -8, r: 1.6, drift: 10, duration: 10, delay: -1 },
  { x: 112, y: -30, r: 1.2, drift: -8, duration: 12, delay: -6 },
  { x: 156, y: -12, r: 1.8, drift: 10, duration: 9, delay: -3.5 },
  { x: 198, y: -40, r: 1.3, drift: -10, duration: 11, delay: -8 },
  { x: 92, y: -50, r: 1.1, drift: 6, duration: 13, delay: -4 },
  { x: 140, y: -24, r: 1.5, drift: -6, duration: 10.5, delay: -0.5 },
]

function Hero() {
  const sky = useSvgId("hero-sky")
  const pane = useSvgId("hero-window")
  const ground = useSvgId("hero-ground")
  const shadow = useSvgId("hero-shadow")
  const post = useSvgId("hero-post")
  const pool = useSvgId("hero-pool")
  const halo = useSvgId("hero-halo")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 206" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L.nightTop} />
            <stop offset="0.55" stopColor={L.blue} />
            <stop offset="1" stopColor="oklch(48% 0.08 248)" />
          </linearGradient>
          <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" />
            <stop offset="0.55" stopColor={L.snow} />
            <stop offset="1" stopColor={L.snowShade} />
          </linearGradient>
          <radialGradient id={shadow}>
            <stop offset="0" stopColor={L.ink} stopOpacity="0.22" />
            <stop offset="1" stopColor={L.ink} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={post} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={lighter(L.wood, 25)} />
            <stop offset="1" stopColor={L.woodDeep} />
          </linearGradient>
          <radialGradient id={pool}>
            <stop offset="0" stopColor={L.honey} stopOpacity="0.45" />
            <stop offset="1" stopColor={L.honey} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={halo}>
            <stop offset="0" stopColor={L.ice} stopOpacity="0.4" />
            <stop offset="1" stopColor={L.ice} stopOpacity="0" />
          </radialGradient>
          <clipPath id={pane}>
            <circle cx="130" cy="100" r="94" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="199" rx="118" ry="8" fill={`url(#${shadow})`} />

        {/* A round window on the night: stars, the thin moon, Città Alta on its hill, snow falling. */}
        <g clipPath={`url(#${pane})`}>
          <rect x="30" y="0" width="200" height="200" fill={`url(#${sky})`} />
          <ellipse
            cx="130"
            cy="58"
            rx="120"
            ry="28"
            fill={L.ice}
            opacity="0.045"
            transform="rotate(-18 130 58)"
          />
          {HERO_STARS.map((star) => (
            <circle
              key={`${star.x}-${star.y}`}
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill={L.silver}
              opacity="0.85"
            />
          ))}
          <circle cx="186" cy="46" r="30" fill={`url(#${halo})`} className="lucia-halo" />
          <svg aria-hidden x="172" y="30" width="30" height="30" viewBox="0 0 100 100" overflow="visible">
            <g transform="rotate(-12 50 50)">
              <Crescent />
            </g>
          </svg>
          <svg aria-hidden x="10" y="86" width="250" height="57" viewBox="0 0 420 96" overflow="visible">
            <CittaAlta />
          </svg>
          <path
            d="M30 150 C70 138 110 134 150 140 C180 144 210 136 232 134 V200 H30 Z"
            fill="oklch(70% 0.05 250)"
          />
          <path
            d="M30 150 C70 138 110 134 150 140 C180 144 210 136 232 134"
            stroke="white"
            strokeWidth="1.4"
            opacity="0.7"
            fill="none"
          />
          {HERO_FLAKES.map((flake) => (
            <circle
              key={flake.x}
              cx={flake.x}
              cy={flake.y}
              r={flake.r}
              fill="white"
              className="lucia-flake"
              style={
                {
                  animationDuration: `${flake.duration}s`,
                  animationDelay: `${flake.delay}s`,
                  "--drift": `${flake.drift}px`,
                } as CSSProperties
              }
            />
          ))}
        </g>
        <circle cx="130" cy="100" r="94" fill="none" stroke="white" strokeWidth="3" opacity="0.9" />

        {/* The snowy ground in front, warm where the lantern shines on it. */}
        <path
          d="M14 174 C26 158 62 150 98 152 C116 153 126 148 142 148 C180 148 224 154 246 174 C248 188 212 199 130 199 C48 199 12 188 14 174 Z"
          fill={`url(#${ground})`}
        />
        <ellipse cx="66" cy="182" rx="56" ry="14" fill={`url(#${pool})`} className="lucia-glow" />
        <path
          d="M20 170 C34 158 66 152 98 153"
          stroke="white"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* The lantern hanging from a wooden post, swinging gently. */}
        <g transform="translate(58 104)">
          <Glow r={54} strength={0.7} />
        </g>
        <path d="M40 188 V92 M38 96 H64" stroke={`url(#${post})`} strokeWidth="5" strokeLinecap="round" />
        <path d="M46 96 L40 104" stroke={L.woodDeep} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M37 92 C38 88 42 88 43 92 Z M36 95 C40 92 56 92 66 94 C62 96 44 96 36 95 Z" fill={L.snow} />
        <ellipse cx="40" cy="188" rx="9" ry="2" fill={L.snowShade} />
        <g transform="translate(60 98)">
          <g className="lucia-swing">
            <Lantern />
          </g>
        </g>

        {/* The donkey with its baskets of gifts, head down in the children's hay. */}
        <g transform="translate(104 86) scale(0.92)">
          <Donkey grazing />
        </g>
        <g transform="translate(116 184)">
          <Hay />
        </g>
        <g transform="translate(84 186)">
          <Orange r={5.5} />
        </g>
        <g transform="translate(140 190) rotate(-12)">
          <Coin r={5} />
        </g>
        <g transform="translate(66 187) rotate(-8)">
          <PnBiscuit r={8} />
        </g>

        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill="white"
              className="lucia-twinkle"
              style={{ animationDelay: `${sparkle.delay}s` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** Saint Lucy's crown of light: a wreath of leaves with three candles burning on it. */
function Topper() {
  const leaves = [-12, -8, -4, 0, 4, 8, 12]
  return (
    <g>
      {[-7, 0, 7].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={i === 1 ? -18 : -15} r="4.2" fill={L.candle} opacity="0.35" />
          <rect
            x={x - 1.7}
            y={i === 1 ? -14 : -11}
            width="3.4"
            height={i === 1 ? 12 : 9}
            rx="1"
            fill={L.snow}
            stroke={L.snowShade}
            strokeWidth="0.5"
          />
          <path
            d={`M${x} ${i === 1 ? -20.5 : -17.5} C${x + 1.6} ${i === 1 ? -18 : -15} ${x + 1.6} ${i === 1 ? -15.6 : -12.6} ${x} ${i === 1 ? -15 : -12} C${x - 1.6} ${i === 1 ? -15.6 : -12.6} ${x - 1.6} ${i === 1 ? -18 : -15} ${x} ${i === 1 ? -20.5 : -17.5} Z`}
            fill={L.honey}
          />
        </g>
      ))}
      <ellipse cx="0" cy="-1" rx="13.5" ry="3.8" fill={L.leafDeep} />
      {leaves.map((x, i) => (
        <ellipse
          key={x}
          cx={x}
          cy={-1.5 + (i % 2) * 1.2}
          rx="3.2"
          ry="1.6"
          fill={i % 2 ? L.leaf : lighter(L.leaf, 25)}
          transform={`rotate(${i % 2 ? 25 : -25} ${x} ${-1.5 + (i % 2) * 1.2})`}
        />
      ))}
      <circle cx="-6" cy="0.6" r="1.1" fill={L.red} />
      <circle cx="5" cy="0.4" r="1.1" fill={L.red} />
    </g>
  )
}

function Particles() {
  return <Snowfall items={BOX_FLAKES} />
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px)`
const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const santaLuciaLook: Look = {
  id: "santa-lucia",
  Scene,
  strip: false,
  night: true,
  cards: true,
  motif: LANTERN,
  colors: {
    light: L.honeyLight,
    main: L.honey,
    deep: L.honeyDeep,
    accent: L.silver,
    accentDeep: L.silverDeep,
    accentInk: L.ink,
    ink: L.ink,
  },
  snowy: true,
  wheel: {
    segments: [
      { fill: L.night, text: L.honeyLight },
      { fill: L.honey, text: L.night },
      { fill: PN.blue, text: L.white },
      { fill: L.snow, text: L.ink },
      { fill: L.redDeep, text: L.white },
      { fill: L.honeyLight, text: L.ink },
    ],
    mine: { fill: L.orange, text: L.night },
    rim: L.night,
    seam: L.honeyLight,
    bulbs: [L.candle, L.white, L.honey, L.orange],
  },
  confetti: [L.honey, L.white, L.silver, L.orange, L.red, PN.blue, L.candle],
  bars: {
    mine: stripes(L.honey, L.honeyLight),
    other: stripes(L.haze, L.ice),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen(L.blueSoft, L.night), text: L.white },
    weak: { fill: sheen(L.snow, L.ice), text: L.ink },
    mine: { fill: sheen(L.honeyLight, L.honey), text: L.night },
    cap: null,
  },
  podium: [
    { fill: sheen(L.honeyLight, L.honeyDeep), text: L.night },
    { fill: sheen(L.silver, L.silverDeep), text: L.night },
    { fill: sheen(L.orange, L.orangeDeep), text: L.night },
  ],
  Hero,
  Topper,
  Particles,
}
