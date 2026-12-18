import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./easter.css"

/**
 * Easter: hand-painted eggs nestled in the grass of a meadow under a lilac morning sky, and a soft
 * brown rabbit keeping watch; on the waiting screen the rabbit sits by a wicker basket full of
 * decorated eggs. Lilac and violet, butter yellow as the precious accent, the eggs in pastels.
 * PoliNetwork's eggs are among them: one painted in its blue with the white network on it (the
 * rabbit holds it on the waiting screen), one white with the network in blue, both hidden in the
 * meadow and hanging from the bunting; the basket's bow is a PoliNetwork-blue ribbon.
 */

const E = {
  // The sky…
  haze: "oklch(91% 0.045 300)",
  cream: "oklch(97.5% 0.03 95)",
  // …lilac and violet…
  lavender: "oklch(93% 0.035 300)",
  lilac: "oklch(81% 0.085 300)",
  violet: "oklch(60% 0.15 298)",
  violetDeep: "oklch(46% 0.14 296)",
  plum: "oklch(30% 0.085 296)",
  // …butter and gold…
  butter: "oklch(92% 0.1 95)",
  gold: "oklch(82% 0.14 85)",
  goldDeep: "oklch(63% 0.13 70)",
  // …the eggs' pastels…
  mint: "oklch(89% 0.075 165)",
  mintDeep: "oklch(66% 0.11 170)",
  sky: "oklch(86% 0.07 235)",
  skyDeep: "oklch(62% 0.12 245)",
  peach: "oklch(87% 0.075 50)",
  coral: "oklch(71% 0.15 32)",
  pink: "oklch(88% 0.06 355)",
  rose: "oklch(70% 0.13 358)",
  // …the meadow…
  grassLight: "oklch(88% 0.12 128)",
  grass: "oklch(78% 0.14 136)",
  grassDeep: "oklch(58% 0.13 146)",
  // …the basket…
  wickerLight: "oklch(84% 0.08 78)",
  wicker: "oklch(71% 0.1 68)",
  wickerDeep: "oklch(50% 0.085 58)",
  wickerDark: "oklch(36% 0.06 50)",
  // …and the rabbit.
  furLight: "oklch(95% 0.02 75)",
  fur: "oklch(85% 0.045 66)",
  furShade: "oklch(73% 0.055 58)",
  furDeep: "oklch(56% 0.055 52)",
  earPink: "oklch(84% 0.075 12)",
  eye: "oklch(26% 0.035 40)",
  white: "oklch(100% 0 0)",
}

/** An egg with a zigzag band painted round it, in the 0 0 20 20 box (the band is a hole). */
const EGG_MOTIF =
  "M10 0.8 C14.6 0.8 17.8 7.4 17.8 12 C17.8 16.4 14.4 19.4 10 19.4 C5.6 19.4 2.2 16.4 2.2 12 C2.2 7.4 5.4 0.8 10 0.8 Z M16.4 9.6 L14.3 11 L12.15 9.6 L10 11 L7.85 9.6 L5.7 11 L3.6 9.6 L3.4 12.2 L5.7 13.6 L7.85 12.2 L10 13.6 L12.15 12.2 L14.3 13.6 L16.6 12.2 Z"

/** An egg centred on (0, 0), 20 wide and 26 tall, widest a little below the middle. */
const EGG = "M0 -13 C6 -13 10 -3 10 4 C10 9.8 5.6 13 0 13 C-5.6 13 -10 9.8 -10 4 C-10 -3 -6 -13 0 -13 Z"

const r1 = (value: number) => Math.round(value * 10) / 10

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

// ---- a painted egg ----------------------------------------------------------------------------

type Pattern = "zigzag" | "dots" | "waves" | "stripes" | "flowers" | "network"
interface Paint {
  base: string
  pattern: Pattern
  /** The pattern's main colour and its second one. */
  a: string
  b: string
}

const EGGS: Paint[] = [
  { base: E.lilac, pattern: "zigzag", a: E.butter, b: E.white },
  { base: E.mint, pattern: "dots", a: E.white, b: E.coral },
  { base: E.sky, pattern: "waves", a: E.butter, b: E.white },
  { base: E.butter, pattern: "flowers", a: E.violet, b: E.lilac },
  { base: E.peach, pattern: "stripes", a: E.white, b: E.coral },
  { base: E.pink, pattern: "zigzag", a: E.mintDeep, b: E.white },
  { base: E.violet, pattern: "dots", a: E.butter, b: E.lilac },
  { base: E.mintDeep, pattern: "stripes", a: E.butter, b: E.white },
  // PoliNetwork's eggs: its blue with the network in white, and the other way round.
  { base: PN.blue, pattern: "network", a: PN.white, b: mix(PN.blue, "white", 45) },
  { base: E.white, pattern: "network", a: PN.blue, b: mix(PN.blue, "white", 40) },
]
/** Where PoliNetwork's eggs are in `EGGS`. */
const PN_EGG = 8
const PN_EGG_WHITE = 9

