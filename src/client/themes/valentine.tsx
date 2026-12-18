import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./valentine.css"

/**
 * Valentine's Day, the elegant way: a blush-to-rose sky with soft bokeh, glossy hearts drifting up,
 * and on the waiting screen a heart-shaped box of chocolates with its lid lifted. Rose and raspberry,
 * rose gold as the precious accent, and chocolate in support: a luxury chocolatier.
 * With love from PoliNetwork: "xoxo" whose O's are its logo in pink, a heart drawn as a network that
 * beats, hearts carrying the network, a chocolate piped with it and a love letter sealed with it.
 */

const V = {
  // The roses: blush, pastel, light, normal, raspberry, burgundy…
  blush: "oklch(95.5% 0.022 8)",
  petal: "oklch(89% 0.055 6)",
  rose: "oklch(76% 0.12 4)",
  rosy: "oklch(63% 0.185 6)",
  raspberry: "oklch(51% 0.18 8)",
  burgundy: "oklch(38% 0.13 9)",
  wine: "oklch(29% 0.09 10)",
  // …rose gold for the precious things…
  goldLight: "oklch(94% 0.03 55)",
  gold: "oklch(84% 0.062 48)",
  copper: "oklch(63% 0.1 40)",
  // …and the chocolates.
  cream: "oklch(97.5% 0.016 75)",
  ivory: "oklch(92% 0.035 75)",
  milk: "oklch(58% 0.085 52)",
  cocoa: "oklch(40% 0.06 42)",
  ganache: "oklch(26% 0.035 36)",
  white: "oklch(100% 0 0)",
}

/** A heart in the 0 0 20 20 box: round lobes, a soft cleft and a crisp point. */
const HEART =
  "M10 18.4 C7.2 16.1 1 11.7 1 6.5 C1 3.6 3.2 1.6 5.8 1.6 C7.6 1.6 9.1 2.6 10 4.3 C10.9 2.6 12.4 1.6 14.2 1.6 C16.8 1.6 19 3.6 19 6.5 C19 11.7 12.8 16.1 10 18.4 Z"

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const r1 = (value: number) => Math.round(value * 10) / 10

// ---- a big smooth heart, for the box and its lid ------------------------------------------------

/** The classic heart curve, x in [−16, 16], y up in about [−17, 12]; the cleft at t = 0, the point at π. */
function heartXY(t: number): [number, number] {
  const s = Math.sin(t)
  return [16 * s * s * s, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)]
}

/** Points of the heart centred on (cx, cy), `scale` px per unit, squashed vertically by `squash`. */
function heartPoints(cx: number, cy: number, scale: number, squash: number, from: number, to: number) {
  const steps = Math.max(8, Math.round(((to - from) / (Math.PI * 2)) * 180))
  return Array.from({ length: steps + 1 }, (_, i) => {
    const [x, y] = heartXY(from + ((to - from) * i) / steps)
    return `${r1(cx + x * scale)} ${r1(cy - y * scale * squash)}`
  })
}

function heartPath(cx: number, cy: number, scale: number, squash = 1) {
  return `M${heartPoints(cx, cy, scale, squash, 0, Math.PI * 2).join(" L")} Z`
}

// ---- the box of chocolates ----------------------------------------------------------------------

/** The box: its top face centred on (cx, cy), seen from above at an angle, its wall `wall` high. */
const BOX = { cx: 130, cy: 118, scale: 6, squash: 0.52, wall: 22 }
const BOX_TOP = heartPath(BOX.cx, BOX.cy, BOX.scale, BOX.squash)
/** The wall: the lower outline of the base, up the side, and the top face's lower outline back. */
const BOX_WALL = (() => {
  const { cx, cy, scale, squash, wall } = BOX
  const base = heartPoints(cx, cy + wall, scale, squash, Math.PI / 2, (Math.PI * 3) / 2)
  const top = heartPoints(cx, cy, scale, squash, Math.PI / 2, (Math.PI * 3) / 2).reverse()
  return `M${base.join(" L")} L${top.join(" L")} Z`
})()
/** A rose-gold trim round the wall, just under the rim. */
const BOX_TRIM = `M${heartPoints(BOX.cx, BOX.cy + 5, BOX.scale, BOX.squash, Math.PI / 2, (Math.PI * 3) / 2).join(" L")}`
const BOX_FOOT = `M${heartPoints(BOX.cx, BOX.cy + BOX.wall - 3, BOX.scale, BOX.squash, Math.PI / 2, (Math.PI * 3) / 2).join(" L")}`
/** Light on the wall's left side, the one facing the light. */
const BOX_SHINE = `M${heartPoints(BOX.cx, BOX.cy + 12, BOX.scale, BOX.squash, Math.PI * 1.22, Math.PI * 1.46).join(" L")}`
const BOX_OPENING = heartPath(BOX.cx, BOX.cy + 1, BOX.scale * 0.88, BOX.squash)
const BOX_FLOOR = heartPath(BOX.cx, BOX.cy + 6.5, BOX.scale * 0.85, BOX.squash)
const BOX_RIM_LINE = heartPath(BOX.cx, BOX.cy + 0.5, BOX.scale * 0.94, BOX.squash)

/** The lid, standing up behind the box, a little tilted back. */
const LID = { cx: 128, cy: 50, scale: 4.15, squash: 0.94 }
const LID_FACE = heartPath(LID.cx, LID.cy, LID.scale, LID.squash)
const LID_EMBOSS = heartPath(LID.cx, LID.cy - 1, LID.scale * 0.84, LID.squash)

