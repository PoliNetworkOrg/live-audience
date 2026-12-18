import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./epiphany.css"

/**
 * La Befana, 6 January: a dusk sky from plum to amber, a big soft moon with the kind old witch flying
 * across it on her broom, old Italian rooftops with smoking chimneys and a string of stockings full of
 * sweets, wrapped candies falling. Plum as the main hue, candy gold as the accent, pink and mint.
 * She brings PoliNetwork's sweets too: candies and a lollipop that are the logo in blue sugar, chocolate
 * coins stamped with its network, dropping from her sack as she flies.
 */

const B = {
  // The plum, light to deep, and the night above it…
  mauve: "oklch(84% 0.06 340)",
  plumLight: "oklch(66% 0.13 342)",
  plum: "oklch(47% 0.15 332)",
  plumDeep: "oklch(33% 0.11 325)",
  aubergine: "oklch(25% 0.07 318)",
  night: "oklch(17% 0.05 292)",
  ink: "oklch(35% 0.12 330)",
  // …candy gold…
  amberLight: "oklch(92% 0.075 84)",
  amber: "oklch(81% 0.145 72)",
  amberDeep: "oklch(64% 0.15 54)",
  // …and the sweets' pink and mint.
  pink: "oklch(81% 0.105 355)",
  pinkDeep: "oklch(64% 0.17 358)",
  mint: "oklch(88% 0.08 170)",
  mintDeep: "oklch(69% 0.11 174)",
  cream: "oklch(97.5% 0.022 85)",
  creamDeep: "oklch(88% 0.045 75)",
  coal: "oklch(24% 0.018 300)",
  moon: "oklch(96.5% 0.045 92)",
  straw: "oklch(78% 0.11 80)",
  strawDeep: "oklch(56% 0.1 60)",
  wood: "oklch(50% 0.075 52)",
  woodDeep: "oklch(33% 0.05 45)",
  white: "oklch(100% 0 0)",
}

/** A wrapped candy, its two ends twisted and fanned: one clean outline, so it can take a stroke. */
const CANDY =
  "M5.9 8.6 C6.8 5.6 13.2 5.6 14.1 8.6 L14.8 9.1 L18.8 5.6 C19.4 5.2 19.9 5.6 19.7 6.3 L18.9 8.1 L19.8 10 L18.9 11.9 L19.7 13.7 C19.9 14.4 19.4 14.8 18.8 14.4 L14.8 10.9 L14.1 11.4 C13.2 14.4 6.8 14.4 5.9 11.4 L5.2 10.9 L1.2 14.4 C0.6 14.8 0.1 14.4 0.3 13.7 L1.1 11.9 L0.2 10 L1.1 8.1 L0.3 6.3 C0.1 5.6 0.6 5.2 1.2 5.6 L5.2 9.1 Z"

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const round = (value: number) => Math.round(value * 100) / 100
const lighter = (color: string, amount: number) => mix(color, "white", 100 - amount)
const darker = (color: string, amount: number) => mix(color, "black", 100 - amount)

// ---- sweets -----------------------------------------------------------------------------------

type Flavour = { color: string; stripe: string | null; logo?: boolean }

/** PoliNetwork's candy: the logo in blue sugar, in clear blue cellophane. */
const PN_FLAVOUR: Flavour = { color: PN.blue, stripe: null, logo: true }

/** The flavours of the candies: wrapper, its stripe (or none). */
const FLAVOURS: Flavour[] = [
  { color: B.pinkDeep, stripe: B.pink },
  { color: B.mintDeep, stripe: B.cream },
  { color: B.amber, stripe: null },
  { color: B.plum, stripe: B.plumLight },
  { color: B.cream, stripe: B.pinkDeep },
]

/**
 * A wrapped candy in the motif's 0 0 20 20 box: crinkled cellophane ends, a round sweet with a
 * stripe twisting round it (or, for `logo`, PoliNetwork's logo), a shine.
 */
function Candy({ color, stripe, logo = false }: { color: string; stripe: string | null; logo?: boolean }) {
  const body = useSvgId("candy")
  const clip = useSvgId("candy-clip")
  return (
    <g>
      <defs>
        <radialGradient id={body} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={lighter(color, 55)} />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor={darker(color, 32)} />
        </radialGradient>
        <clipPath id={clip}>
          <ellipse cx="10" cy="10" rx="4.5" ry="4.25" />
        </clipPath>
      </defs>
      <path d={CANDY} fill={lighter(color, 35)} />
      <path d={CANDY} fill="none" stroke={darker(color, 25)} strokeWidth="0.5" strokeLinejoin="round" />
      {/* The pleats of the twisted ends. */}
      <path
        d="M5.4 9.6 L1.4 7 M5.4 10.4 L1.4 13 M5.4 10 L0.9 10 M14.6 9.6 L18.6 7 M14.6 10.4 L18.6 13 M14.6 10 L19.1 10"
        stroke={darker(color, 22)}
        strokeWidth="0.45"
        strokeLinecap="round"
        opacity="0.6"
      />
      <ellipse cx="10" cy="10" rx="4.5" ry="4.25" fill={`url(#${body})`} />
      {logo && <PnLogo x={10} y={10} size={8.8} disc={`url(#${body})`} rim={null} dotted={false} />}
      {stripe && (
        <g clipPath={`url(#${clip})`} fill={stripe}>
          <path d="M6.5 15 C8 11 10 8 13.5 5.4 L15 6.4 C11.8 9 9.8 12 8.4 15.6 Z" />
          <path d="M3.5 12 C5 9.5 6.8 7.4 9 5.6 L10.2 6.2 C8 8 6.2 10.2 4.8 12.8 Z" opacity="0.85" />
        </g>
      )}
      <ellipse
        cx="8.4"
        cy="8.1"
        rx="1.7"
        ry="0.9"
        fill="white"
        opacity="0.75"
        transform="rotate(-28 8.4 8.1)"
      />
    </g>
  )
}

/** A lollipop's swirl: an Archimedean spiral, `turns` times round, from the centre out to `r`. */
function spiral(cx: number, cy: number, r: number, turns: number) {
  const steps = Math.round(turns * 24)
  let d = `M${cx} ${cy}`
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const angle = t * turns * Math.PI * 2
    d += ` L${round(cx + Math.cos(angle) * r * t)} ${round(cy + Math.sin(angle) * r * t)}`
  }
  return d
}

const SWIRL = spiral(0, 0, 14.5, 3.2)

/** A swirly lollipop, its disc centred on (0, 0), the stick going down `stick` long. */
function Lollipop({ stick }: { stick: number }) {
  const disc = useSvgId("lolly")
  return (
    <g>
      <defs>
        <radialGradient id={disc} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={lighter(B.pink, 40)} />
          <stop offset="0.55" stopColor={B.pink} />
          <stop offset="1" stopColor={B.pinkDeep} />
        </radialGradient>
      </defs>
      <rect x="-1.6" y="8" width="3.2" height={stick} rx="1.6" fill={B.cream} />
      <rect x="0.4" y="8" width="1.2" height={stick} rx="0.6" fill={B.creamDeep} />
      <circle r="16" fill={`url(#${disc})`} />
      <path
        d={SWIRL}
        fill="none"
        stroke={B.cream}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={SWIRL}
        fill="none"
        stroke={B.pinkDeep}
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.35"
        transform="translate(0.8 0.8)"
      />
      <circle r="16" fill="none" stroke={darker(B.pinkDeep, 15)} strokeWidth="1" opacity="0.5" />
      <path
        d="M-11 -6 A12.5 12.5 0 0 1 -4 -12"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        opacity="0.8"
      />
    </g>
  )
}

/**
 * PoliNetwork's lollipop: the logo in hard blue sugar (its ring and network in white), glossy, its
 * disc centred on (0, 0), the stick going down `stick` long.
 */