const ZIGZAG = (() => {
  const xs = Array.from({ length: 9 }, (_, i) => -11 + i * 2.75)
  const top = xs.map((x, i) => `${r1(x)} ${i % 2 ? 2 : -1}`)
  const bottom = [...xs].reverse().map((x, i) => `${r1(x)} ${(xs.length - 1 - i) % 2 ? 6 : 3}`)
  return `M${top.join(" L")} L${bottom.join(" L")} Z`
})()
const DOTS = [
  [-4, -8, 1.4],
  [2.5, -9.5, 1.1],
  [5.5, -4.5, 1.5],
  [-6.5, -2.5, 1.5],
  [0, -4, 1.6],
  [-3.5, 9, 1.4],
  [3.5, 9.5, 1.3],
  [7, 7, 1],
  [-7.5, 7, 1],
] as const

/** The pattern, drawn across the whole egg and clipped to it. */
function EggPattern({ paint }: { paint: Paint }) {
  const { a, b } = paint
  switch (paint.pattern) {
    case "zigzag":
      return (
        <>
          <path d={ZIGZAG} fill={a} />
          <path d="M-11 -4.2 Q0 -2.6 11 -4.2 M-11 9 Q0 10.6 11 9" stroke={b} strokeWidth="1.2" fill="none" />
          {[-4.5, -1.5, 1.5, 4.5].map((x) => (
            <circle key={x} cx={x} cy="-8.2" r="0.9" fill={b} />
          ))}
        </>
      )
    case "dots":
      return (
        <>
          <path
            d="M-11 3 Q-8.25 0 -5.5 3 T0 3 T5.5 3 T11 3"
            stroke={b}
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
          />
          {DOTS.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={a} />
          ))}
        </>
      )
    case "waves":
      return (
        <>
          <path
            d="M-11 -4 Q-8.25 -7 -5.5 -4 T0 -4 T5.5 -4 T11 -4 M-11 6 Q-8.25 3 -5.5 6 T0 6 T5.5 6 T11 6"
            stroke={a}
            strokeWidth="3"
            fill="none"
          />
          <path d="M-11 1 H11" stroke={b} strokeWidth="1.2" strokeDasharray="0.1 2.4" strokeLinecap="round" />
          <path d="M-11 -10 Q0 -8 11 -10" stroke={b} strokeWidth="1" fill="none" />
        </>
      )
    case "stripes":
      return (
        <g fill="none">
          <path
            d="M-11 -6 Q0 -3.6 11 -6 M-11 1 Q0 3.4 11 1 M-11 8 Q0 10.4 11 8"
            stroke={a}
            strokeWidth="2.4"
          />
          <path d="M-11 -2.6 Q0 -0.2 11 -2.6 M-11 4.5 Q0 6.9 11 4.5" stroke={b} strokeWidth="0.9" />
        </g>
      )
    case "flowers":
      return (
        <>
          <path d="M-11 2.2 Q0 4.6 11 2.2" stroke={b} strokeWidth="5.6" fill="none" />
          {[-6, 0, 6].map((x) => (
            <g key={x} transform={`translate(${x} ${x === 0 ? 3.4 : 2.9})`} fill={a}>
              {[0, 72, 144, 216, 288].map((angle) => (
                <circle key={angle} cx="0" cy="-1.3" r="1" transform={`rotate(${angle})`} />
              ))}
              <circle r="0.8" fill={E.butter} />
            </g>
          ))}
          <path d="M-11 -5 Q0 -3 11 -5 M-11 9.4 Q0 11.4 11 9.4" stroke={a} strokeWidth="0.9" fill="none" />
        </>
      )
    case "network":
      // The logo's network painted round the egg's belly, between a dotted band and a scalloped one.
      return (
        <>
          <path d="M-11 -7.6 Q0 -5.8 11 -7.6" stroke={b} strokeWidth="0.8" fill="none" />
          <path
            d="M-11 -9.4 Q0 -7.6 11 -9.4"
            stroke={a}
            strokeWidth="1.1"
            strokeDasharray="0.1 2.1"
            strokeLinecap="round"
            fill="none"
          />
          <g transform="translate(0.2 2.2) scale(1.08)">
            <PnNetwork color={a} nodeScale={1.15} />
          </g>
          <path
            d="M-11 9.8 Q-8.25 12.2 -5.5 9.8 T0 9.8 T5.5 9.8 T11 9.8"
            stroke={a}
            strokeWidth="1.1"
            fill="none"
          />
          <path d="M-11 11.8 Q0 13.4 11 11.8" stroke={b} strokeWidth="0.8" fill="none" />
        </>
      )
  }
}

/** A painted egg centred on (0, 0), 20 × 26, lit from the top left. */
function Egg({ paint }: { paint: Paint }) {
  const id = useSvgId("egg")
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={EGG} />
        </clipPath>
        <radialGradient id={`${id}-s`} cx="-3.6" cy="-5" r="19" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="white" stopOpacity="0.6" />
          <stop offset="0.32" stopColor="white" stopOpacity="0" />
          <stop offset="0.62" stopColor={E.plum} stopOpacity="0" />
          <stop offset="1" stopColor={E.plum} stopOpacity="0.32" />
        </radialGradient>
      </defs>
      <path d={EGG} fill={paint.base} />
      <g clipPath={`url(#${id}-c)`}>
        <EggPattern paint={paint} />
      </g>
      <path d={EGG} fill={`url(#${id}-s)`} />
      <ellipse
        cx="-4.6"
        cy="-6.4"
        rx="1.6"
        ry="3.2"
        fill="white"
        opacity="0.7"
        transform="rotate(24 -4.6 -6.4)"
      />
    </g>
  )
}