/** A fluted paper cup round (0, 0), as wide as 2·rx, seen from above at an angle. */
function cupPath(rx: number, ry: number, flutes = 18) {
  const at = (a: number, k: number) => `${r1(rx * k * Math.cos(a))} ${r1(ry * k * Math.sin(a))}`
  let d = `M${at(0, 1)}`
  for (let i = 0; i < flutes; i++) {
    d += ` Q${at(((i + 0.5) / flutes) * Math.PI * 2, 1.12)} ${at(((i + 1) / flutes) * Math.PI * 2, 1)}`
  }
  return `${d} Z`
}
const CUP = cupPath(12, 6.4)
const CUP_SIDE = cupPath(11, 6)
const DOME = "M-10.4 0 C-10.8 -12 10.8 -12 10.4 0 C9.2 3.4 -9.2 3.4 -10.4 0 Z"

type Bonbon = "praline" | "heart" | "milk" | "white" | "gold" | "pn"

/** The chocolates in their cups, back row first: cup centre, kind, size. */
const BONBONS: { x: number; y: number; kind: Bonbon; s: number }[] = [
  { x: 79, y: 103, kind: "white", s: 0.94 },
  { x: 105, y: 107, kind: "praline", s: 0.96 },
  { x: 155, y: 107, kind: "gold", s: 0.96 },
  { x: 181, y: 103, kind: "milk", s: 0.94 },
  { x: 68, y: 123, kind: "praline", s: 1 },
  { x: 99, y: 126, kind: "heart", s: 1.02 },
  { x: 130, y: 127, kind: "pn", s: 1.02 },
  { x: 161, y: 126, kind: "white", s: 1.02 },
  { x: 192, y: 123, kind: "heart", s: 1 },
  { x: 101, y: 147, kind: "gold", s: 1.06 },
  { x: 130, y: 149, kind: "heart", s: 1.08 },
  { x: 159, y: 147, kind: "praline", s: 1.06 },
]

interface ChocolateIds {
  cup: string
  dark: string
  milk: string
  white: string
  berry: string
}

function Chocolate({ x, y, kind, s, ids }: (typeof BONBONS)[number] & { ids: ChocolateIds }) {
  const dome = kind === "milk" ? ids.milk : kind === "white" ? ids.white : ids.dark
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* The fluted cup: its side, its rim, the shadow inside. */}
      <path d={CUP_SIDE} transform="translate(0 2.4)" fill={V.copper} />
      <path d={CUP} fill={`url(#${ids.cup})`} stroke={V.copper} strokeWidth="0.5" />
      <ellipse cx="0" cy="1.2" rx="10.6" ry="3.4" fill={V.ganache} opacity="0.35" />
      {kind === "heart" ? (
        <g>
          {/* A heart-shaped truffle lying in its cup: its side, then its glossy top. */}
          <path d={HEART} transform="translate(-10.5 -9.4) scale(1.05 0.66)" fill={V.burgundy} />
          <path d={HEART} transform="translate(-10.5 -11.8) scale(1.05 0.66)" fill={`url(#${ids.berry})`} />
          <path
            d="M-6.6 -7.2 C-6 -9 -3.8 -9.6 -2.4 -8.8"
            stroke="white"
            strokeWidth="1.3"
            strokeLinecap="round"
            fill="none"
            opacity="0.75"
          />
          <circle cx="5.2" cy="-8.2" r="0.8" fill="white" opacity="0.6" />
        </g>
      ) : (
        <g>
          <path d={DOME} fill={`url(#${dome})`} />
          {kind === "praline" && (
            // Stripes of pink drizzle.
            <path
              d="M-7.4 -2.4 L-2.6 -8.2 M-4 -1.2 L2.2 -8.8 M-0.2 -0.8 L5.6 -7.6 M3.6 -1 L7.6 -5.6"
              stroke={V.petal}
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}
          {kind === "milk" && (
            <>
              <path d="M-5.6 -3.6 C-3 -7.6 3 -7.6 5.6 -3.6" stroke={V.ivory} strokeWidth="1" fill="none" />
              <path d="M-4 -1.4 C-1.6 -4.4 1.6 -4.4 4 -1.4" stroke={V.ivory} strokeWidth="0.8" fill="none" />
              <circle cx="0" cy="-7.4" r="1.4" fill={V.gold} stroke={V.copper} strokeWidth="0.4" />
            </>
          )}
          {kind === "white" && (
            // Crumbs of freeze-dried raspberry.
            <g fill={V.rosy}>
              <circle cx="-3.4" cy="-5.2" r="0.9" />
              <circle cx="1.4" cy="-6.8" r="0.8" />
              <circle cx="3.6" cy="-3.8" r="1" />
              <circle cx="-0.8" cy="-3.2" r="0.7" fill={V.raspberry} />
            </g>
          )}
          {kind === "pn" && (
            // PoliNetwork's network piped in white chocolate on top, seen at the dome's angle.
            <g transform="translate(0 -4.8) scale(0.74 0.46)">
              <PnNetwork color={V.cream} nodeScale={1.2} dotted={false} />
            </g>
          )}
          {kind === "gold" && (
            // A flake of rose-gold leaf.
            <path
              d="M-2.6 -7.4 L1 -8.6 L3.2 -6.6 L0.8 -5 L-1.8 -5.6 Z"
              fill={V.gold}
              stroke={V.copper}
              strokeWidth="0.4"
            />
          )}
          <ellipse
            cx="-4"
            cy="-5.2"
            rx="2.2"
            ry="1.2"
            fill="white"
            opacity="0.5"
            transform="rotate(-28 -4 -5.2)"
          />
        </g>
      )}
    </g>
  )
}