function PnLollipop({ stick }: { stick: number }) {
  const sugar = useSvgId("pn-lolly")
  return (
    <g>
      <defs>
        <radialGradient id={sugar} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={lighter(PN.blue, 45)} />
          <stop offset="0.5" stopColor={PN.blue} />
          <stop offset="1" stopColor={darker(PN.navy, 25)} />
        </radialGradient>
      </defs>
      <rect x="-1.6" y="8" width="3.2" height={stick} rx="1.6" fill={B.cream} />
      <rect x="0.4" y="8" width="1.2" height={stick} rx="0.6" fill={B.creamDeep} />
      <PnLogo size={32} disc={`url(#${sugar})`} rim={darker(PN.navy, 20)} />
      <path
        d="M-11 -6 A12.5 12.5 0 0 1 -4 -12"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <circle r="13.6" fill="none" stroke="white" strokeWidth="0.8" opacity="0.25" />
    </g>
  )
}

/** A chocolate coin in gold foil stamped with PoliNetwork's network, a little from the side, centred on (0, 0). */
function ChocolateCoin() {
  const foil = useSvgId("coin")
  return (
    <g>
      <defs>
        <linearGradient id={foil} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={B.amberLight} />
          <stop offset="0.45" stopColor={B.amber} />
          <stop offset="1" stopColor={B.amberDeep} />
        </linearGradient>
      </defs>
      <ellipse cx="1.2" cy="1.4" rx="12" ry="10.5" fill={darker(B.amberDeep, 20)} />
      <ellipse rx="12" ry="10.5" fill={`url(#${foil})`} />
      <ellipse rx="8.8" ry="7.6" fill="none" stroke={B.amberDeep} strokeWidth="1" opacity="0.7" />
      <PnNetwork
        color={B.amberDeep}
        dotted={false}
        nodeScale={1.15}
        opacity="0.8"
        transform="scale(1.05 0.92)"
      />
      <path
        d="M-8.5 -4 A9 8 0 0 1 -2.5 -8.6"
        stroke="white"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
        opacity="0.85"
      />
    </g>
  )
}

/** A lump of "carbone dolce", black sugar candy: faceted, sparkling with sugar. Centred on (0, 0). */
function SweetCoal() {
  return (
    <g>
      <path d="M-12 3 L-9 -7 L-1 -11 L9 -8 L13 1 L8 9 L-4 10 Z" fill={B.coal} />
      <path d="M-9 -7 L-1 -11 L9 -8 L2 -3 Z" fill="oklch(46% 0.02 300)" />
      <path d="M-12 3 L-9 -7 L2 -3 L-3 3 Z" fill="oklch(36% 0.022 300)" />
      <path d="M2 -3 L9 -8 L13 1 L5 3 Z" fill="oklch(30% 0.02 300)" />
      <path d="M-3 3 L2 -3 L5 3 L8 9 L-4 10 Z" fill="oklch(20% 0.015 300)" />
      <g fill="white">
        <circle cx="-4" cy="-6" r="0.9" opacity="0.9" />
        <circle cx="4" cy="-6.5" r="0.6" opacity="0.7" />
        <circle cx="-7" cy="0" r="0.6" opacity="0.6" />
        <circle cx="8" cy="0" r="0.5" opacity="0.5" />
        <circle cx="1" cy="6" r="0.5" opacity="0.45" />
      </g>
      <path d={SPARKLE_PATH} transform="translate(-6.5 -11.5) scale(0.42)" fill="white" />
    </g>
  )
}

// ---- the Befana on her broom ----------------------------------------------------------------------

/** The broom's twigs, fanning out behind the binding. */
const TWIGS = Array.from({ length: 9 }, (_, i) => {
  const t = i / 8
  return `M36 ${round(58 + (t - 0.5) * 4)} C24 ${round(56 + (t - 0.5) * 14)} 12 ${round(54 + (t - 0.5) * 28)} ${round(2 + scatter(i, 3) * 4)} ${round(43 + t * 33)}`
}).join(" ")

const BROOM_HEAD =
  "M37 55 C25 51 13 45 1 42 C5 47 4 52 0 55 C5 58 4 62 1 66 C6 68 5 72 2 77 C14 72 26 66 37 63 Z"

/**
 * viewBox 0 0 160 90, flying right: the kind old witch in her headscarf and shawl, a patched skirt
 * blowing back, striped stockings and pointed shoes, her sack of sweets on her back, a straw broom.
 * Dark like a silhouette on the moon, with just enough colour to read the clothes.
 */