// ---- the rabbit --------------------------------------------------------------------------------

/** A soft brown rabbit sitting, facing right, in its own box 0 −20 100 140, its feet at y 116. */
function Rabbit({ twitch = true }: { twitch?: boolean }) {
  const id = useSvgId("rabbit")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-f`} cx="0.38" cy="0.28" r="0.8">
          <stop offset="0" stopColor={E.furLight} />
          <stop offset="0.5" stopColor={E.fur} />
          <stop offset="1" stopColor={E.furShade} />
        </radialGradient>
        <radialGradient id={`${id}-w`} cx="0.4" cy="0.3" r="0.75">
          <stop offset="0" stopColor={E.white} />
          <stop offset="0.7" stopColor={E.furLight} />
          <stop offset="1" stopColor={mix(E.furLight, E.fur, 50)} />
        </radialGradient>
        <linearGradient id={`${id}-e`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={E.furLight} />
          <stop offset="0.5" stopColor={E.fur} />
          <stop offset="1" stopColor={E.furShade} />
        </linearGradient>
        <linearGradient id={`${id}-p`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(E.earPink, "white", 50)} />
          <stop offset="1" stopColor={E.earPink} />
        </linearGradient>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor={E.plum} stopOpacity="0.3" />
          <stop offset="1" stopColor={E.plum} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="52" cy="116" rx="44" ry="5" fill={`url(#${id}-g)`} />
      {/* The far ear, in shade behind the head. */}
      <g className={twitch ? "easter-ear-back" : undefined}>
        <path
          d="M58 30 C50 18 45 2 48 -10 C50 -18 58 -16 61 -6 C64 4 65 18 66 28 Z"
          fill={mix(E.fur, E.furShade, 50)}
        />
        <path
          d="M58.5 24 C53 14 50 2 52 -6 C53.5 -11 57 -9 58.6 -3 C60.6 5 61 15 61.6 23 Z"
          fill={E.earPink}
          opacity="0.7"
        />
      </g>
      {/* The tail, then the body, its haunch and the big hind foot. */}
      <circle cx="15" cy="97" r="9.5" fill={`url(#${id}-w)`} />
      <path
        d="M54 50 C36 51 18 64 15 86 C13 104 22 115 38 115 L72 115 C78 115 80 108 77 98 C73 86 74 72 70 62 C67 55 61 50 54 50 Z"
        fill={`url(#${id}-f)`}
      />
      <ellipse cx="37" cy="93" rx="21" ry="19" fill={`url(#${id}-f)`} />
      <path
        d="M51 80 C57 90 56 104 47 112"
        stroke={E.furShade}
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M24 80 C30 74 38 73 44 76"
        stroke="white"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        opacity="0.5"
      />
      <ellipse cx="45" cy="112.5" rx="18" ry="4.6" fill={`url(#${id}-w)`} />
      <path d="M58 111 v3 M61 110.6 v3.2" stroke={E.furShade} strokeWidth="0.8" strokeLinecap="round" />
      {/* A white chest, the front leg and both front paws. */}
      <path d="M66 58 C76 64 78 82 74 96 C70 90 66 78 62 64 Z" fill={`url(#${id}-w)`} opacity="0.9" />
      <path d="M63 90 C63 100 62 106 61 111 L70 111 C71 104 72 98 72 90 Z" fill={`url(#${id}-e)`} />
      <ellipse cx="66" cy="111.5" rx="6.4" ry="4.2" fill={`url(#${id}-w)`} />
      <ellipse cx="76.5" cy="112.5" rx="6" ry="3.8" fill={`url(#${id}-w)`} />
      <path d="M66 109.6 v3 M77 110.6 v2.8" stroke={E.furShade} strokeWidth="0.8" strokeLinecap="round" />
      {/* The head, the white muzzle, the cheek. */}
      <ellipse cx="72" cy="40" rx="20" ry="17" fill={`url(#${id}-f)`} transform="rotate(-8 72 40)" />
      <ellipse cx="85" cy="47" rx="10" ry="8" fill={`url(#${id}-w)`} />
      <ellipse cx="80" cy="49" rx="4.4" ry="2.6" fill={E.earPink} opacity="0.4" />
      {/* The near ear, lined in pink: it twitches now and then. */}
      <g className={twitch ? "easter-ear" : undefined}>
        <path
          d="M65 29 C59 15 57 -3 62 -13 C66 -20 74 -17 76 -6 C78 6 76 18 74 28 Z"
          fill={`url(#${id}-e)`}
        />
        <path
          d="M66.6 23 C62.6 11 61.6 -2 64.6 -9 C67.4 -13 71.4 -10.6 72.4 -3 C73.4 6 72.6 15 71 22 Z"
          fill={`url(#${id}-p)`}
        />
        <path d="M63.6 -6 C62.6 0 63 8 65 16" stroke="white" strokeWidth="1.2" fill="none" opacity="0.5" />
      </g>
      {/* A big dark eye with two glints, the nose and mouth, whiskers. */}
      <ellipse cx="78.5" cy="36.5" rx="3.6" ry="4.2" fill={E.eye} />
      <circle cx="79.8" cy="34.9" r="1.3" fill="white" />
      <circle cx="77.4" cy="38.6" r="0.6" fill="white" opacity="0.7" />
      <path
        d="M75 31.6 C76.6 30.6 79 30.6 80.8 31.8"
        stroke={E.furDeep}
        strokeWidth="0.8"
        fill="none"
        opacity="0.6"
      />
      <path
        d="M92 42.6 C93.6 42.6 94.6 43.8 94 45 L92.6 46.4 L91.2 45 C90.6 43.8 90.6 42.6 92 42.6 Z"
        fill={E.rose}
      />
      <path
        d="M92.6 46.4 C92.6 48 91.2 49 90 48.6 M92.6 46.4 C93 48 94.2 48.8 95.2 48.2"
        stroke={E.furDeep}
        strokeWidth="0.8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M93 46.5 L106 43.5 M93.4 47.8 L106 48.6 M92.6 49 L104 53"
        stroke={E.furDeep}
        strokeWidth="0.5"
        opacity="0.55"
        strokeLinecap="round"
      />
    </g>
  )
}