/** A satin bow round (0, 0): two loops, two forked tails, the knot. */
function Bow({ satin }: { satin: string }) {
  return (
    <g>
      <path d="M-1 1 L-12 19 L-8.6 18.4 L-6.4 22.4 L2.4 2.4 Z" fill={`url(#${satin})`} />
      <path d="M1 1 L10.4 21.6 L12 17.6 L15.4 18.4 L3 -0.4 Z" fill={`url(#${satin})`} />
      <path d="M-1 1 L-12 19 L-8.6 18.4 L-6.4 22.4 L2.4 2.4 Z" fill={V.copper} opacity="0.25" />
      <path d="M0 0 C-5 -10 -19 -15 -22 -6 C-24 1 -13 4 0 0 Z" fill={`url(#${satin})`} />
      <path d="M0 0 C5 -10 19 -15 22 -6 C24 1 13 4 0 0 Z" fill={`url(#${satin})`} />
      {/* The inside of each loop, in shade, and the satin's folds. */}
      <path
        d="M-2 -0.6 C-8 -6 -15 -7.6 -17.6 -4.6 C-13 -2.4 -7 -0.6 -2 -0.6 Z"
        fill={V.copper}
        opacity="0.55"
      />
      <path d="M2 -0.6 C8 -6 15 -7.6 17.6 -4.6 C13 -2.4 7 -0.6 2 -0.6 Z" fill={V.copper} opacity="0.55" />
      <path
        d="M-4 -3.6 C-9 -10 -16 -11.6 -19.6 -7.6 M4 -3.6 C9 -10 16 -11.6 19.6 -7.6"
        stroke="white"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <ellipse cx="0" cy="0" rx="4.6" ry="4.2" fill={`url(#${satin})`} stroke={V.copper} strokeWidth="0.7" />
      <ellipse cx="-1.2" cy="-1.4" rx="1.8" ry="1.1" fill="white" opacity="0.6" />
    </g>
  )
}

/** A wax seal's wavy edge round (0, 0), `r` wide. */
const SEAL_EDGE = (() => {
  const points = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2
    const r = 7.4 + Math.sin(i * 1.7) * 0.45 + Math.sin(i * 0.9 + 1) * 0.35
    return `${r1(Math.cos(a) * r)} ${r1(Math.sin(a) * r)}`
  })
  return `M${points.join(" L")} Z`
})()

/**
 * viewBox round (0, 0), 56 × 36: a love letter seen from the back, its flap sealed with raspberry wax
 * pressed with PoliNetwork's logo.
 */