function Befana({
  className,
  style,
  x,
  y,
  width,
}: {
  className?: string
  style?: CSSProperties
  x?: number
  y?: number
  width?: number
}) {
  const S = {
    body: "oklch(21% 0.045 310)",
    shawl: "oklch(30% 0.09 15)",
    skirt: "oklch(25% 0.06 280)",
    patchA: "oklch(36% 0.08 60)",
    patchB: "oklch(34% 0.08 350)",
    scarf: "oklch(33% 0.07 55)",
    face: "oklch(42% 0.05 45)",
    sack: "oklch(32% 0.05 70)",
    straw: "oklch(38% 0.07 70)",
    stitch: "oklch(55% 0.05 70)",
    hair: "oklch(72% 0.012 300)",
  }
  const twigs = useSvgId("twigs")
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 90"
      x={x}
      y={y}
      width={width}
      height={width ? (width * 90) / 160 : undefined}
      className={className}
      style={style}
      overflow="visible"
    >
      {/* The broom: straw twigs fanned behind, bound twice, and the long handle. */}
      <defs>
        <clipPath id={twigs}>
          <path d={BROOM_HEAD} />
        </clipPath>
      </defs>
      <path d={BROOM_HEAD} fill={S.straw} />
      <path
        d={TWIGS}
        stroke={S.body}
        strokeWidth="0.8"
        fill="none"
        opacity="0.6"
        clipPath={`url(#${twigs})`}
      />
      <path d="M36 59.5 L146 46.4" stroke={S.body} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M33 54.5 L35 64 M38 54 L40 63.4" stroke={S.body} strokeWidth="2.6" strokeLinecap="round" />
      {/* The sack on her back, tied at the neck, a patch on it. */}
      <path d="M75 31 C63 28 56 38 59 47 C61 54 72 56 79 51 C86 46 86 35 75 31 Z" fill={S.sack} />
      <path d="M74 31 L83 21 L86.5 23.5 L78.5 33 Z" fill={S.sack} />
      <path d="M77 29.5 L81.5 33" stroke={S.body} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="64" y="40" width="7" height="6" rx="0.8" fill={S.patchA} transform="rotate(-12 67.5 43)" />
      <path d="M64.6 39.8 l1 1 M70 38.8 l-1 1" stroke={S.stitch} strokeWidth="0.5" opacity="0.6" />
      {/* The skirt, draped over the broom and blowing back, its hem ragged; two patches. */}
      <path
        d="M79 39 C77 46 74 51 69 57 C63 63 57 68 50 72 L55 74 L59 71.5 L63 75 L68 72 L73 76.5 L79 73 L85 76.5 C92 70 97 62 99 54 C100 48 99 42 97 38 Z"
        fill={S.skirt}
      />
      <path d="M78 46 C74 54 66 62 58 68" stroke={S.body} strokeWidth="1" fill="none" opacity="0.5" />
      <path d="M90 46 C89 56 86 64 80 71" stroke={S.body} strokeWidth="1" fill="none" opacity="0.5" />
      <rect x="83" y="55" width="8" height="7.5" rx="0.8" fill={S.patchB} transform="rotate(10 87 58.75)" />
      <path
        d="M83.5 55.8 h7 M83.4 61.6 h7"
        stroke={S.stitch}
        strokeWidth="0.5"
        strokeDasharray="1 1"
        opacity="0.7"
        transform="rotate(10 87 58.75)"
      />
      <rect x="64" y="62" width="7" height="6" rx="0.8" fill={S.patchA} transform="rotate(-18 67.5 65)" />
      {/* A striped stocking and a pointed, curled shoe. */}
      <path d="M86.5 70 L92 69 L101.5 76.5 L97.5 79.5 Z" fill={S.body} />
      <path
        d="M88.6 70.8 L92.6 70.2 M91.8 73.4 L95.8 72.8 M95 76 L99 75.6"
        stroke={S.patchB}
        strokeWidth="1.3"
      />
      <path
        d="M96 76.5 C101 74.5 108 74.5 113 75.2 C116 75.4 118 73.6 118.6 71.4 C120.4 74.4 117 79.6 110 80.2 L98 80.4 C95.6 80.4 94.6 77.6 96 76.5 Z"
        fill={S.body}
      />
      {/* The body, leaning into the flight, and the shawl over her shoulders, its fringed ends flying. */}
      <path d="M80 41 C79 33 83 25 90 21 L101 22.5 C103 29 101 37 97 42 Z" fill={S.body} />
      <path
        d="M86 19.5 C93 17.5 101 19 105 24 C103 31 97 35 90 36.5 C83 36.5 76 33 70 29 L63.5 31 L65.5 27.2 L61 26.4 L65.5 23.2 L62 20.6 L67.5 21 C73 21.5 80 20.5 86 19.5 Z"
        fill={S.shawl}
      />
      <path d="M90 22 C94 26 95 30 94 34" stroke={S.body} strokeWidth="0.9" fill="none" opacity="0.5" />
      {/* Her arm reaching for the broom. */}
      <path d="M95 25 C102 28 108 36 112.5 45.5 L109 47.5 C104.5 40 98.5 34 93 31.5 Z" fill={S.shawl} />
      <circle cx="113.5" cy="48.6" r="2.8" fill={S.face} />
      {/* The head, a little forward: the headscarf's ends flying back from the knot under the chin… */}
      <g transform="translate(99 14) rotate(6)">
        <path d="M4 10 C-1 12 -6 13.6 -11.5 13 C-7.5 10.6 -2.5 9 2.5 8.6 Z" fill={S.scarf} />
        <path d="M3.6 10.4 C0 13.6 -3 16 -8 17.4 C-5 14 -1.5 11.4 2.4 9.8 Z" fill={S.scarf} />
        {/* …the face in profile, a long kind nose, a pointed chin, a smile… */}
        <path
          d="M-1 -7 C3.5 -7.8 7 -5.4 7.4 -2.2 L12.2 1.4 C11.6 2.5 9.4 2.6 7.8 2.1 C8.4 3.3 8.2 4.3 7.3 4.8 C8.9 5.8 8.7 8 6.8 8.8 C4 9.8 -0.5 8.8 -2 6 Z"
          fill={S.face}
        />
        <path
          d="M3.2 -1.6 Q4.4 -2.6 5.6 -1.6"
          stroke={S.body}
          strokeWidth="0.8"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M5.2 4.6 Q6.4 5.4 7.2 4.6"
          stroke={S.body}
          strokeWidth="0.6"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="3.6" cy="2.4" r="1.3" fill={S.patchB} opacity="0.7" />
        {/* …her grey hair peeping out, and the scarf round it all, knotted. */}
        <path d="M4.6 -6.4 C7 -7 8.6 -5.6 8 -3.8 C7.6 -5.2 6.4 -5.6 5.2 -5.2 Z" fill={S.hair} />
        <path
          d="M-2 6 C-7 7 -10.5 2.5 -10.5 -2.5 C-10.5 -8.6 -4.5 -12.2 1.5 -11.8 C6.5 -11.4 9.8 -8.4 9.2 -4.6 C6.6 -6.8 2.6 -7.2 0.4 -5.4 C-1.6 -3.4 -2 0.6 -1 3.8 C-0.1 6.4 2.2 8.4 5 9.2 L3.6 11.4 C1 11.2 -0.9 9 -2 6 Z"
          fill={S.scarf}
        />
        <path
          d="M-6 -8.4 C-3 -10.4 2 -10.8 5.6 -9"
          stroke={S.patchA}
          strokeWidth="0.8"
          fill="none"
          opacity="0.7"
        />
        <circle cx="4" cy="10.4" r="2.1" fill={S.scarf} />
      </g>
    </svg>
  )
}

// ---- a stocking -------------------------------------------------------------------------------

/** The little stockings hung over the roofs: hung from (0, 0), about 18 wide and 30 tall, foot right. */
const SMALL_STOCKING =
  "M-6.5 7 V18.5 C-6.5 25 -2.4 28.4 3 28.4 H8 C12.4 28.4 13.6 23 10.6 21 C8.6 19.8 6.6 19.2 6.4 16.6 V7 Z"

function SmallStocking({
  color,
  cuff,
  sweet,
  pn = false,
}: {
  color: string
  cuff: string
  sweet: number
  pn?: boolean
}) {
  const flavour = FLAVOURS[sweet % FLAVOURS.length] as (typeof FLAVOURS)[number]
  return (
    <g>
      {/* A sweet peeking out, then the stocking, its toe and heel, a stripe, the cuff, the peg. */}
      {pn ? (
        <g>
          <path d="M1.5 6 L4 -4" stroke={B.cream} strokeWidth="1.2" strokeLinecap="round" />
          <PnLogo x={4.4} y={-5} size={9.6} rim={PN.navy} dotted={false} />
        </g>
      ) : sweet % 2 ? (
        <g transform="translate(-6 -6) rotate(-25 6 6) scale(0.62)">
          <Candy color={flavour.color} stripe={flavour.stripe} />
        </g>
      ) : (
        <g>
          <path d="M1.5 6 L4 -4" stroke={B.cream} strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="4.4" cy="-5" r="4" fill={flavour.color} />
          <path d="M4.4 -5 m-2 0 a2 2 0 1 1 2 2" stroke={B.cream} strokeWidth="1" fill="none" />
        </g>
      )}
      <path d={SMALL_STOCKING} fill={color} />
      <path d="M-6.5 14 H6.4 V16.6 H-6.5 Z" fill={cuff} opacity="0.9" />
      <path d="M-6.5 19 C-6.5 25 -2.4 28.4 3 28.4 H3.6 C1 27 -1.6 24.6 -2 20 Z" fill={cuff} opacity="0.85" />
      <path d="M8 28.4 C12.4 28.4 13.6 23 10.6 21 C10.4 24 9.4 26.6 8 28.4 Z" fill={cuff} opacity="0.85" />
      <path
        d="M1.5 7 H6.4 V16.6 C6.6 19.2 8.6 19.8 10.6 21 C13.6 23 12.4 28.4 8 28.4 H3 C5.4 25.6 2.4 21.6 1.5 17 Z"
        fill="black"
        opacity="0.16"
      />
      <path d="M-4.6 9 V19" stroke="white" strokeWidth="1.2" strokeLinecap="round" opacity="0.3" />
      <rect x="-8" y="2" width="16" height="6.6" rx="2.4" fill={cuff} />
      <rect x="-8" y="2" width="16" height="2.4" rx="1.2" fill="white" opacity="0.35" />
      <rect x="-1.4" y="-2" width="2.8" height="6.5" rx="0.8" fill={B.wood} />
    </g>
  )
}

// ---- the scene --------------------------------------------------------------------------------

const FRONT = "oklch(21% 0.055 315)"
const ROOF = "oklch(29% 0.075 22)"
const ROOF_EDGE = "oklch(35% 0.08 28)"
const ROOF_LINE = "oklch(50% 0.12 35)"
const SHUTTER = "oklch(31% 0.045 178)"
const BACK = "oklch(38% 0.1 345)"
const BACK_FAR = "oklch(48% 0.12 10)"
const LIT = "oklch(85% 0.13 78)"
const GROUND = 200