// ---- a wicker basket ---------------------------------------------------------------------------

const BASKET = { cx: 180, rim: 134, rx: 52, ry: 12, bottom: 184 }
const RIM_FRONT = `M${BASKET.cx - BASKET.rx} ${BASKET.rim} C${BASKET.cx - BASKET.rx} ${BASKET.rim + 10} ${BASKET.cx - 28} ${BASKET.rim + BASKET.ry + 2} ${BASKET.cx} ${BASKET.rim + BASKET.ry + 2} C${BASKET.cx + 28} ${BASKET.rim + BASKET.ry + 2} ${BASKET.cx + BASKET.rx} ${BASKET.rim + 10} ${BASKET.cx + BASKET.rx} ${BASKET.rim}`
const RIM_BACK = `M${BASKET.cx - BASKET.rx} ${BASKET.rim} C${BASKET.cx - BASKET.rx} ${BASKET.rim - 10} ${BASKET.cx - 28} ${BASKET.rim - BASKET.ry} ${BASKET.cx} ${BASKET.rim - BASKET.ry} C${BASKET.cx + 28} ${BASKET.rim - BASKET.ry} ${BASKET.cx + BASKET.rx} ${BASKET.rim - 10} ${BASKET.cx + BASKET.rx} ${BASKET.rim}`
const BODY = `${RIM_FRONT} C232 160 220 ${BASKET.bottom} ${BASKET.cx} ${BASKET.bottom} C140 ${BASKET.bottom} 128 160 128 ${BASKET.rim} Z`
/** The rows of the weave, curving round the basket like its rim. */
const WEAVE_ROWS = [154, 162, 170, 178, 186].map((y) => `M120 ${y - 12} C140 ${y} 220 ${y} 240 ${y - 12}`)

/** The eggs piled in the basket, back to front. */
const BASKET_EGGS = [
  { x: 152, y: 124, s: 1.05, rot: -24, paint: 2 },
  { x: 206, y: 122, s: 1.1, rot: 18, paint: 4 },
  { x: 178, y: 116, s: 1.2, rot: -4, paint: PN_EGG_WHITE, wobble: true },
  { x: 160, y: 132, s: 1.05, rot: 14, paint: 3 },
  { x: 198, y: 134, s: 1.05, rot: -16, paint: 1 },
]

