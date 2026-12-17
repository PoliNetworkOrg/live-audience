import {
  Snowfall,
  Snowman,
  SPARKLE_PATH,
  StringLights,
  WinterBackdrop,
  XMAS,
} from "../../activities/secret-santa/decorations.tsx"
import type { Look } from "./types.ts"

/** Christmas: the winter sky of the Secret Santa page, red, green and gold, a five-point star. */

const STAR = "M10 0.6 L12.7 7 L19.6 7.5 L14.3 12 L16 18.8 L10 15.1 L4 18.8 L5.7 12 L0.4 7.5 L7.3 7 Z"

function Scene() {
  return (
    <WinterBackdrop>
      {/* Only where the screen is tall enough to give the garland its own strip above the header. */}
      <div className="absolute inset-x-0 top-[env(safe-area-inset-top)] hidden tall:block">
        <StringLights />
      </div>
    </WinterBackdrop>
  )
}

const STARS = [
  { left: "2%", top: "12%", size: 14, delay: 0 },
  { left: "86%", top: "4%", size: 18, delay: 900 },
  { left: "90%", top: "52%", size: 11, delay: 1700 },
  { left: "-4%", top: "60%", size: 12, delay: 2300 },
]

function Hero() {
  return (
    <div aria-hidden className="relative mx-auto mb-8 h-44 w-40">
      <Snowman waving className="xmas-wobble absolute inset-x-4 bottom-0 h-40" />
      {STARS.map((star) => (
        <svg
          aria-hidden
          key={star.left}
          viewBox="0 0 20 20"
          className="xmas-twinkle absolute"
          style={{ left: star.left, top: star.top, width: star.size, animationDelay: `${star.delay}ms` }}
        >
          <path d={SPARKLE_PATH} fill={XMAS.gold} />
        </svg>
      ))}
    </div>
  )
}

/** Santa's hat, with its fur band and pompom. */
function Topper() {
  return (
    <g>
      <path d="M-13 0 C-11 -12 0 -23 13 -18 C8 -15 4 -8 6 0 Z" fill={XMAS.red} />
      <path d="M-9 -4 C-6 -12 0 -18 8 -18" stroke="white" strokeWidth="1.5" opacity="0.3" fill="none" />
      <rect x="-15" y="-3" width="25" height="7" rx="3.5" fill="white" stroke={XMAS.frost} strokeWidth="1" />
      <circle cx="13" cy="-18" r="4.2" fill="white" stroke={XMAS.frost} strokeWidth="1" />
    </g>
  )
}

function Particles() {
  return <Snowfall fixed={false} fullPage={false} />
}

const candy = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px)`

export const christmasLook: Look = {
  id: "christmas",
  Scene,
  strip: true,
  night: false,
  cards: true,
  motif: STAR,
  colors: {
    light: "oklch(68% 0.19 25)",
    main: XMAS.red,
    deep: XMAS.redDark,
    accent: XMAS.gold,
    accentDeep: XMAS.goldDark,
    accentInk: XMAS.navy,
    ink: XMAS.redDark,
  },
  snowy: true,
  wheel: {
    segments: [
      { fill: XMAS.red, text: XMAS.white },
      { fill: XMAS.ice, text: XMAS.redDark },
      { fill: XMAS.pine, text: XMAS.white },
      { fill: XMAS.gold, text: XMAS.navy },
    ],
    mine: { fill: XMAS.blue, text: XMAS.white },
    rim: XMAS.pine,
    seam: XMAS.goldDark,
    bulbs: [XMAS.gold, XMAS.red, XMAS.white, XMAS.pineLight],
  },
  confetti: [XMAS.red, XMAS.gold, XMAS.pine, XMAS.white, XMAS.pineLight, XMAS.redDark, XMAS.sky],
  bars: { mine: candy(XMAS.pine, XMAS.gold), other: candy(XMAS.red, XMAS.white), moving: true },
  words: {
    kind: "pills",
    strong: { fill: XMAS.red, text: XMAS.white },
    weak: { fill: XMAS.pine, text: XMAS.white },
    mine: { fill: XMAS.gold, text: XMAS.navy },
    cap: XMAS.goldDark,
  },
  podium: [
    { fill: `linear-gradient(180deg, ${XMAS.red}, ${XMAS.redDark})`, text: XMAS.white },
    { fill: `linear-gradient(180deg, ${XMAS.pineLight}, ${XMAS.pine})`, text: XMAS.white },
    { fill: `linear-gradient(180deg, ${XMAS.gold}, ${XMAS.goldDark})`, text: XMAS.navy },
  ],
  Hero,
  Topper,
  Particles,
}