/** Houses in front: [x, width, height of the walls, a chimney at this x (0 for none)]. */
const HOUSES: [number, number, number, number][] = [
  [0, 70, 62, 22],
  [66, 54, 82, 0],
  [116, 74, 58, 160],
  [186, 50, 90, 0],
  [232, 78, 66, 290],
  [306, 56, 52, 0],
  [358, 72, 78, 384],
  [426, 58, 60, 0],
  [480, 66, 88, 520],
  [542, 96, 70, 612],
  [634, 60, 54, 0],
  [690, 78, 64, 0],
  [764, 64, 50, 0],
  [824, 90, 72, 0],
  [910, 64, 60, 0],
  [970, 88, 76, 990],
  [1054, 54, 56, 0],
  [1104, 76, 84, 1150],
  [1176, 62, 60, 0],
  [1234, 80, 72, 1290],
  [1310, 56, 56, 0],
  [1362, 72, 86, 1410],
  [1430, 60, 62, 0],
  [1486, 66, 76, 1520],
  [1548, 60, 58, 0],
]

function roofTop([x, width, height]: [number, number, number, number], at: number) {
  const wall = GROUND - height
  const peak = wall - Math.round(width * 0.2)
  const t = 1 - Math.abs(at - (x + width / 2)) / (width / 2)
  return wall + (peak - wall) * Math.max(0, t)
}

/**
 * Each house: its walls, the low roof of old Italian houses (a gentle pitch, the eaves overhanging),
 * windows on one or two floors, lit or shuttered, and maybe a chimney.
 */
const HOMES = HOUSES.map((house, h) => {
  const [x, width, height, chimney] = house
  const wall = GROUND - height
  const columns = Math.max(1, Math.floor((width - 14) / 18))
  const gap = width / columns
  return {
    x,
    width,
    wall,
    peak: wall - Math.round(width * 0.2),
    arched: h % 3 === 0,
    windows: Array.from({ length: columns * (height > 70 ? 2 : 1) }, (_, i) => ({
      x: Math.round(x + gap * ((i % columns) + 0.5) - 3.5),
      y: wall + 15 + Math.floor(i / columns) * 26,
      lit: scatter(h * 10 + i, 7) > 0.42,
    })),
    chimney: chimney
      ? { x: chimney, top: Math.round(roofTop(house, chimney) - 18 - scatter(chimney, 2) * 6) }
      : null,
  }
})

const CHIMNEYS = HOMES.flatMap((home) => (home.chimney ? [home.chimney] : []))

const SMOKERS = [612, 990, 384].map((x) => CHIMNEYS.find((c) => c.x === x) as (typeof CHIMNEYS)[number])

/** The string of stockings, between the chimneys at 612 and 990. */
const LINE = (() => {
  const from = SMOKERS[0] as (typeof CHIMNEYS)[number]
  const to = SMOKERS[1] as (typeof CHIMNEYS)[number]
  const a = { x: from.x + 4, y: from.top + 8 }
  const b = { x: to.x - 4, y: to.top + 8 }
  const control = { x: (a.x + b.x) / 2, y: Math.max(a.y, b.y) + 46 }
  const at = (t: number) => ({
    x: round((1 - t) ** 2 * a.x + 2 * (1 - t) * t * control.x + t ** 2 * b.x),
    y: round((1 - t) ** 2 * a.y + 2 * (1 - t) * t * control.y + t ** 2 * b.y),
  })
  return { d: `M${a.x} ${a.y} Q${control.x} ${control.y} ${b.x} ${b.y}`, at }
})()

const HUNG = [
  { t: 0.14, color: B.plum, cuff: B.cream },
  { t: 0.31, color: B.pinkDeep, cuff: B.cream },
  { t: 0.5, color: B.amber, cuff: B.plumDeep, pn: true },
  { t: 0.69, color: B.mintDeep, cuff: B.cream },
  { t: 0.86, color: B.plumLight, cuff: B.amberLight },
].map((stocking, i) => ({ ...stocking, ...LINE.at(stocking.t), delay: round(-scatter(i, 9) * 4), sweet: i }))

/** A chimney of an old house, its stack and little tiled roof, from the roof up to `top`. */
function Chimney({ x, top }: { x: number; top: number }) {
  return (
    <g>
      <rect x={x - 6} y={top} width="12" height="34" fill={FRONT} />
      <path
        d={`M${x - 4.5} ${top + 7.5} V${top + 3.5} H${x - 1} V${top + 7.5} Z M${x + 1} ${top + 7.5} V${top + 3.5} H${x + 4.5} V${top + 7.5} Z`}
        fill="black"
        opacity="0.5"
      />
      <path d={`M${x - 9.5} ${top + 1.5} L${x} ${top - 5} L${x + 9.5} ${top + 1.5} Z`} fill={ROOF} />
      <path
        d={`M${x - 9.5} ${top + 1.5} L${x} ${top - 5} L${x + 9.5} ${top + 1.5}`}
        stroke={ROOF_LINE}
        strokeWidth="1.2"
        fill="none"
        strokeLinejoin="round"
      />
      <rect x={x - 7} y={top + 9} width="14" height="2.4" fill={ROOF_EDGE} />
    </g>
  )
}

/**
 * viewBox 0 0 1600 200, drawn at its own size and centred: an old Italian town at dusk. Behind, in the
 * glow, a bell tower and a dome; in front, houses under low tiled roofs, lit windows with shutters,
 * chimneys with their little roofs and smoke, and the string of stockings between two of them.
 */