function Basket() {
  const id = useSvgId("basket")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={E.wickerLight} />
          <stop offset="0.55" stopColor={E.wicker} />
          <stop offset="1" stopColor={E.wickerDeep} />
        </linearGradient>
        <linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={E.wickerLight} />
          <stop offset="0.5" stopColor={E.wicker} />
          <stop offset="1" stopColor={E.wickerDeep} />
        </linearGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(PN.blue, "white", 45)} />
          <stop offset="1" stopColor={PN.blue} />
        </linearGradient>
        <clipPath id={`${id}-c`}>
          <path d={BODY} />
        </clipPath>
      </defs>
      {/* The handle, arching behind the eggs, wound with a lilac ribbon. */}
      <path
        d="M134 136 C130 74 230 74 226 136"
        stroke={E.wickerDeep}
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M134 136 C130 74 230 74 226 136"
        stroke={`url(#${id}-r)`}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M134 136 C130 74 230 74 226 136"
        stroke={E.wickerDeep}
        strokeWidth="6"
        fill="none"
        strokeDasharray="1.4 4"
        opacity="0.6"
      />
      <path
        d="M140 110 C146 92 164 84 180 83"
        stroke="white"
        strokeWidth="1.4"
        fill="none"
        opacity="0.5"
        strokeLinecap="round"
      />
      {/* The inside of the basket, and straw. */}
      <ellipse cx={BASKET.cx} cy={BASKET.rim} rx={BASKET.rx} ry={BASKET.ry} fill={E.wickerDark} />
      <path d={RIM_BACK} stroke={`url(#${id}-r)`} strokeWidth="5" fill="none" />
      <path
        d="M136 134 C146 124 160 122 168 126 C176 118 194 118 200 124 C210 120 222 126 224 134 Z"
        fill={E.grassDeep}
      />
      {BASKET_EGGS.map((egg) => (
        <g key={egg.x} transform={`translate(${egg.x} ${egg.y}) rotate(${egg.rot}) scale(${egg.s})`}>
          <g className={egg.wobble ? "easter-wobble" : undefined}>
            <Egg paint={EGGS[egg.paint] as Paint} />
          </g>
        </g>
      ))}
      {/* The front of the basket, woven. */}
      <path d={BODY} fill={`url(#${id}-b)`} />
      <g clipPath={`url(#${id}-c)`} fill="none">
        {WEAVE_ROWS.map((d, i) => (
          <g key={d}>
            <path d={d} stroke={E.wickerDeep} strokeWidth="7.4" opacity="0.55" />
            <path
              d={d}
              stroke={`url(#${id}-r)`}
              strokeWidth="5.6"
              strokeDasharray="11 3"
              strokeDashoffset={i % 2 ? 7 : 0}
              strokeLinecap="round"
            />
            <path
              d={d}
              stroke="white"
              strokeWidth="1"
              strokeDasharray="9 5"
              strokeDashoffset={i % 2 ? 6 : -1}
              opacity="0.35"
              transform="translate(0 -1.6)"
            />
          </g>
        ))}
        <ellipse cx="226" cy="164" rx="16" ry="30" fill={E.wickerDark} opacity="0.18" />
      </g>
      {/* The braided rim in front. */}
      <path d={RIM_FRONT} stroke={E.wickerDeep} strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d={RIM_FRONT} stroke={`url(#${id}-r)`} strokeWidth="6.4" fill="none" strokeLinecap="round" />
      <path
        d={RIM_FRONT}
        stroke={E.wickerDeep}
        strokeWidth="6.4"
        fill="none"
        strokeDasharray="2 3.4"
        opacity="0.5"
      />
      {/* Blades of straw spilling over the rim. */}
      <g stroke={E.grass} strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M140 140 q-4 4 -6 10 M146 143 q-2 4 -1 9 M214 143 q3 4 3 9 M222 140 q4 3 6 9" />
      </g>
      {/* A satin bow in PoliNetwork blue, tied where the handle meets the rim. */}
      <g transform="translate(134 128)">
        <path d="M0 0 C-10 -10 -20 -4 -16 4 C-13 9 -5 5 0 0 Z" fill={`url(#${id}-s)`} />
        <path d="M0 0 C8 -12 20 -8 17 1 C14 7 5 5 0 0 Z" fill={`url(#${id}-s)`} />
        <path
          d="M0 0 C-3 8 -6 14 -10 20 L-5 20 C-2 14 0 8 0 0 Z M0 0 C3 8 5 14 9 19 L13 17 C8 12 4 7 0 0 Z"
          fill={PN.blue}
        />
        <ellipse cx="0" cy="0" rx="3.4" ry="3" fill={PN.navy} />
        <path d="M-12 -2 C-10 -4 -7 -4 -4 -1" stroke="white" strokeWidth="1" fill="none" opacity="0.6" />
      </g>
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** A tuft of grass blades, `width` wide at its base, drawn up from (0, 0). */
function tuft(width: number, height: number, salt: number) {
  const blades = Math.max(4, Math.round(width / 3))
  let d = ""
  for (let i = 0; i < blades; i++) {
    const x = r1(-width / 2 + (width * (i + 0.5)) / blades)
    const h = r1(height * (0.55 + scatter(i, salt) * 0.45))
    const lean = r1((scatter(i, salt + 1) - 0.5) * height * 0.5)
    d += `M${r1(x - 1.6)} 0 Q${r1(x + lean * 0.3)} ${r1(-h * 0.6)} ${r1(x + lean)} ${-h} Q${r1(x + lean * 0.3 + 0.8)} ${r1(-h * 0.5)} ${r1(x + 1.6)} 0 Z `
  }
  return d
}

/** The eggs hidden in the meadow: across (%), up (%), size (px), tilt, paint, rocking. */
const MEADOW_EGGS = [
  { left: 7, bottom: 8, size: 44, rot: -14, paint: 0, wobble: true },
  { left: 24, bottom: 22, size: 30, rot: 10, paint: PN_EGG_WHITE, wobble: false },
  { left: 40, bottom: 5, size: 38, rot: 20, paint: 4, wobble: false },
  { left: 57, bottom: 18, size: 30, rot: -8, paint: 3, wobble: true },
  { left: 63, bottom: 2, size: 46, rot: -18, paint: PN_EGG, wobble: false },
  { left: 92, bottom: 10, size: 36, rot: 12, paint: 5, wobble: true },
] as const

const SCENE_SPARKLES = [
  { left: "12%", bottom: "17%", size: 12, delay: 0 },
  { left: "47%", bottom: "13%", size: 9, delay: 1200 },
  { left: "71%", bottom: "20%", size: 11, delay: 2300 },
  { left: "86%", bottom: "4%", size: 8, delay: 600 },
]