function LoveLetter({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={V.cream} />
          <stop offset="1" stopColor={V.ivory} />
        </linearGradient>
        <radialGradient id={`${id}-wax`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={mix(V.rosy, "white", 70)} />
          <stop offset="0.5" stopColor={V.raspberry} />
          <stop offset="1" stopColor={V.burgundy} />
        </radialGradient>
      </defs>
      <rect
        x="-28"
        y="-18"
        width="56"
        height="36"
        rx="2.4"
        fill={`url(#${id}-paper)`}
        stroke={V.gold}
        strokeWidth="0.7"
      />
      {/* The folds: the side flaps meeting under the top one. */}
      <path
        d="M-27.4 17.4 L-4 1 M27.4 17.4 L4 1"
        stroke={V.gold}
        strokeWidth="0.8"
        fill="none"
        opacity="0.8"
      />
      <path
        d="M-28 -17.4 L0 4 L28 -17.4"
        fill={V.cream}
        stroke={V.gold}
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <path d="M-24 -16.6 L-2 0" stroke="white" strokeWidth="1" opacity="0.8" />
      {/* The seal: a drip of wax under it, the pressed edge, the logo in relief. */}
      <g transform="translate(0 4)">
        <path d="M3 5 C4 8 6 9 5.4 10.6 C4.6 12 2.6 11 2.8 9 Z" fill={V.raspberry} />
        <path d={SEAL_EDGE} fill={`url(#${id}-wax)`} />
        <circle r="5.4" fill="none" stroke={V.burgundy} strokeWidth="0.7" opacity="0.6" />
        <circle
          r="5.4"
          fill="none"
          stroke={mix(V.rose, "white", 50)}
          strokeWidth="0.5"
          opacity="0.5"
          transform="translate(0.4 0.5)"
        />
        <g transform="scale(0.46)">
          <PnNetwork color={V.burgundy} transform="translate(0.6 0.8)" />
          <PnNetwork color={mix(V.rose, "white", 40)} />
        </g>
        <ellipse
          cx="-3.6"
          cy="-4.2"
          rx="1.8"
          ry="1"
          fill="white"
          opacity="0.45"
          transform="rotate(-30 -3.6 -4.2)"
        />
      </g>
    </g>
  )
}

const HERO_HEARTS = [
  { x: 96, size: 9, tone: 0, drift: -12, duration: 6.4, delay: -0.6 },
  { x: 152, size: 12, tone: 1, drift: 10, duration: 7.2, delay: -3.4 },
  { x: 122, size: 7, tone: 2, drift: -8, duration: 5.6, delay: -2 },
  { x: 176, size: 8, tone: 0, drift: 12, duration: 6.8, delay: -5.2 },
  { x: 74, size: 10, tone: 1, drift: 9, duration: 7.6, delay: -4.4 },
]

const HERO_SPARKLES = [
  { x: 28, y: 70, size: 10, delay: 0 },
  { x: 226, y: 34, size: 12, delay: 1200 },
  { x: 238, y: 128, size: 8, delay: 2200 },
  { x: 58, y: 18, size: 7, delay: 700 },
]

function Hero() {
  const id = useSvgId("hero")
  const ids: ChocolateIds = {
    cup: `${id}-cup`,
    dark: `${id}-dark`,
    milk: `${id}-milk`,
    white: `${id}-white`,
    berry: `${id}-berry`,
  }
  const lidClip = `${id}-lid-clip`
  const floorClip = `${id}-floor-clip`
  const heartTones = [ids.berry, `${id}-pink`, `${id}-goldheart`]
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 210" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={`${id}-floor`}>
            <stop offset="0" stopColor={V.wine} stopOpacity="0.28" />
            <stop offset="1" stopColor={V.wine} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={V.rose} />
            <stop offset="0.3" stopColor={V.rosy} />
            <stop offset="0.75" stopColor={V.raspberry} />
            <stop offset="1" stopColor={V.burgundy} />
          </linearGradient>
          <linearGradient id={`${id}-wall-shade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.35" stopColor={V.wine} stopOpacity="0" />
            <stop offset="1" stopColor={V.wine} stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mix(V.rose, "white", 70)} />
            <stop offset="0.5" stopColor={V.rosy} />
            <stop offset="1" stopColor={V.raspberry} />
          </linearGradient>
          <linearGradient id={`${id}-inside`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={V.wine} />
            <stop offset="1" stopColor={V.burgundy} />
          </linearGradient>
          <radialGradient id={`${id}-lining`} cx="0.42" cy="0.3" r="0.8">
            <stop offset="0" stopColor={mix(V.raspberry, V.rosy, 40)} />
            <stop offset="0.6" stopColor={V.burgundy} />
            <stop offset="1" stopColor={V.wine} />
          </radialGradient>
          <radialGradient id={`${id}-lid`} cx="0.3" cy="0.22" r="0.95">
            <stop offset="0" stopColor={mix(V.rose, "white", 75)} />
            <stop offset="0.35" stopColor={V.rosy} />
            <stop offset="0.8" stopColor={V.raspberry} />
            <stop offset="1" stopColor={V.burgundy} />
          </radialGradient>
          <linearGradient id={`${id}-satin`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={V.goldLight} />
            <stop offset="0.45" stopColor={V.gold} />
            <stop offset="1" stopColor={V.copper} />
          </linearGradient>
          <linearGradient id={`${id}-band`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={V.copper} />
            <stop offset="0.4" stopColor={V.goldLight} />
            <stop offset="0.6" stopColor={V.gold} />
            <stop offset="1" stopColor={V.copper} />
          </linearGradient>
          <linearGradient id={ids.cup} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={V.goldLight} />
            <stop offset="0.5" stopColor={V.gold} />
            <stop offset="1" stopColor={V.copper} />
          </linearGradient>
          <radialGradient id={ids.dark} cx="0.36" cy="0.25" r="0.85">
            <stop offset="0" stopColor={mix(V.cocoa, "white", 70)} />
            <stop offset="0.45" stopColor={V.cocoa} />
            <stop offset="1" stopColor={V.ganache} />
          </radialGradient>
          <radialGradient id={ids.milk} cx="0.36" cy="0.25" r="0.85">
            <stop offset="0" stopColor={mix(V.milk, "white", 60)} />
            <stop offset="0.5" stopColor={V.milk} />
            <stop offset="1" stopColor={V.cocoa} />
          </radialGradient>
          <radialGradient id={ids.white} cx="0.36" cy="0.25" r="0.85">
            <stop offset="0" stopColor="white" />
            <stop offset="0.55" stopColor={V.cream} />
            <stop offset="1" stopColor={mix(V.ivory, V.milk, 75)} />
          </radialGradient>
          <radialGradient id={ids.berry} cx="0.32" cy="0.25" r="0.85">
            <stop offset="0" stopColor={mix(V.rose, "white", 65)} />
            <stop offset="0.45" stopColor={V.rosy} />
            <stop offset="1" stopColor={V.burgundy} />
          </radialGradient>
          <radialGradient id={`${id}-pink`} cx="0.32" cy="0.25" r="0.85">
            <stop offset="0" stopColor="white" />
            <stop offset="0.5" stopColor={V.petal} />
            <stop offset="1" stopColor={V.rose} />
          </radialGradient>
          <radialGradient id={`${id}-goldheart`} cx="0.32" cy="0.25" r="0.85">
            <stop offset="0" stopColor="white" />
            <stop offset="0.5" stopColor={V.gold} />
            <stop offset="1" stopColor={V.copper} />
          </radialGradient>
          <clipPath id={lidClip}>
            <path d={LID_FACE} />
          </clipPath>
          <clipPath id={floorClip}>
            <path d={BOX_OPENING} />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="196" rx="112" ry="10" fill={`url(#${id}-floor)`} />
        {/* The lid, propped up behind the box: its edge, its glossy face, the ribbon tied round it. */}
        <g className="valentine-lid">
          <g transform={`rotate(-9 ${LID.cx} ${LID.cy + 40})`}>
            <path d={LID_FACE} transform="translate(3 4)" fill={V.burgundy} />
            <path d={LID_FACE} transform="translate(1.5 2)" fill={V.raspberry} />
            <path d={LID_FACE} fill={`url(#${id}-lid)`} />
            <path
              d={LID_EMBOSS}
              fill="none"
              stroke={V.gold}
              strokeWidth="1.3"
              opacity="0.9"
              strokeDasharray="0.1 3.4"
              strokeLinecap="round"
            />
            <g clipPath={`url(#${lidClip})`}>
              <rect x="94" y="-10" width="15" height="140" fill={`url(#${id}-band)`} />
              <rect
                x="60"
                y="26"
                width="140"
                height="13"
                fill={`url(#${id}-band)`}
                transform="rotate(4 128 32)"
              />
              <path d="M94 -10 V130 M109 -10 V130" stroke={V.copper} strokeWidth="0.6" opacity="0.6" />
              {/* The shine on the upper lobe. */}
              <path
                d="M84 16 C70 18 63 30 64 44"
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
                opacity="0.35"
              />
            </g>
            <g transform="translate(101.5 32) scale(1.22)">
              <Bow satin={`${id}-satin`} />
            </g>
            {/* The chocolatier's mark on the lid: PoliNetwork's network stamped in rose-gold foil. */}
            <g transform="translate(147 66)">
              <circle r="9.6" fill={`url(#${id}-satin)`} stroke={V.copper} strokeWidth="0.7" />
              <circle
                r="8"
                fill="none"
                stroke={V.copper}
                strokeWidth="0.5"
                strokeDasharray="0.1 1.4"
                strokeLinecap="round"
              />
              <g transform="scale(0.62)">
                <PnNetwork color={V.copper} />
              </g>
              <ellipse
                cx="-4.4"
                cy="-5"
                rx="2.4"
                ry="1.1"
                fill="white"
                opacity="0.55"
                transform="rotate(-35 -4.4 -5)"
              />
            </g>
          </g>
        </g>
        {/* The box: wall, trim, then the rim and the lined tray full of chocolates. */}
        <path d={BOX_WALL} fill={`url(#${id}-wall)`} />
        <path d={BOX_WALL} fill={`url(#${id}-wall-shade)`} />
        <path d={BOX_TRIM} fill="none" stroke={V.gold} strokeWidth="2.2" />
        <path d={BOX_TRIM} fill="none" stroke={V.goldLight} strokeWidth="0.7" transform="translate(0 -0.6)" />
        <path d={BOX_FOOT} fill="none" stroke={V.wine} strokeWidth="1.4" opacity="0.35" />
        <path
          d={BOX_SHINE}
          stroke="white"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
          opacity="0.3"
        />
        <path d={BOX_TOP} fill={`url(#${id}-rim)`} />
        <path d={BOX_RIM_LINE} fill="none" stroke={V.gold} strokeWidth="0.9" opacity="0.85" />
        <path d={BOX_OPENING} fill={`url(#${id}-inside)`} />
        <g clipPath={`url(#${floorClip})`}>
          <path d={BOX_FLOOR} fill={`url(#${id}-lining)`} />
          {BONBONS.map((bonbon) => (
            <Chocolate key={`${bonbon.x}-${bonbon.y}`} {...bonbon} ids={ids} />
          ))}
        </g>
        <path
          d="M52 98 C58 88 72 84 86 86"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.55"
        />
        {/* Two chocolates that got out of the box. */}
        <ellipse cx="214" cy="194" rx="15" ry="3.2" fill={V.wine} opacity="0.18" />
        <Chocolate x={213} y={186} kind="heart" s={1.05} ids={ids} />
        {/* A love letter left by the box, sealed with PoliNetwork's logo. */}
        <ellipse cx="42" cy="196" rx="30" ry="3.4" fill={V.wine} opacity="0.18" />
        <g transform="translate(40 177) rotate(-9) scale(1.12)">
          <LoveLetter id={id} />
        </g>
        {/* Little hearts rising out of the box. */}
        {HERO_HEARTS.map((heart) => (
          <g
            key={heart.x}
            className="valentine-float"
            style={
              {
                animationDuration: `${heart.duration}s`,
                animationDelay: `${heart.delay}s`,
                "--drift": `${heart.drift}px`,
              } as CSSProperties
            }
          >
            <path
              d={HEART}
              transform={`translate(${heart.x - heart.size / 2} ${100 - heart.size / 2}) scale(${heart.size / 20})`}
              fill={`url(#${heartTones[heart.tone]})`}
            />
          </g>
        ))}
        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={V.gold}
              className="valentine-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- floating hearts ----------------------------------------------------------------------------

/** Each tone: the shine, the body, the edge. */
const TONES = {
  rose: [mix(V.rose, "white", 55), V.rosy, V.raspberry],
  raspberry: [V.rose, V.raspberry, V.burgundy],
  blush: ["white", V.petal, V.rose],
  gold: ["white", V.gold, V.copper],
} as const
type Tone = keyof typeof TONES

/**
 * A glossy heart, an outlined one, one on a curly ribbon like a balloon, or one carrying PoliNetwork's
 * network; viewBox 0 0 20 20 (+ ribbon).
 */
function GlossyHeart({
  size,
  tone,
  kind,
}: {
  size: number
  tone: Tone
  kind: "glossy" | "outline" | "ribbon" | "network"
}) {
  const id = useSvgId("vheart")
  const [shine, body, edge] = TONES[tone]
  const tall = kind === "ribbon"
  return (
    <svg
      aria-hidden
      viewBox={tall ? "0 0 20 32" : "0 0 20 20"}
      width={size}
      height={tall ? (size * 32) / 20 : size}
      overflow="visible"
      className="block"
    >
      <defs>
        <radialGradient id={id} cx="0.32" cy="0.26" r="0.85">
          <stop offset="0" stopColor={shine} />
          <stop offset="0.5" stopColor={body} />
          <stop offset="1" stopColor={edge} />
        </radialGradient>
      </defs>
      {kind === "outline" ? (
        <path
          d={HEART}
          fill="white"
          fillOpacity="0.22"
          stroke={body}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      ) : (
        <>
          {tall && (
            <>
              <path
                d="M10 18.6 C12.6 21 7.4 23 10 25.4 C12.6 27.8 7.6 29.4 10 31.6"
                stroke={V.copper}
                strokeWidth="0.8"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M8.6 19.6 L10 18 L11.4 19.6 Z" fill={edge} />
            </>
          )}
          <path d={HEART} fill={`url(#${id})`} />
          {kind === "network" && (
            <g transform="translate(10.2 8.6) scale(0.5)">
              <PnNetwork
                color={tone === "rose" || tone === "raspberry" ? "white" : V.raspberry}
                nodeScale={1.15}
              />
            </g>
          )}
          <path
            d="M4 6.6 C4.2 4.6 5.6 3.6 7.2 3.8"
            stroke="white"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />
          <circle cx="15.2" cy="5.6" r="0.7" fill="white" opacity="0.55" />
        </>
      )}
    </svg>
  )
}

const KINDS = ["glossy", "network", "ribbon", "glossy", "outline", "network"] as const
const TONE_CYCLE: Tone[] = ["rose", "blush", "raspberry", "gold", "rose", "blush", "raspberry"]

/** Hearts rising up the page, mostly near the sides where the cards leave the scene uncovered. */
const LANES = [3, 88, 14, 62, 30, 95, 8, 76, 46, 20, 84, 38, 68, 92]
const SCENE_HEARTS = LANES.map((lane, i) => {
  const layer = i % 3
  const duration = ([30, 24, 19][layer] as number) + scatter(i, 4) * 8
  return {
    left: r1(lane + (scatter(i, 1) - 0.5) * 4),
    size: Math.round(([14, 20, 28][layer] as number) + scatter(i, 3) * 6),
    kind: KINDS[i % KINDS.length] as (typeof KINDS)[number],
    tone: TONE_CYCLE[i % TONE_CYCLE.length] as Tone,
    opacity: [0.6, 0.8, 0.95][layer] as number,
    duration: r1(duration),
    // Spread along the way up, so the hearts never bunch.
    delay: r1(-((i * 0.618) % 1) * duration),
    sway: Math.round(10 + scatter(i, 6) * 16),
    tilt: Math.round(5 + scatter(i, 7) * 9),
  }
})

const BOKEH = [
  { left: "-6%", top: "18%", size: 150, color: V.white, delay: 0 },
  { left: "72%", top: "10%", size: 120, color: V.petal, delay: -3 },
  { left: "58%", top: "34%", size: 90, color: V.white, delay: -6 },
  { left: "8%", top: "46%", size: 110, color: V.rose, delay: -2 },
  { left: "80%", top: "56%", size: 160, color: V.white, delay: -8 },
  { left: "30%", top: "68%", size: 130, color: V.petal, delay: -4.5 },
  { left: "-4%", top: "80%", size: 120, color: V.white, delay: -7 },
  { left: "64%", top: "84%", size: 100, color: V.rose, delay: -1 },
]

const SCENE_SPARKLES = [
  { left: "12%", top: "30%", size: 12, delay: 0 },
  { left: "88%", top: "24%", size: 10, delay: 1300 },
  { left: "6%", top: "64%", size: 9, delay: 2400 },
  { left: "92%", top: "72%", size: 13, delay: 700 },
  { left: "48%", top: "92%", size: 10, delay: 1900 },
]

/** Where "xoxo" floats: the second only on wide screens, where the cards leave room beside them. */
const XOXO = [
  { left: "58%", top: "88.5%", width: 112, rotate: -6, delay: -5, wide: false },
  { left: "5%", top: "40%", width: 88, rotate: -8, delay: 0, wide: true },
]

/**
 * "xoxo": two kisses drawn as white strokes, and two hugs that are PoliNetwork's logo in pink.
 * viewBox 0 0 88 24.
 */
function Xoxo() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 88 24"
      className="block w-full drop-shadow-[0_2px_3px_oklch(51%_0.18_8/0.3)]"
      overflow="visible"
    >
      <g fill="none" strokeLinecap="round" strokeWidth="3" stroke="white">
        <path d="M5 4.5 C8.6 9 11.6 14.4 16 19.5 M16.4 4.5 C12 9.4 9 14 4.6 19.5" />
        <path d="M49 4.5 C52.6 9 55.6 14.4 60 19.5 M60.4 4.5 C56 9.4 53 14 48.6 19.5" />
      </g>
      {[32, 76].map((x) => (
        <PnLogo key={x} x={x} y={12} size={19} disc={V.rosy} ring="white" rim={V.raspberry} />
      ))}
    </svg>
  )
}

/**
 * A heart drawn as a network, PoliNetwork's way: nodes of different sizes round the outline and
 * inside it, solid links and dotted ones. viewBox −18.5 −14 37 33.
 */
const NET_HEART = (() => {
  // Twelve nodes round the outline, from the cleft clockwise to the point and back up.
  const sizes = [1.2, 1.9, 1.1, 1.5, 1.2, 1, 2, 1.3, 1.1, 1.7, 1, 1.5]
  const outline = sizes.map((r, k) => {
    const [x, y] = heartXY((k / 12) * Math.PI * 2)
    return { x: r1(x), y: r1(-y), r }
  })
  const inner = [
    { x: -7, y: -3, r: 1.4 },
    { x: 5.5, y: -1, r: 1.9 },
    { x: -1.5, y: 6, r: 1.1 },
  ]
  const nodes = [...outline, ...inner]
  // The outline is drawn solid so the heart reads at a glance; the links across it are PoliNetwork's.
  const solid = [...outline.map((_, k) => [k, (k + 1) % 12]), [12, 13], [13, 14], [13, 2]]
  const dotted = [
    [12, 9],
    [12, 0],
    [14, 6],
    [14, 8],
    [13, 4],
    [12, 14],
  ]
  return { nodes, solid, dotted }
})()

function NetworkHeart() {
  const { nodes, solid, dotted } = NET_HEART
  const line = ([a, b]: number[]) => {
    const [from, to] = [nodes[a as number], nodes[b as number]]
    return from && to ? { x1: from.x, y1: from.y, x2: to.x, y2: to.y } : {}
  }
  return (
    <svg aria-hidden viewBox="-18.5 -14 37 33" className="block w-full" overflow="visible">
      <g stroke="white" strokeLinecap="round">
        {solid.map((pair) => (
          <line key={pair.join("-")} {...line(pair)} strokeWidth="0.75" />
        ))}
        {dotted.map((pair) => (
          <line key={pair.join("-")} {...line(pair)} strokeWidth="0.45" strokeDasharray="0.01 0.9" />
        ))}
      </g>
      {nodes.map((node) => (
        <circle key={`${node.x}-${node.y}`} cx={node.x} cy={node.y} r={node.r} fill="white" />
      ))}
    </svg>
  )
}

function Scene() {
  const big = useSvgId("big-heart")
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: V.blush }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(40rem 24rem at 20% 28%, oklch(100% 0 0 / 0.7), transparent 70%), radial-gradient(60rem 30rem at 50% 115%, ${mix(V.rose, "transparent", 70)}, transparent 70%), linear-gradient(to bottom, ${V.blush} 0%, oklch(92% 0.04 6) 35%, oklch(86% 0.075 5) 75%, oklch(80% 0.1 5) 100%)`,
        }}
      >
        {/* Two large soft hearts, far behind everything. */}
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="absolute -bottom-10 -left-16 w-80 -rotate-12 opacity-50"
          overflow="visible"
        >
          <defs>
            <radialGradient id={big} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="white" stopOpacity="0.9" />
              <stop offset="1" stopColor="white" stopOpacity="0.1" />
            </radialGradient>
          </defs>
          <path d={HEART} fill={`url(#${big})`} />
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="absolute top-[30%] -right-24 w-72 rotate-12 opacity-30"
          overflow="visible"
        >
          <path d={HEART} fill={`url(#${big})`} />
        </svg>
        {BOKEH.map((spot) => (
          <span
            key={spot.left + spot.top}
            className="valentine-bokeh absolute block rounded-full"
            style={{
              left: spot.left,
              top: spot.top,
              width: spot.size,
              height: spot.size,
              background: `radial-gradient(circle, ${mix(spot.color, "transparent", 55)} 0%, ${mix(spot.color, "transparent", 30)} 45%, transparent 70%)`,
              animationDelay: `${spot.delay}s`,
            }}
          />
        ))}
        {/* PoliNetwork's heart, beating softly in the strip of sky above the card. */}
        <div
          className="valentine-beat absolute w-[92px] drop-shadow-[0_2px_6px_oklch(51%_0.18_8/0.35)]"
          style={{ left: "max(6%, 16px)", top: "max(80px, 10%)" }}
        >
          <NetworkHeart />
        </div>
        {XOXO.map((word) => (
          <div
            key={word.left}
            className={word.wide ? "valentine-drift absolute hidden md:block" : "valentine-drift absolute"}
            style={{
              left: word.left,
              top: word.top,
              width: word.width,
              rotate: `${word.rotate}deg`,
              animationDelay: `${word.delay}s`,
            }}
          >
            <Xoxo />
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
              fill="white"
              className="valentine-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </svg>
        ))}
        {SCENE_HEARTS.map((heart, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
            key={i}
            className="valentine-rise absolute -bottom-12 block"
            style={
              {
                left: `${heart.left}%`,
                animationDuration: `${heart.duration}s`,
                animationDelay: `${heart.delay}s`,
                "--sway": `${heart.sway}px`,
                "--tilt": `${heart.tilt}deg`,
                "--rise": "calc(-100svh - 4rem)",
              } as CSSProperties
            }
          >
            <span className="block" style={{ opacity: heart.opacity }}>
              <GlossyHeart size={heart.size} tone={heart.tone} kind={heart.kind} />
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

// ---- the piggy bank's headband, and what falls in small boxes ------------------------------------

/** A headband with two glossy hearts bobbing on springs. */
function Topper() {
  const band = useSvgId("band")
  const gloss = useSvgId("bopper")
  return (
    <g>
      <defs>
        <linearGradient id={band} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={V.rosy} />
          <stop offset="0.5" stopColor={V.raspberry} />
          <stop offset="1" stopColor={V.burgundy} />
        </linearGradient>
        <radialGradient id={gloss} cx="0.32" cy="0.26" r="0.85">
          <stop offset="0" stopColor={mix(V.rose, "white", 50)} />
          <stop offset="0.5" stopColor={V.rosy} />
          <stop offset="1" stopColor={V.burgundy} />
        </radialGradient>
      </defs>
      {/* Springs, from the band up to each heart. */}
      <g stroke={V.copper} strokeWidth="1.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-6 -2 L-8.4 -3.6 L-5.6 -5.2 L-8.8 -6.8 L-6 -8.4 L-9.2 -10 L-6.6 -11.6 L-8.6 -13.4" />
        <path d="M6 -2 L8.4 -3.6 L5.6 -5.2 L8.8 -6.8 L6 -8.4 L9.2 -10 L6.6 -11.6 L8.6 -13.4" />
      </g>
      <path
        d="M-13.5 1.5 C-10 -4.5 10 -4.5 13.5 1.5"
        stroke={`url(#${band})`}
        strokeWidth="3.8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-11.6 -0.9 C-7.4 -4.2 7.4 -4.2 11.6 -0.9"
        stroke={V.gold}
        strokeWidth="0.9"
        fill="none"
        opacity="0.95"
        strokeLinecap="round"
      />
      {/* One bopper is a heart, the other PoliNetwork's logo in pink. */}
      <g transform="translate(9.4 -19.5) rotate(14)">
        <PnLogo size={14.5} disc={V.rosy} ring="white" rim={V.burgundy} />
      </g>
      {[{ x: -9, rotate: -16 }].map((bopper) => (
        <g
          key={bopper.x}
          transform={`translate(${bopper.x * 1.05} -19.5) rotate(${bopper.rotate}) scale(0.74)`}
        >
          <path
            d={HEART}
            transform="translate(-10 -10)"
            fill={`url(#${gloss})`}
            stroke={V.burgundy}
            strokeWidth="0.8"
          />
          <path
            d="M-6 -3.4 C-5.8 -5.4 -4.4 -6.4 -2.8 -6.2"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />
        </g>
      ))}
    </g>
  )
}

const FALLING = Array.from({ length: 11 }, (_, i) => ({
  left: r1(3 + scatter(i, 40) * 92),
  size: Math.round(7 + scatter(i, 41) * 7),
  color: [V.rosy, V.petal, V.gold, V.rose][i % 4] as string,
  opacity: r1(0.55 + scatter(i, 42) * 0.4),
  duration: r1(7 + scatter(i, 43) * 5),
  delay: r1(-scatter(i, 44) * 12),
  drift: Math.round((scatter(i, 45) - 0.5) * 50),
  spin: Math.round((scatter(i, 46) - 0.5) * 120),
  logo: i % 4 === 1,
}))

/** Small hearts drifting down, rose, pink and rose gold, and a few pink PoliNetwork logos. */
function Particles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {FALLING.map((heart) => (
        <svg
          aria-hidden
          key={heart.left}
          viewBox="0 0 20 20"
          width={heart.size}
          height={heart.size}
          className="valentine-fall absolute -top-4"
          style={
            {
              left: `${heart.left}%`,
              opacity: heart.opacity,
              animationDuration: `${heart.duration}s`,
              animationDelay: `${heart.delay}s`,
              "--drift": `${heart.drift}px`,
              "--spin": `${heart.spin}deg`,
              "--fall": "18rem",
            } as CSSProperties
          }
        >
          {heart.logo ? (
            <PnLogo x={10} y={10} size={17} disc={V.rosy} ring="white" rim={V.raspberry} dotted={false} />
          ) : (
            <>
              <path d={HEART} fill={heart.color} />
              <path
                d="M4.2 6.4 C4.4 4.8 5.6 4 6.8 4.2"
                stroke="white"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
                opacity="0.7"
              />
            </>
          )}
        </svg>
      ))}
    </div>
  )
}

/** A tile of tiny hearts over a soft vertical sheen, 22.6px wide so the sliding stripes loop. */
function hearts(ink: string, top: string, bottom: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22.6 10'><path d='${HEART}' transform='translate(2.3 2) scale(0.32)' fill='${ink}'/><path d='${HEART}' transform='translate(13.6 2) scale(0.32)' fill='${ink}'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 50% / 22.6px 10px repeat-x, linear-gradient(180deg, ${top}, ${bottom})`
}
const sheen = (light: string, deep: string) => `linear-gradient(180deg, ${light}, ${deep})`

export const valentineLook: Look = {
  id: "valentine",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: HEART,
  colors: {
    light: V.rose,
    main: V.rosy,
    deep: V.burgundy,
    accent: V.gold,
    accentDeep: V.copper,
    accentInk: V.ganache,
    ink: "oklch(36% 0.12 9)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: V.raspberry, text: V.white },
      { fill: V.blush, text: V.burgundy },
      // A shade deeper than `rosy`, so the small white names read well (4.5:1).
      { fill: "oklch(55% 0.185 6)", text: V.white },
      { fill: V.petal, text: V.burgundy },
      { fill: V.cocoa, text: V.cream },
      { fill: V.goldLight, text: V.ganache },
    ],
    mine: { fill: V.gold, text: V.ganache },
    rim: V.burgundy,
    seam: V.gold,
    bulbs: [V.white, V.gold, V.petal, V.rose],
  },
  confetti: [V.rosy, V.petal, V.raspberry, V.gold, V.white, V.rose, V.cocoa],
  bars: {
    mine: hearts("oklch(100% 0 0 / 0.45)", mix(V.rosy, "white", 85), V.raspberry),
    other: hearts("oklch(100% 0 0 / 0.6)", V.petal, mix(V.petal, V.rose, 60)),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen(mix(V.rosy, "white", 85), V.raspberry), text: V.white },
    weak: { fill: sheen(V.blush, V.petal), text: V.burgundy },
    mine: { fill: sheen(V.goldLight, V.gold), text: V.ganache },
    cap: null,
  },
  podium: [
    { fill: sheen(V.rosy, V.raspberry), text: V.white },
    { fill: sheen(V.goldLight, V.gold), text: V.ganache },
    { fill: sheen(V.milk, V.cocoa), text: V.cream },
  ],
  Hero,
  Topper,
  Particles,
}