function Rooftops() {
  const haze = useSvgId("haze")
  const puff = useSvgId("puff")
  const tiles = useSvgId("tiles")
  const glow = useSvgId("glow")
  return (
    <>
      <div className="absolute inset-x-0 bottom-0 h-6" style={{ background: FRONT }} />
      <svg
        aria-hidden
        viewBox={`0 0 1600 ${GROUND}`}
        className="absolute bottom-0 left-1/2 h-[170px] w-[1360px] max-w-none -translate-x-1/2"
        overflow="visible"
      >
        <defs>
          <linearGradient id={haze} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={BACK_FAR} />
            <stop offset="1" stopColor={BACK} />
          </linearGradient>
          <pattern id={tiles} width="4.5" height="8" patternUnits="userSpaceOnUse">
            <rect width="1.4" height="8" fill="black" opacity="0.28" />
            <rect x="2" width="1" height="8" fill="white" opacity="0.05" />
          </pattern>
          <radialGradient id={glow}>
            <stop offset="0" stopColor={LIT} stopOpacity="0.35" />
            <stop offset="1" stopColor={LIT} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={puff}>
            <stop offset="0" stopColor={B.mauve} stopOpacity="0.75" />
            <stop offset="0.6" stopColor={B.mauve} stopOpacity="0.35" />
            <stop offset="1" stopColor={B.mauve} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* The town behind, in the warm haze: roofs, a bell tower, a dome. */}
        <g fill={`url(#${haze})`}>
          <path d="M0 200 V128 L40 118 L80 128 V112 L130 100 L180 112 V124 L230 114 L276 124 V108 L320 98 L366 108 V122 L420 112 L470 122 V200 Z" />
          <path d="M440 200 V120 L486 110 L530 120 V104 L576 94 L620 104 V200 Z" />
          {/* The campanile: shaft, belfry with its arches, the little pyramid roof and a cross. */}
          <path d="M654 200 V58 H650 V52 H692 V58 H688 V200 Z M652 52 L671 26 L690 52 Z M670 26 V14 H672 V26 Z M665 18 H677 V20 H665 Z" />
          <path d="M720 200 V116 L760 106 L800 116 V108 L846 98 L890 108 V200 Z" />
          {/* The dome on its drum, with the lantern on top. */}
          <path d="M930 200 V108 H948 V92 H1032 V108 H1050 V200 Z M952 92 C952 58 1028 58 1028 92 Z M984 64 V50 H996 V64 Z M988 50 L990 40 L992 50 Z" />
          <path d="M1060 200 V118 L1106 108 L1150 118 V104 L1200 94 L1250 104 V120 L1300 110 L1350 120 V106 L1396 96 L1440 106 V118 L1490 108 L1540 118 L1600 108 V200 Z" />
        </g>
        <g fill={LIT} opacity="0.55">
          <path d="M660 70 V62 Q664 57 668 62 V70 Z M674 70 V62 Q678 57 682 62 V70 Z" />
          <path d="M962 106 V98 Q966 94 970 98 V106 Z M986 106 V98 Q990 94 994 98 V106 Z M1010 106 V98 Q1014 94 1018 98 V106 Z" />
        </g>

        {/* Smoke from three chimneys, rising and spreading. */}
        {SMOKERS.flatMap((chimney, c) =>
          [0, 1].map((p) => (
            <ellipse
              key={`${chimney.x}-${p}`}
              cx={chimney.x}
              cy={chimney.top - 6}
              rx="9"
              ry="7"
              fill={`url(#${puff})`}
              className="epiphany-smoke"
              style={{ animationDelay: `${round(-(c * 1.7 + p * 3.2))}s` }}
            />
          )),
        )}

        {/* The houses in front, each with its chimney, tiled roof and windows. */}
        {HOMES.map((home) => {
          const roof = `M${home.x - 5} ${home.wall + 3} L${home.x + home.width / 2} ${home.peak} L${home.x + home.width + 5} ${home.wall + 3} Z`
          return (
            <g key={home.x}>
              {home.chimney && <Chimney x={home.chimney.x} top={home.chimney.top} />}
              <rect x={home.x} y={home.wall} width={home.width} height={GROUND - home.wall} fill={FRONT} />
              <path d={roof} fill={ROOF} />
              <path d={roof} fill={`url(#${tiles})`} />
              <path
                d={`M${home.x - 5} ${home.wall + 3} H${home.x + home.width + 5} L${home.x + home.width + 4} ${home.wall + 6} H${home.x - 4} Z`}
                fill={ROOF_EDGE}
              />
              <path
                d={`M${home.x - 5} ${home.wall + 3} L${home.x + home.width / 2} ${home.peak} L${home.x + home.width + 5} ${home.wall + 3}`}
                stroke={ROOF_LINE}
                strokeWidth="1.4"
                strokeLinejoin="round"
                fill="none"
              />
              {home.windows.map((window) =>
                window.lit ? (
                  <g key={`${window.x}-${window.y}`}>
                    <circle cx={window.x + 3.5} cy={window.y + 5.5} r="11" fill={`url(#${glow})`} />
                    <path
                      d={
                        home.arched
                          ? `M${window.x} ${window.y + 11} V${window.y + 3} Q${window.x + 3.5} ${window.y - 1} ${window.x + 7} ${window.y + 3} V${window.y + 11} Z`
                          : `M${window.x} ${window.y + 11} V${window.y} H${window.x + 7} V${window.y + 11} Z`
                      }
                      fill={LIT}
                    />
                    <path
                      d={`M${window.x + 3.5} ${window.y + 1} V${window.y + 11} M${window.x} ${window.y + 6} H${window.x + 7}`}
                      stroke={FRONT}
                      strokeWidth="0.9"
                      opacity="0.8"
                    />
                    <rect x={window.x - 3.6} y={window.y} width="3" height="11" fill={SHUTTER} />
                    <rect x={window.x + 7.6} y={window.y} width="3" height="11" fill={SHUTTER} />
                    <path
                      d={`M${window.x - 1.5} ${window.y + 12.5} H${window.x + 8.5}`}
                      stroke={ROOF_EDGE}
                      strokeWidth="1.2"
                    />
                  </g>
                ) : (
                  <g key={`${window.x}-${window.y}`}>
                    <rect
                      x={window.x - 0.5}
                      y={window.y}
                      width="8"
                      height="11"
                      fill={SHUTTER}
                      opacity="0.8"
                    />
                    <path
                      d={`M${window.x + 3.5} ${window.y} V${window.y + 11}`}
                      stroke={FRONT}
                      strokeWidth="0.8"
                    />
                  </g>
                ),
              )}
            </g>
          )
        })}

        {/* The string of stockings, between two chimneys. */}
        <path d={LINE.d} stroke={B.creamDeep} strokeWidth="1.1" fill="none" opacity="0.8" />
        {HUNG.map((stocking) => (
          <g key={stocking.t} transform={`translate(${stocking.x} ${stocking.y - 1})`}>
            <g className="epiphany-sway" style={{ animationDelay: `${stocking.delay}s` }}>
              <SmallStocking
                color={stocking.color}
                cuff={stocking.cuff}
                sweet={stocking.sweet}
                pn={"pn" in stocking}
              />
            </g>
          </g>
        ))}
      </svg>
    </>
  )
}

const STARS = Array.from({ length: 16 }, (_, i) => ({
  left: round(scatter(i, 1) * 100),
  top: round(12 + scatter(i, 2) * 44),
  size: round(1.4 + scatter(i, 3) * 1.6),
  twinkle: i % 2 === 0,
  delay: round(-scatter(i, 4) * 4),
  duration: round(2.6 + scatter(i, 5) * 3),
}))

const GLINTS = [
  { left: "9%", top: "30%", size: 11, delay: -0.8 },
  { left: "44%", top: "17%", size: 9, delay: -2.2 },
  { left: "88%", top: "46%", size: 10, delay: -1.4 },
]

function candies(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      left: round(3 + scatter(i, salt) * 94),
      flavour: i % 3 === 0 ? PN_FLAVOUR : (FLAVOURS[i % FLAVOURS.length] as Flavour),
      star: scatter(i, salt + 6) > 0.72,
      size: [14, 18, 22][layer] as number,
      opacity: [0.7, 0.85, 1][layer] as number,
      duration: round(([24, 19, 15][layer] as number) + scatter(i, salt + 2) * 5),
      delay: round(-scatter(i, salt + 3) * 26),
      drift: Math.round((scatter(i, salt + 4) - 0.5) * 70),
      spin: Math.round((scatter(i, salt + 5) > 0.5 ? 1 : -1) * (160 + scatter(i, salt + 7) * 260)),
      fall,
    }
  })
}

const SCENE_CANDIES = candies(9, 31, "calc(100svh + 3rem)")
const BOX_CANDIES = candies(11, 47, "18rem")

/** Wrapped candies and little gold stars tumbling down. */
function CandyFall({ items }: { items: ReturnType<typeof candies> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((item, i) => (
        <svg
          aria-hidden
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          viewBox="0 0 20 20"
          width={item.star ? item.size * 0.6 : item.size}
          height={item.star ? item.size * 0.6 : item.size}
          className="epiphany-fall absolute -top-6"
          overflow="visible"
          style={
            {
              left: `${item.left}%`,
              opacity: item.opacity,
              animationDuration: `${item.duration}s`,
              animationDelay: `${item.delay}s`,
              "--drift": `${item.drift}px`,
              "--spin": `${item.spin}deg`,
              "--fall": item.fall,
            } as CSSProperties
          }
        >
          {item.star ? (
            <path d={SPARKLE_PATH} fill={B.amber} />
          ) : (
            <Candy color={item.flavour.color} stripe={item.flavour.stripe} logo={item.flavour.logo} />
          )}
        </svg>
      ))}
    </div>
  )
}

/** PoliNetwork's candies slipping out of the Befana's sack and dropping behind her as she flies. */
const SACK_DROPS = [
  { x: 50, y: 28, size: 18, delay: 0, spin: -260 },
  { x: 58, y: 32, size: 15, delay: -1.1, spin: 220 },
  { x: 46, y: 34, size: 16, delay: -2.2, spin: -200 },
]

/** A big soft moon, its seas faint, a warm halo round it. */
function Moon({ className }: { className?: string }) {
  const disc = useSvgId("moon")
  return (
    <div className={className}>
      <span
        className="epiphany-halo absolute -inset-[55%] block rounded-full"
        style={{
          background: `radial-gradient(closest-side, ${mix(B.amberLight, "transparent", 45)}, ${mix(B.pink, "transparent", 16)} 55%, transparent)`,
        }}
      />
      <svg aria-hidden viewBox="0 0 100 100" className="relative block size-full">
        <defs>
          <radialGradient id={disc} cx="0.38" cy="0.34" r="0.7">
            <stop offset="0" stopColor="white" />
            <stop offset="0.55" stopColor={B.moon} />
            <stop offset="1" stopColor="oklch(88% 0.07 75)" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill={`url(#${disc})`} />
        <g fill="oklch(82% 0.06 70)" opacity="0.22">
          <ellipse cx="34" cy="38" rx="11" ry="9" />
          <ellipse cx="62" cy="30" rx="7" ry="6" />
          <ellipse cx="58" cy="62" rx="13" ry="10" />
          <circle cx="30" cy="66" r="5" />
          <circle cx="76" cy="50" r="4" />
        </g>
      </svg>
    </div>
  )
}