const CLOUDS = [
  { left: "-6%", top: "16%", width: 150, delay: 0, opacity: 0.85 },
  { left: "62%", top: "28%", width: 120, delay: -14, opacity: 0.7 },
  { left: "30%", top: "44%", width: 90, delay: -6, opacity: 0.55 },
]

/** A soft cloud, 120 × 50, lit from above. */
function Cloud() {
  const id = useSvgId("cloud")
  return (
    <svg aria-hidden viewBox="0 0 120 50" className="block w-full" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor={E.lavender} />
        </linearGradient>
      </defs>
      <path
        d="M14 46 C2 46 0 32 12 30 C10 18 26 12 34 20 C38 6 60 2 68 16 C76 8 92 12 92 24 C104 20 116 30 110 40 C114 46 108 48 102 46 Z"
        fill={`url(#${id})`}
      />
    </svg>
  )
}

function Meadow() {
  const back = useSvgId("easter-back")
  const front = useSvgId("easter-front")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[34svh] min-h-44">
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={back} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="oklch(91% 0.08 140)" />
            <stop offset="0.5" stopColor="oklch(88% 0.09 145)" />
          </linearGradient>
          <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={E.grassLight} />
            <stop offset="0.45" stopColor={E.grass} />
            <stop offset="1" stopColor="oklch(70% 0.14 142)" />
          </linearGradient>
        </defs>
        <path d="M0 90 C300 30 620 40 900 80 S1400 30 1600 70 V400 H0 Z" fill={`url(#${back})`} />
        <path
          d="M0 190 C320 130 700 150 1000 182 S1440 128 1600 160 V400 H0 Z"
          fill={E.grassDeep}
          opacity="0.12"
          transform="translate(0 -8)"
        />
        <path d="M0 190 C320 130 700 150 1000 182 S1440 128 1600 160 V400 H0 Z" fill={`url(#${front})`} />
      </svg>
      {MEADOW_EGGS.map((egg, i) => (
        <svg
          aria-hidden
          key={egg.left}
          viewBox="-16 -16 32 30"
          className="absolute -translate-x-1/2"
          style={{ left: `${egg.left}%`, bottom: `${egg.bottom}%`, width: egg.size }}
          overflow="visible"
        >
          <ellipse cx="1.5" cy="12.6" rx="11" ry="2.2" fill={E.grassDeep} opacity="0.4" />
          <g transform={`rotate(${egg.rot})`}>
            <g
              className={egg.wobble ? "easter-wobble" : undefined}
              style={{ animationDelay: `${-i * 1.7}s` }}
            >
              <Egg paint={EGGS[egg.paint] as Paint} />
            </g>
          </g>
          {/* Grass growing up in front of the egg's foot. */}
          <path d={tuft(26, 9, i * 5 + 3)} transform="translate(0 14)" fill={E.grass} />
          <path d={tuft(18, 6, i * 5 + 7)} transform="translate(3 14.5)" fill={E.grassLight} />
        </svg>
      ))}
      <svg
        aria-hidden
        viewBox="0 -20 100 140"
        className="absolute h-[clamp(6rem,15svh,9rem)] -scale-x-100"
        style={{ right: "max(0.5rem, 14%)", bottom: "7%" }}
        overflow="visible"
      >
        <Rabbit />
      </svg>
      {SCENE_SPARKLES.map((sparkle) => (
        <svg
          aria-hidden
          key={sparkle.left}
          viewBox="0 0 20 20"
          className="absolute"
          style={{ left: sparkle.left, bottom: sparkle.bottom, width: sparkle.size }}
        >
          <path
            d={SPARKLE_PATH}
            fill={E.gold}
            className="easter-twinkle"
            style={{ animationDelay: `${sparkle.delay}ms` }}
          />
        </svg>
      ))}
    </div>
  )
}

/** The bunting's swags: pins every 240 px, eggs hanging along each swag. */
const SWAG = 240
const BUNTING = (() => {
  const string: string[] = []
  const eggs: { x: number; y: number; rot: number; paint: number }[] = []
  for (let k = 0; k < 6; k++) {
    const x0 = k * SWAG
    string.push(`M${x0} 3 Q${x0 + SWAG / 2} 26 ${x0 + SWAG} 3`)
    for (let n = 1; n <= 5; n++) {
      const t = n / 6
      const x = x0 + SWAG * t
      const y = 3 + 2 * t * (1 - t) * 23
      eggs.push({ x: r1(x), y: r1(y), rot: Math.round((0.5 - t) * 16), paint: (k * 5 + n) % EGGS.length })
    }
  }
  return { string: string.join(" "), eggs }
})()

/** A string of painted eggs across the top, on screens tall enough to give it its own strip. */
function Bunting() {
  return (
    <div className="absolute inset-x-0 top-[env(safe-area-inset-top)] hidden h-10 overflow-hidden tall:block">
      <svg
        aria-hidden
        viewBox={`0 0 ${SWAG * 6} 40`}
        className="absolute top-0 left-1/2 h-10 -translate-x-1/2"
        style={{ width: SWAG * 6 }}
      >
        <path d={BUNTING.string} stroke={E.violet} strokeWidth="1.2" fill="none" opacity="0.7" />
        {BUNTING.eggs.map((egg) => (
          <g key={egg.x} transform={`translate(${egg.x} ${egg.y}) rotate(${egg.rot})`}>
            <path d="M0 0 V4" stroke={E.violet} strokeWidth="1" opacity="0.7" />
            <g transform="translate(0 13) scale(0.62)">
              <Egg paint={EGGS[egg.paint] as Paint} />
            </g>
          </g>
        ))}
      </svg>
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: E.cream }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(36rem 22rem at 80% 12%, ${mix(E.butter, "transparent", 55)}, transparent 70%), linear-gradient(to bottom, ${E.haze} 0%, ${E.lavender} 38%, ${E.cream} 72%)`,
        }}
      >
        {CLOUDS.map((cloud) => (
          <div
            key={cloud.left}
            className="easter-cloud absolute"
            style={{
              left: cloud.left,
              top: cloud.top,
              width: cloud.width,
              opacity: cloud.opacity,
              animationDelay: `${cloud.delay}s`,
            }}
          >
            <Cloud />
          </div>
        ))}
        <Meadow />
        <Bunting />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

const HERO_SPARKLES = [
  { x: 128, y: 70, size: 10, delay: 0 },
  { x: 236, y: 92, size: 8, delay: 1300 },
  { x: 120, y: 134, size: 8, delay: 2200 },
]

function Hero() {
  const halo = useSvgId("hero-halo")
  const ground = useSvgId("hero-ground")
  const plinth = useSvgId("hero-plinth")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 206" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={halo} cx="0.5" cy="0.45" r="0.5">
            <stop offset="0" stopColor={E.cream} />
            <stop offset="0.55" stopColor={E.lavender} />
            <stop offset="0.85" stopColor={E.haze} stopOpacity="0.7" />
            <stop offset="1" stopColor={E.haze} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={E.grassLight} />
            <stop offset="0.5" stopColor={E.grass} />
            <stop offset="1" stopColor="oklch(68% 0.14 144)" />
          </linearGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={E.plum} stopOpacity="0.25" />
            <stop offset="1" stopColor={E.plum} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="130" cy="98" r="106" fill={`url(#${halo})`} />
        <ellipse cx="130" cy="199" rx="116" ry="8" fill={`url(#${plinth})`} />
        <path
          d="M14 178 C26 162 70 156 130 156 C190 156 234 162 246 178 C248 192 206 200 130 200 C54 200 12 192 14 178 Z"
          fill={`url(#${ground})`}
        />
        <path
          d="M20 175 C36 164 70 160 104 159"
          stroke="white"
          strokeWidth="2"
          opacity="0.45"
          fill="none"
          strokeLinecap="round"
        />
        <g transform="translate(14 66) scale(0.98)">
          <Rabbit />
        </g>
        <Basket />
        {/* An egg rolled out on the grass. */}
        <g transform="translate(116 188) rotate(-70) scale(0.7)">
          <Egg paint={EGGS[6] as Paint} />
        </g>
        {/* The rabbit's own egg, PoliNetwork's, held up between its front paws. */}
        <ellipse cx="103" cy="182" rx="17" ry="3" fill={E.grassDeep} opacity="0.45" />
        <g transform="translate(103 162) rotate(6) scale(1.5)">
          <g className="easter-wobble" style={{ animationDelay: "-2.6s" }}>
            <Egg paint={EGGS[PN_EGG] as Paint} />
          </g>
        </g>
        <HeldPaw x={88} y={164} rot={-34} />
        <path d={tuft(30, 10, 3)} transform="translate(30 186)" fill={E.grass} />
        <path d={tuft(24, 9, 9)} transform="translate(232 184)" fill={E.grass} />
        <path d={tuft(20, 7, 15)} transform="translate(124 192)" fill={E.grassLight} />
        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={E.gold}
              className="easter-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

/** A front paw resting on the rabbit's egg, from the side, centred on (x, y). */
function HeldPaw({ x, y, rot }: { x: number; y: number; rot: number }) {
  const id = useSvgId("paw")
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs>
        <radialGradient id={id} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor={E.white} />
          <stop offset="0.7" stopColor={E.furLight} />
          <stop offset="1" stopColor={mix(E.furLight, E.fur, 40)} />
        </radialGradient>
      </defs>
      <path d="M-7 3 C-9 -2 -6 -6 0 -6 C5 -6 8 -3 7 1 C6 4 2 5 -2 5 Z" fill={`url(#${id})`} />
      <path d="M4.2 -4 v3 M6.2 -1.8 v2.6" stroke={E.furShade} strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** Bunny ears on a headband, with a little bow: for the piggy bank and friends. */
function Topper() {
  const id = useSvgId("bunny-ears")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={E.white} />
          <stop offset="0.6" stopColor={E.furLight} />
          <stop offset="1" stopColor={E.fur} />
        </linearGradient>
        <linearGradient id={`${id}-p`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(E.earPink, "white", 40)} />
          <stop offset="1" stopColor={E.earPink} />
        </linearGradient>
      </defs>
      <g transform="rotate(-14 -6 0)">
        <path
          d="M-9 0 C-12 -10 -11 -22 -6 -26 C-1 -22 0 -10 -3 0 Z"
          fill={`url(#${id}-f)`}
          stroke={E.fur}
          strokeWidth="0.6"
        />
        <path d="M-7.6 -2 C-9.6 -10 -9 -19 -6 -22 C-3 -19 -2.6 -10 -4.4 -2 Z" fill={`url(#${id}-p)`} />
      </g>
      <g transform="rotate(18 6 0)">
        <path
          d="M3 0 C0 -9 1 -18 6 -21 C11 -18 12 -9 9 0 Z"
          fill={`url(#${id}-f)`}
          stroke={E.fur}
          strokeWidth="0.6"
        />
        <path d="M4.4 -2 C2.8 -8 3.2 -15 6 -17.6 C8.8 -15 9.2 -8 7.6 -2 Z" fill={`url(#${id}-p)`} />
      </g>
      <path
        d="M-13.5 2 C-10 -3.5 10 -3.5 13.5 2"
        stroke={E.violetDeep}
        strokeWidth="3.8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-11.6 -0.6 C-7.4 -3.4 7.4 -3.4 11.6 -0.6"
        stroke={E.lilac}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      {/* A PoliNetwork badge pinned to the band. */}
      <PnLogo x={8.6} y={-1} size={7.4} dotted={false} />
    </g>
  )
}

const FALLING = Array.from({ length: 10 }, (_, i) => ({
  left: r1(3 + scatter(i, 40) * 92),
  size: Math.round(9 + scatter(i, 41) * 6),
  paint: EGGS[i % EGGS.length] as Paint,
  opacity: r1(0.65 + scatter(i, 42) * 0.3),
  duration: r1(8 + scatter(i, 43) * 5),
  delay: r1(-scatter(i, 44) * 12),
  drift: Math.round((scatter(i, 45) - 0.5) * 50),
  spin: Math.round((scatter(i, 46) - 0.5) * 300),
}))

/** Little painted eggs tumbling down. */
function Particles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {FALLING.map((egg) => (
        <svg
          aria-hidden
          key={egg.left}
          viewBox="-11 -14 22 28"
          width={egg.size}
          height={Math.round(egg.size * 1.3)}
          className="easter-fall absolute -top-5"
          style={
            {
              left: `${egg.left}%`,
              opacity: egg.opacity,
              animationDuration: `${egg.duration}s`,
              animationDelay: `${egg.delay}s`,
              "--drift": `${egg.drift}px`,
              "--spin": `${egg.spin}deg`,
              "--fall": "18rem",
            } as CSSProperties
          }
        >
          <path d={EGG} fill={egg.paint.base} />
          <path
            d="M-8.6 2 L-6 -0.6 L-3 2 L0 -0.6 L3 2 L6 -0.6 L8.6 2"
            stroke={egg.paint.a}
            strokeWidth="2.2"
            fill="none"
            strokeLinejoin="round"
          />
          <ellipse cx="-4" cy="-6" rx="1.6" ry="3" fill="white" opacity="0.6" transform="rotate(24 -4 -6)" />
        </svg>
      ))}
    </div>
  )
}