const TRAIL = [
  { x: -6, y: 58, size: 9, delay: 0 },
  { x: -18, y: 50, size: 6, delay: -0.6 },
  { x: -28, y: 62, size: 5, delay: -1.2 },
]

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: FRONT }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(60rem 16rem at 50% 100%, oklch(80% 0.14 68 / 0.95), oklch(66% 0.17 30 / 0.6) 40%, transparent 75%), linear-gradient(to bottom, ${B.night} 0%, oklch(22% 0.075 300) 28%, oklch(30% 0.11 322) 55%, oklch(45% 0.15 350) 80%, oklch(58% 0.16 20) 100%)`,
        }}
      >
        {STARS.map((star) => (
          <span
            key={`${star.left}-${star.top}`}
            className={star.twinkle ? "epiphany-twinkle absolute rounded-full" : "absolute rounded-full"}
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size,
              height: star.size,
              background: B.amberLight,
              boxShadow: `0 0 ${star.size * 2}px ${mix(B.amberLight, "transparent", 60)}`,
              opacity: star.twinkle ? undefined : 0.55,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
        {GLINTS.map((glint) => (
          <svg
            aria-hidden
            key={glint.left}
            viewBox="0 0 20 20"
            className="epiphany-twinkle absolute"
            style={{ left: glint.left, top: glint.top, width: glint.size, animationDelay: `${glint.delay}s` }}
          >
            <path d={SPARKLE_PATH} fill={B.amberLight} />
          </svg>
        ))}
        {/* The moon, and the Befana crossing the sky in front of it. */}
        <div className="absolute inset-x-0 top-[max(5.5rem,13svh)] h-36">
          <Moon className="absolute top-0 right-[10%] size-36" />
          <div className="epiphany-fly absolute inset-x-0 top-[14%]">
            <div className="absolute left-full w-32">
              <div className="epiphany-bob relative">
                {SACK_DROPS.map((drop) => (
                  <svg
                    aria-hidden
                    key={drop.x}
                    viewBox="0 0 20 20"
                    className="epiphany-drop absolute"
                    overflow="visible"
                    style={
                      {
                        left: drop.x,
                        top: drop.y,
                        width: drop.size,
                        animationDelay: `${drop.delay}s`,
                        "--spin": `${drop.spin}deg`,
                      } as CSSProperties
                    }
                  >
                    <Candy color={PN.blue} stripe={null} logo />
                  </svg>
                ))}
                <Befana className="block w-full" />
                {TRAIL.map((sparkle) => (
                  <svg
                    aria-hidden
                    key={sparkle.x}
                    viewBox="0 0 20 20"
                    className="epiphany-twinkle absolute"
                    style={{
                      left: sparkle.x,
                      top: sparkle.y,
                      width: sparkle.size,
                      animationDelay: `${sparkle.delay}s`,
                      animationDuration: "1.8s",
                    }}
                  >
                    <path d={SPARKLE_PATH} fill={B.amberLight} />
                  </svg>
                ))}
              </div>
            </div>
          </div>
        </div>
        <Rooftops />
        <CandyFall items={SCENE_CANDIES} />
      </div>
    </div>
  )
}

// ---- the waiting screen: a stocking full of sweets, the broom leaning beside it --------------------

/** The big stocking, standing on its foot (toe to the right), in viewBox 0 0 260 210. */
const STOCKING =
  "M104 86 V146 C104 178 124 196 154 196 H190 C210 196 222 184 220 170 C218 156 206 150 190 149 C180 148 172 144 170 134 L168 86 Z"

/** The knitted cuff, a little wider than the leg, its lower edge soft. */
const CUFF =
  "M97 66 C97 62 100 60 104 60 H168 C172 60 175 62 175 66 V88 C175 92 172 93 168 92.6 C160 94 152 92 144 93.6 C136 95 128 92.6 120 94 C112 95.4 106 93.4 101 92.6 C98 92 97 90.5 97 88 Z"

type Sweet = {
  x: number
  y: number
  rotate: number
  kind: "candy" | "coin" | "coal" | "lolly" | "pn-lolly" | "pn-candy"
  flavour: number
  delay: number
}

/** What comes out of the stocking's mouth, back to front. */
const SWEETS: Sweet[] = [
  { x: 156, y: 20, rotate: 16, kind: "pn-lolly", flavour: 0, delay: -1.4 },
  { x: 122, y: 26, rotate: -14, kind: "lolly", flavour: 0, delay: 0 },
  { x: 154, y: 38, rotate: -24, kind: "candy", flavour: 1, delay: -1.2 },
  { x: 138, y: 50, rotate: -8, kind: "coal", flavour: 0, delay: -2.4 },
  { x: 104, y: 50, rotate: 32, kind: "pn-candy", flavour: 0, delay: -0.8 },
  { x: 166, y: 56, rotate: 16, kind: "coin", flavour: 0, delay: -1.6 },
  { x: 121, y: 56, rotate: -18, kind: "candy", flavour: 2, delay: -2 },
  { x: 148, y: 60, rotate: 10, kind: "candy", flavour: 3, delay: -0.4 },
]

/** Fallen out on the sill: a PoliNetwork candy by the toe, a lump of sweet coal by the broom. */
const SPILLED: Sweet[] = [
  { x: 236, y: 184, rotate: 14, kind: "pn-candy", flavour: 0, delay: 0 },
  { x: 90, y: 184, rotate: 8, kind: "coal", flavour: 0, delay: 0 },
]

function SweetAt({ sweet, size = 1.4 }: { sweet: Sweet; size?: number }) {
  const flavour = FLAVOURS[sweet.flavour] as (typeof FLAVOURS)[number]
  return (
    <>
      {sweet.kind === "lolly" && <Lollipop stick={38} />}
      {sweet.kind === "pn-lolly" && <PnLollipop stick={40} />}
      {sweet.kind === "pn-candy" && (
        <g transform={`scale(${size}) translate(-10 -10)`}>
          <Candy color={PN.blue} stripe={null} logo />
        </g>
      )}
      {sweet.kind === "coin" && <ChocolateCoin />}
      {sweet.kind === "coal" && <SweetCoal />}
      {sweet.kind === "candy" && (
        <g transform={`scale(${size}) translate(-10 -10)`}>
          <Candy color={flavour.color} stripe={flavour.stripe} />
        </g>
      )}
    </>
  )
}

const BRISTLES = Array.from({ length: 15 }, (_, i) => {
  const t = i / 14
  const bottomX = 12 + t * 62
  const topX = 36 + t * 20
  return {
    d: `M${round(topX)} 150 C${round(topX + (bottomX - topX) * 0.4)} 168 ${round(bottomX - (t - 0.5) * 6)} 182 ${round(bottomX)} 195`,
    shade: scatter(i, 13),
  }
})

const HERO_STARS = [
  { x: 40, y: 40, size: 9, delay: 0 },
  { x: 214, y: 92, size: 8, delay: -1.1 },
  { x: 76, y: 92, size: 6, delay: -2.1 },
  { x: 228, y: 26, size: 6, delay: -0.5 },
]

function Hero() {
  const sky = useSvgId("hero-sky")
  const pane = useSvgId("hero-window")
  const knit = useSvgId("hero-knit")
  const rib = useSvgId("hero-rib")
  const leg = useSvgId("hero-leg")
  const legClip = useSvgId("hero-leg-clip")
  const cuffShade = useSvgId("hero-cuff")
  const handle = useSvgId("hero-handle")
  const straw = useSvgId("hero-straw")
  const sill = useSvgId("hero-sill")
  const shadow = useSvgId("hero-shadow")
  const halo = useSvgId("hero-halo")
  const under = useSvgId("hero-under")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 210" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(27% 0.08 300)" />
            <stop offset="0.5" stopColor="oklch(38% 0.13 328)" />
            <stop offset="0.78" stopColor="oklch(56% 0.16 10)" />
            <stop offset="1" stopColor="oklch(78% 0.14 62)" />
          </linearGradient>
          <linearGradient id={under} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={B.aubergine} stopOpacity="0.45" />
            <stop offset="1" stopColor={B.aubergine} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={halo}>
            <stop offset="0" stopColor={B.amberLight} stopOpacity="0.7" />
            <stop offset="1" stopColor={B.amberLight} stopOpacity="0" />
          </radialGradient>
          <clipPath id={pane}>
            <circle cx="130" cy="100" r="94" />
          </clipPath>
          <pattern id={knit} width="7" height="6" patternUnits="userSpaceOnUse">
            <path
              d="M0.6 0.4 L3.5 5 L6.4 0.4"
              stroke="black"
              strokeWidth="1.1"
              fill="none"
              opacity="0.18"
              strokeLinecap="round"
            />
            <path
              d="M0.8 -0.4 L3.5 3.8 L6.2 -0.4"
              stroke="white"
              strokeWidth="0.8"
              fill="none"
              opacity="0.14"
              strokeLinecap="round"
            />
          </pattern>
          <pattern id={rib} width="6" height="40" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="2.2" height="40" fill={B.creamDeep} opacity="0.55" />
            <rect x="3.4" y="0" width="1" height="40" fill="white" opacity="0.7" />
          </pattern>
          <linearGradient id={leg} x1="0" y1="0" x2="1" y2="0.25">
            <stop offset="0" stopColor={B.plumLight} />
            <stop offset="0.38" stopColor={B.plum} />
            <stop offset="1" stopColor={B.plumDeep} />
          </linearGradient>
          <clipPath id={legClip}>
            <path d={STOCKING} />
          </clipPath>
          <linearGradient id={cuffShade} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0" stopColor="white" stopOpacity="0.5" />
            <stop offset="0.5" stopColor="white" stopOpacity="0" />
            <stop offset="1" stopColor={B.creamDeep} stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id={handle} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={lighter(B.wood, 30)} />
            <stop offset="0.5" stopColor={B.wood} />
            <stop offset="1" stopColor={B.woodDeep} />
          </linearGradient>
          <linearGradient id={straw} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={B.amberLight} />
            <stop offset="0.45" stopColor={B.straw} />
            <stop offset="1" stopColor={B.strawDeep} />
          </linearGradient>
          <linearGradient id={sill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(95% 0.02 70)" />
            <stop offset="1" stopColor="oklch(84% 0.035 60)" />
          </linearGradient>
          <radialGradient id={shadow}>
            <stop offset="0" stopColor={B.aubergine} stopOpacity="0.35" />
            <stop offset="1" stopColor={B.aubergine} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* A round window on the dusk: the moon, stars, rooftops, the Befana flying past. */}
        <g clipPath={`url(#${pane})`}>
          <rect x="30" y="0" width="200" height="200" fill={`url(#${sky})`} />
          <circle cx="194" cy="48" r="38" fill={`url(#${halo})`} className="epiphany-halo" />
          <circle cx="194" cy="48" r="20" fill={B.moon} />
          <g fill="oklch(84% 0.06 72)" opacity="0.4">
            <circle cx="188" cy="43" r="5" />
            <circle cx="200" cy="54" r="6" />
            <circle cx="199" cy="39" r="2.6" />
          </g>
          {[
            [62, 30],
            [92, 16],
            [150, 22],
            [230, 100],
            [52, 74],
            [168, 92],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" fill={B.amberLight} opacity="0.8" />
          ))}
          <g className="epiphany-hero-fly">
            <g className="epiphany-hero-bob">
              <Befana x={0} y={14} width={64} />
            </g>
          </g>
          <path
            d="M30 200 V150 L46 146 L60 150 V140 L78 134 L96 140 V152 L112 148 V122 H120 V114 L124 108 L128 114 V122 H136 V150 L156 144 L176 150 V138 L196 130 L216 138 V148 L232 146 V200 Z"
            fill="oklch(30% 0.08 330)"
          />
          <path
            d="M84 138 V126 H90 V136 Z M82 126 H92 L87 122 Z M200 134 V122 H206 V132 Z M198 122 H208 L203 118 Z"
            fill="oklch(30% 0.08 330)"
          />
          <g fill={LIT} opacity="0.8">
            <rect x="66" y="146" width="4" height="6" />
            <rect x="84" y="144" width="4" height="6" />
            <rect x="186" y="142" width="4" height="6" />
            <rect x="203" y="144" width="4" height="6" />
            <path d="M122 132 V127 Q124 124 126 127 V132 Z" />
          </g>
        </g>
        <circle cx="130" cy="100" r="94" fill="none" stroke="white" strokeWidth="3" opacity="0.9" />

        {/* The stone sill they stand on. */}
        <path
          d="M14 186 H246 C250 186 252 189 252 192 V194 H8 V192 C8 189 10 186 14 186 Z"
          fill={`url(#${sill})`}
        />
        <path
          d="M8 194 H252 V199 C252 202 250 204 246 204 H14 C10 204 8 202 8 199 Z"
          fill="oklch(76% 0.04 55)"
        />
        <path d="M16 188 H244" stroke="white" strokeWidth="1.4" opacity="0.8" strokeLinecap="round" />
        <ellipse cx="160" cy="194" rx="70" ry="6" fill={`url(#${shadow})`} />
        <ellipse cx="44" cy="194" rx="36" ry="4.5" fill={`url(#${shadow})`} />

        {/* The broom, leaning on the stocking: straw bound with plum cord, a long wooden handle. */}
        <path d="M46 154 L110 40" stroke={`url(#${handle})`} strokeWidth="6" strokeLinecap="round" />
        <path
          d="M44.6 150.4 L107.6 39.6"
          stroke="white"
          strokeWidth="1.2"
          opacity="0.35"
          strokeLinecap="round"
        />
        <path d="M34 150 C30 164 16 180 9 195 H80 C76 180 64 164 58 150 Z" fill={`url(#${straw})`} />
        {BRISTLES.map((bristle) => (
          <path
            key={bristle.d}
            d={bristle.d}
            stroke={bristle.shade > 0.5 ? B.strawDeep : lighter(B.straw, 30)}
            strokeWidth="1"
            fill="none"
            opacity={bristle.shade > 0.5 ? 0.6 : 0.75}
          />
        ))}
        <path d="M9 195 H80" stroke={B.strawDeep} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M33 146 Q46 152 59 146 L60 154 Q46 160 32 154 Z" fill={B.plum} />
        <path d="M33 147.5 Q46 153 59 147.5" stroke={B.plumLight} strokeWidth="1.2" fill="none" />
        <path d="M30 162 Q46 169 62 162 L63.5 167 Q46 175 28.5 167 Z" fill={B.plum} />

        {/* The dark mouth of the stocking, and the sweets spilling out of it, bobbing. */}
        <ellipse cx="136" cy="62" rx="35" ry="7" fill={B.aubergine} />
        {SWEETS.map((sweet) => (
          <g
            key={`${sweet.x}-${sweet.y}`}
            transform={`translate(${sweet.x} ${sweet.y}) rotate(${sweet.rotate})`}
          >
            <g className="epiphany-peek" style={{ animationDelay: `${sweet.delay}s` }}>
              <SweetAt sweet={sweet} />
            </g>
          </g>
        ))}
        {SPILLED.map((sweet) => (
          <g
            key={`${sweet.x}-${sweet.y}`}
            transform={`translate(${sweet.x} ${sweet.y}) rotate(${sweet.rotate})`}
          >
            <SweetAt sweet={sweet} size={1.1} />
          </g>
        ))}

        {/* The stocking: knitted plum, pink stripes, amber heel and toe, a patch sewn on. */}
        <path d={STOCKING} fill={`url(#${leg})`} />
        <g clipPath={`url(#${legClip})`}>
          <rect x="100" y="104" width="76" height="8" fill={B.pink} />
          <rect x="100" y="118" width="76" height="4" fill={B.pink} />
          <path
            d="M96 150 C96 178 112 200 140 202 C136 186 134 168 136 152 C124 156 108 156 96 150 Z"
            fill={B.amber}
          />
          <path
            d="M200 140 C192 158 192 186 202 202 C220 200 232 178 222 154 C216 148 208 144 200 140 Z"
            fill={B.amber}
          />
          <path
            d="M136 152 C134 168 136 186 140 202"
            stroke={B.amberDeep}
            strokeWidth="1.2"
            fill="none"
            strokeDasharray="2.4 2"
          />
          <path
            d="M200 140 C192 158 192 186 202 202"
            stroke={B.amberDeep}
            strokeWidth="1.2"
            fill="none"
            strokeDasharray="2.4 2"
          />
          <rect x="96" y="80" width="140" height="130" fill={`url(#${knit})`} />
          {/* The cuff's soft shadow on the leg. */}
          <rect x="96" y="88" width="90" height="12" fill={`url(#${under})`} />
          {/* Light from the top left, the far side in shade. */}
          <path
            d="M150 80 C162 110 166 140 176 152 C190 160 214 160 226 168 V210 H150 Z"
            fill="black"
            opacity="0.14"
          />
          <path
            d="M112 94 C110 112 110 134 114 160"
            stroke="white"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            opacity="0.2"
          />
        </g>
        <path d={STOCKING} fill="none" stroke={darker(B.plumDeep, 20)} strokeWidth="1.2" opacity="0.45" />
        {/* The patch: mint gingham, sewn on with big stitches. */}
        <g transform="rotate(-9 132 136)">
          <rect x="120" y="124" width="24" height="22" rx="2" fill={B.mint} />
          <path
            d="M120 131 H144 M120 139 H144 M128 124 V146 M136 124 V146"
            stroke={B.mintDeep}
            strokeWidth="3"
            opacity="0.45"
          />
          <rect
            x="120"
            y="124"
            width="24"
            height="22"
            rx="2"
            fill="none"
            stroke={B.mintDeep}
            strokeWidth="1"
          />
          <path
            d="M118 127 l4 -1 M118 135 l4 -1 M118 143 l4 -1 M142 127 l4 -1 M142 135 l4 -1 M142 143 l4 -1 M124 122 l1 4 M139 122 l1 4 M124 144 l1 4 M139 144 l1 4"
            stroke={B.cream}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
        {/* The cuff, ribbed cream knit, with a little hanging loop. */}
        <path
          d="M168 66 C182 60 188 72 178 78"
          stroke={B.creamDeep}
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
        <path d={CUFF} fill={B.cream} />
        <path d={CUFF} fill={`url(#${rib})`} />
        <path d={CUFF} fill={`url(#${cuffShade})`} />
        <path d={CUFF} fill="none" stroke={B.creamDeep} strokeWidth="1.2" />
        <path d="M100 63 H172" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.9" />

        {HERO_STARS.map((star) => (
          <g
            key={star.x}
            transform={`translate(${star.x - star.size / 2} ${star.y - star.size / 2}) scale(${star.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={B.amberLight}
              className="epiphany-twinkle"
              style={{ animationDelay: `${star.delay}s` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- the piggy bank's hat, and what falls in small boxes ------------------------------------------

/** A small pointed witch's hat, its tip flopping, a candy-gold band and a pink patch. */
function Topper() {
  const felt = useSvgId("witch-hat")
  const brim = useSvgId("witch-brim")
  return (
    <g>
      <defs>
        <linearGradient id={felt} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={B.plumLight} />
          <stop offset="0.45" stopColor={B.plum} />
          <stop offset="1" stopColor={B.aubergine} />
        </linearGradient>
        <linearGradient id={brim} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={B.plum} />
          <stop offset="1" stopColor={B.aubergine} />
        </linearGradient>
      </defs>
      {/* The brim, wide and soft. */}
      <ellipse cx="0" cy="0.5" rx="16" ry="4.2" fill={`url(#${brim})`} />
      <ellipse cx="-1" cy="-0.2" rx="13" ry="2.6" fill="white" opacity="0.14" />
      {/* The cone, its tip bent over. */}
      <path
        d="M-9.5 -1 C-8 -10 -5 -17 -1 -22 C2 -25.5 7 -27 10.5 -24 C7.5 -24.5 5 -23 4.2 -20 C4.6 -14 7 -7 9.5 -1 C3 1 -3 1 -9.5 -1 Z"
        fill={`url(#${felt})`}
      />
      <path
        d="M-6.5 -4 C-5.5 -11 -3.5 -16 -0.5 -20"
        stroke="white"
        strokeWidth="1.2"
        opacity="0.3"
        fill="none"
        strokeLinecap="round"
      />
      {/* The band and its buckle. */}
      <path d="M-9.2 -2.6 C-3 -0.8 3 -0.8 9.2 -2.6 L8.4 -6.2 C3 -4.6 -3 -4.6 -8.4 -6.2 Z" fill={B.amber} />
      <path d="M-8.6 -5.6 C-3 -4 3 -4 8.6 -5.6" stroke={B.amberLight} strokeWidth="0.8" fill="none" />
      <rect
        x="-2.4"
        y="-6.4"
        width="4.8"
        height="4.6"
        rx="0.8"
        fill="none"
        stroke={B.amberDeep}
        strokeWidth="1.2"
      />
      {/* A patch sewn on the cone. */}
      <g transform="rotate(14 1.5 -13)">
        <rect x="-1.5" y="-16" width="6" height="5.5" rx="0.6" fill={B.pink} />
        <path
          d="M-2.2 -15 l1.4 0.4 M-2.2 -12 l1.4 0.4 M4 -15 l1.4 0.4 M4 -12 l1.4 0.4"
          stroke={B.cream}
          strokeWidth="0.7"
          strokeLinecap="round"
        />
      </g>
      <circle cx="10.6" cy="-24" r="2" fill={B.amber} stroke={B.amberDeep} strokeWidth="0.6" />
    </g>
  )
}

function Particles() {
  return <CandyFall items={BOX_CANDIES} />
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px)`
const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const epiphanyLook: Look = {
  id: "epiphany",
  Scene,
  strip: false,
  night: true,
  cards: true,
  motif: CANDY,
  colors: {
    light: B.plumLight,
    main: B.plum,
    deep: B.plumDeep,
    accent: B.amber,
    accentDeep: B.amberDeep,
    accentInk: B.aubergine,
    ink: B.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: B.plum, text: B.white },
      { fill: B.amberLight, text: B.aubergine },
      { fill: B.aubergine, text: B.white },
      { fill: B.pink, text: B.aubergine },
      { fill: PN.blue, text: B.white },
      { fill: B.mint, text: B.aubergine },
    ],
    mine: { fill: B.amber, text: B.aubergine },
    rim: B.aubergine,
    seam: B.amberLight,
    bulbs: [B.amber, B.cream, B.pink, B.mint],
  },
  confetti: [B.plum, B.amber, B.pink, B.mint, B.cream, PN.blue, B.amberDeep],
  bars: {
    mine: stripes(B.plum, B.pinkDeep),
    other: stripes(B.amber, B.amberLight),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen(B.plumLight, B.plumDeep), text: B.white },
    weak: { fill: sheen(B.cream, B.pink), text: B.ink },
    mine: { fill: sheen(B.amberLight, B.amber), text: B.aubergine },
    cap: null,
  },
  podium: [
    { fill: `linear-gradient(180deg, ${B.amberLight}, ${B.amberDeep})`, text: B.aubergine },
    { fill: `linear-gradient(180deg, ${B.plumLight}, ${B.plum})`, text: B.white },
    { fill: `linear-gradient(180deg, ${B.pink}, ${B.pinkDeep})`, text: B.aubergine },
  ],
  Hero,
  Topper,
  Particles,
}