/** Diagonal stripes, 22.6px along the bar so the sliding loops. */
const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px)`
const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const easterLook: Look = {
  id: "easter",
  Scene,
  strip: true,
  night: false,
  cards: true,
  motif: EGG_MOTIF,
  colors: {
    light: E.lilac,
    main: E.violet,
    deep: E.violetDeep,
    accent: E.gold,
    accentDeep: E.goldDeep,
    accentInk: E.plum,
    ink: "oklch(37% 0.11 296)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: E.violetDeep, text: E.white },
      { fill: E.butter, text: E.plum },
      { fill: PN.blue, text: E.white },
      // A shade deeper than `violet`, so the small white names read well (4.5:1).
      { fill: "oklch(53% 0.15 298)", text: E.white },
      { fill: E.mint, text: E.plum },
      { fill: E.peach, text: E.plum },
    ],
    mine: { fill: E.gold, text: E.plum },
    rim: E.plum,
    seam: E.white,
    bulbs: [E.butter, E.white, E.mint, E.pink],
  },
  confetti: [E.lilac, E.butter, E.mint, PN.blue, E.peach, E.pink, E.violet, E.white],
  bars: {
    mine: stripes(E.violet, "oklch(67% 0.13 298)"),
    other: stripes(E.butter, mix(E.butter, "white", 50)),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen("oklch(67% 0.13 298)", E.violetDeep), text: E.white },
    weak: { fill: sheen(E.cream, E.butter), text: E.plum },
    mine: { fill: sheen(mix(E.mint, "white", 40), E.mint), text: E.plum },
    cap: null,
  },
  podium: [
    { fill: sheen(E.butter, E.gold), text: E.plum },
    { fill: sheen(E.lavender, E.lilac), text: E.plum },
    { fill: sheen(mix(E.mint, "white", 40), E.mint), text: E.plum },
  ],
  Hero,
  Topper,
  Particles,
}
