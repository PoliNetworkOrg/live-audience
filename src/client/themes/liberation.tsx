import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./liberation.css"

/**
 * Festa della Liberazione, 25 April: spring and freedom. A soft spring sky with doves of peace,
 * meadows in flower under blossoming trees, the tricolour waving on the hill and, on the waiting
 * screen, a pleated tricolour cockade in a garland of spring flowers. Spring green as the main hue,
 * the flag's red as the precious accent.
 *
 * PoliNetwork's part: its logo at the heart of the cockade, and a PoliNetwork kite flying in the
 * spring sky with a tricolour tail.
 *
 * The tricolour pieces (palette, cockade, waving flag) live here and are shared by Labour Day and
 * Republic Day.
 */

/** The flag's colours, kept recognisable, with a light and a deep shade of each for volume. */
export const TRI = {
  green: "#009246",
  greenLight: "oklch(70% 0.15 150)",
  greenDeep: "oklch(41% 0.1 152)",
  white: "#F1F2F1",
  whiteShade: "oklch(87% 0.006 150)",
  red: "#CE2B37",
  redLight: "oklch(70% 0.16 22)",
  redDeep: "oklch(42% 0.14 22)",
}

const L = {
  skyTop: "oklch(83% 0.075 236)",
  sky: "oklch(91% 0.045 225)",
  haze: "oklch(96.5% 0.03 95)",
  cream: "oklch(98% 0.015 95)",
  farHill: "oklch(86% 0.05 175)",
  meadowLight: "oklch(88% 0.12 128)",
  meadow: "oklch(77% 0.15 136)",
  meadowDeep: "oklch(58% 0.14 146)",
  leaf: "oklch(62% 0.14 145)",
  leafDeep: "oklch(43% 0.1 152)",
  bark: "oklch(45% 0.05 50)",
  barkDeep: "oklch(32% 0.04 45)",
  blossom: "oklch(93% 0.045 355)",
  blossomDeep: "oklch(82% 0.09 357)",
  daisy: "oklch(99% 0.004 95)",
  daisyShade: "oklch(88% 0.02 250)",
  yolk: "oklch(84% 0.16 82)",
  yolkDeep: "oklch(66% 0.15 62)",
  poppy: "oklch(61% 0.21 30)",
  poppyDeep: "oklch(44% 0.17 25)",
  cornflower: "oklch(62% 0.15 262)",
  dove: "oklch(99% 0.004 240)",
  doveShade: "oklch(84% 0.025 245)",
  doveDeep: "oklch(64% 0.035 250)",
  gold: "oklch(86% 0.13 86)",
  goldDeep: "oklch(64% 0.12 70)",
  ink: "oklch(33% 0.08 152)",
}

/** A dove of peace in flight, wings raised, in the 0 0 20 20 box. */
const DOVE =
  "M1.2 11.6 C2.6 11 4 10.9 5.3 11.2 C5 8.4 5.6 5.2 7.6 2.2 C8.4 4.6 9.4 6.8 10.6 8.8 C11 6.4 11.8 4.6 13 3.2 C13.2 5.6 13.2 7.8 12.8 9.6 C13.6 9 14.6 8.8 15.6 9 C16.4 8.4 17.4 8.4 18 9 L19.6 9.8 L18 10.4 C17.8 12.8 15.8 14.8 12.8 15.4 C10.6 15.9 8.4 15.7 6.6 15 L3.4 16.8 L4.4 14.2 C3.2 13.6 2 12.6 1.2 11.6 Z"

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
export function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

export const r1 = (value: number) => Math.round(value * 10) / 10
const lighter = (color: string, amount: number) => mix(color, "white", 100 - amount)
const darker = (color: string, amount: number) => mix(color, "black", 100 - amount)

// ---- the tricolour cockade ---------------------------------------------------------------------

/** A ring with a pleated edge: `count` soft bumps of `bump` round radius `r`, centred on (0, 0). */
function pleated(r: number, bump: number, count: number) {
  const step = (Math.PI * 2) / count
  const at = (angle: number, radius: number) =>
    `${r1(radius * Math.cos(angle) * 100) / 100} ${r1(radius * Math.sin(angle) * 100) / 100}`
  let d = `M${at(0, r)}`
  for (let i = 0; i < count; i++) d += ` Q${at((i + 0.5) * step, r + bump)} ${at((i + 1) * step, r)}`
  return `${d} Z`
}

/** The pleats' folds: radial lines from `from` to `to`, one per bump, half a step off. */
function folds(from: number, to: number, count: number, offset = 0.5) {
  const step = (Math.PI * 2) / count
  return Array.from({ length: count }, (_, i) => {
    const a = (i + offset) * step
    return `M${r1(from * Math.cos(a))} ${r1(from * Math.sin(a))} L${r1(to * Math.cos(a))} ${r1(to * Math.sin(a))}`
  }).join(" ")
}

const COCKADE_RED = pleated(19.2, 1.5, 30)
const COCKADE_WHITE = pleated(13.2, 1, 24)
const RED_FOLDS = folds(13.6, 19.4, 30)
const WHITE_FOLDS = folds(8.8, 13.3, 24)
const TAIL = "M-4.6 0 H4.6 V28 L0 23.4 L-4.6 28 Z"

/** One of the cockade's ribbon tails, hanging from (0, 0), green, white and red, cut in a swallowtail. */
function Tail({ id, angle }: { id: string; angle: number }) {
  return (
    <g transform={`rotate(${angle})`}>
      <clipPath id={`${id}-clip-${angle}`}>
        <path d={TAIL} />
      </clipPath>
      <g clipPath={`url(#${id}-clip-${angle})`}>
        <rect x="-4.6" y="0" width="3.1" height="30" fill={TRI.green} />
        <rect x="-1.5" y="0" width="3.1" height="30" fill={TRI.white} />
        <rect x="1.6" y="0" width="3" height="30" fill={TRI.red} />
        <rect x="-4.6" y="0" width="9.2" height="30" fill={`url(#${id}-tail)`} />
      </g>
    </g>
  )
}

/**
 * The coccarda tricolore, centred on (0, 0), about 40 across: a pleated red ring, a white one and
 * a green heart with a domed button, two striped tails hanging from behind (to y ≈ 34). With
 * `logo`, PoliNetwork's logo takes the button's place at the heart.
 */
export function Cockade({ tails = true, logo = false }: { tails?: boolean; logo?: boolean }) {
  const id = useSvgId("cockade")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-red`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={TRI.redLight} />
          <stop offset="0.55" stopColor={TRI.red} />
          <stop offset="1" stopColor={TRI.redDeep} />
        </radialGradient>
        <radialGradient id={`${id}-white`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="white" />
          <stop offset="0.6" stopColor={TRI.white} />
          <stop offset="1" stopColor={TRI.whiteShade} />
        </radialGradient>
        <radialGradient id={`${id}-green`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={TRI.greenLight} />
          <stop offset="0.55" stopColor={TRI.green} />
          <stop offset="1" stopColor={TRI.greenDeep} />
        </radialGradient>
        <radialGradient id={`${id}-button`} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor={lighter(TRI.greenLight, 40)} />
          <stop offset="0.5" stopColor={TRI.green} />
          <stop offset="1" stopColor={darker(TRI.greenDeep, 20)} />
        </radialGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0.6" stopColor="#0f172a" stopOpacity="0.28" />
          <stop offset="1" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-tail`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="black" stopOpacity="0.38" />
          <stop offset="0.35" stopColor="black" stopOpacity="0.05" />
          <stop offset="0.7" stopColor="white" stopOpacity="0.12" />
          <stop offset="1" stopColor="black" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      {tails && (
        <>
          <g transform="translate(-3 6)">
            <Tail id={id} angle={17} />
          </g>
          <g transform="translate(3 6)">
            <Tail id={id} angle={-14} />
          </g>
        </>
      )}
      {/* Its soft shadow, thrown down and right. */}
      <circle cx="1.6" cy="2.4" r="22" fill={`url(#${id}-shadow)`} />
      <path d={COCKADE_RED} fill={`url(#${id}-red)`} />
      <path d={RED_FOLDS} stroke={TRI.redDeep} strokeWidth="0.7" opacity="0.45" />
      <path d={RED_FOLDS} stroke="white" strokeWidth="0.45" opacity="0.22" transform="rotate(2.4)" />
      <circle r="13.6" fill="none" stroke={TRI.redDeep} strokeWidth="1" opacity="0.4" />
      <path d={COCKADE_WHITE} fill={`url(#${id}-white)`} />
      <path d={WHITE_FOLDS} stroke={TRI.whiteShade} strokeWidth="0.6" opacity="0.9" />
      <circle r="8.9" fill="none" stroke={darker(TRI.whiteShade, 20)} strokeWidth="0.8" opacity="0.5" />
      <circle r="8.6" fill={`url(#${id}-green)`} />
      <path d={folds(4.6, 8.4, 16, 0)} stroke={TRI.greenDeep} strokeWidth="0.55" opacity="0.4" />
      {logo ? (
        <>
          <circle cx="0.4" cy="0.6" r="5.9" fill={TRI.greenDeep} opacity="0.5" />
          <PnLogo size={11.4} rim={PN.navy} />
          <path
            d="M-3.9 -2.4 A4.6 4.6 0 0 1 -1.2 -4.4"
            stroke="white"
            strokeWidth="0.6"
            fill="none"
            opacity="0.5"
          />
        </>
      ) : (
        <>
          <circle r="4.6" fill={`url(#${id}-button)`} stroke={TRI.greenDeep} strokeWidth="0.5" />
          <ellipse
            cx="-1.4"
            cy="-1.7"
            rx="1.7"
            ry="1.1"
            fill="white"
            opacity="0.55"
            transform="rotate(-30 -1.4 -1.7)"
          />
        </>
      )}
      {/* Light from the top left across the whole rosette. */}
      <path
        d="M-16.5 -6 C-14 -13 -8 -17.5 -1 -18"
        stroke="white"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
      />
    </g>
  )
}

// ---- the waving tricolour ----------------------------------------------------------------------

/** The cloth, 66 × 44, attached to the pole at x = 0: two soft waves, its free end drooping a little. */
const CLOTH =
  "M0 0 C11 -4.5 22 -4.5 33 0 C44 4.5 55 4.5 66 1.2 L65 45 C54 48.5 43 48.5 33 44 C22 39.5 11 39.5 0 44 Z"

/**
 * The tricolour on a pole, its foot at (0, `pole`), the cloth at the top flying to the right. The
 * light sliding across the folds and a soft flutter make it wave; only transforms move.
 */
export function Flag({ pole = 120, still = false }: { pole?: number; still?: boolean }) {
  const id = useSvgId("flag")
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={CLOTH} />
        </clipPath>
        {/* The folds' light and shade, repeated every wave so it can slide forever. */}
        <linearGradient
          id={`${id}-folds`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="66"
          y2="0"
          spreadMethod="repeat"
        >
          <stop offset="0" stopColor="white" stopOpacity="0.28" />
          <stop offset="0.22" stopColor="white" stopOpacity="0.05" />
          <stop offset="0.42" stopColor="black" stopOpacity="0.22" />
          <stop offset="0.6" stopColor="black" stopOpacity="0.04" />
          <stop offset="0.8" stopColor="white" stopOpacity="0.2" />
          <stop offset="1" stopColor="white" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={`${id}-depth`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.18" />
          <stop offset="0.5" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="black" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id={`${id}-pole`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="oklch(80% 0.02 250)" />
          <stop offset="0.4" stopColor="white" />
          <stop offset="1" stopColor="oklch(58% 0.03 250)" />
        </linearGradient>
        <radialGradient id={`${id}-finial`} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor={lighter(L.gold, 60)} />
          <stop offset="0.55" stopColor={L.gold} />
          <stop offset="1" stopColor={L.goldDeep} />
        </radialGradient>
      </defs>
      <rect x="-1.5" y="-2" width="3" height={pole + 2} rx="1.5" fill={`url(#${id}-pole)`} />
      <circle cx="0" cy="-4.2" r="3.2" fill={`url(#${id}-finial)`} />
      <g transform="translate(1.2 3)">
        <g className={still ? undefined : "lib-flutter"} style={{ transformOrigin: "0px 22px" }}>
          {/* Its shadow on the sky, a touch lower. */}
          <path d={CLOTH} fill="#0f2a3a" opacity="0.08" transform="translate(1.5 3)" />
          <g clipPath={`url(#${id}-clip)`}>
            <rect x="-2" y="-6" width="24" height="56" fill={TRI.green} />
            <rect x="22" y="-6" width="22" height="56" fill={TRI.white} />
            <rect x="44" y="-6" width="24" height="56" fill={TRI.red} />
            <rect
              x="-66"
              y="-6"
              width="198"
              height="56"
              fill={`url(#${id}-folds)`}
              className={still ? undefined : "lib-ripple"}
            />
            <rect x="-2" y="-6" width="70" height="56" fill={`url(#${id}-depth)`} />
          </g>
          <path d={CLOTH} fill="none" stroke="#0f2a3a" strokeOpacity="0.12" strokeWidth="0.6" />
          {/* The hem against the pole. */}
          <path d="M0 0 V44" stroke={TRI.greenDeep} strokeWidth="2" opacity="0.5" />
        </g>
      </g>
    </g>
  )
}

// ---- doves -------------------------------------------------------------------------------------

/**
 * A dove in flight, facing right, in its own box 0 0 64 40: the near wing flaps (unless `still`),
 * an olive sprig in its beak if `olive`.
 */
function Dove({
  still = false,
  olive = false,
  delay = 0,
}: {
  still?: boolean
  olive?: boolean
  delay?: number
}) {
  const id = useSvgId("dove")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-body`} x1="0.2" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={L.dove} />
          <stop offset="0.6" stopColor={mix(L.dove, L.doveShade, 50)} />
          <stop offset="1" stopColor={L.doveShade} />
        </linearGradient>
        <linearGradient id={`${id}-wing`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor={L.doveShade} />
          <stop offset="0.5" stopColor="white" />
          <stop offset="1" stopColor={mix(L.dove, L.doveShade, 40)} />
        </linearGradient>
        <linearGradient id={`${id}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.doveDeep} />
          <stop offset="1" stopColor={L.doveShade} />
        </linearGradient>
      </defs>
      {/* The far wing, raised behind the body. */}
      <path
        d="M41.6 19.4 C41.6 11.4 43.4 5 47.4 0.4 C48.6 5.4 49 12.4 47.4 19.4 Z"
        fill={`url(#${id}-far)`}
        className={still ? undefined : "lib-flap-far"}
        style={{ animationDelay: `${delay}ms` }}
      />
      {/* The fanned tail. */}
      <path
        d="M17.5 25 C12 23 6.5 22 1.5 22.4 C2.8 25.4 3 29 2 32.2 C7.2 32.2 12.6 31 18.5 28.6 Z"
        fill={`url(#${id}-body)`}
      />
      <path
        d="M3.2 25.2 L14.4 26 M3.4 29 L14.4 27.6"
        stroke={L.doveShade}
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      {/* The body and head. */}
      <path
        d="M16 27 C19 20 28 17 38 18 C41 13 46 11.5 50.5 12.8 C54 14 56 16.5 56 19.5 L56 22 C54.5 28.5 47 33 38 33.5 C29 34.5 21 32 16 27 Z"
        fill={`url(#${id}-body)`}
      />
      <path
        d="M22 29.6 C30 33 41 33 49 28.4"
        stroke={L.doveShade}
        strokeWidth="1.4"
        fill="none"
        opacity="0.7"
        strokeLinecap="round"
      />
      <path
        d="M40 17 C43 13.6 47 12.6 50.6 13.6"
        stroke="white"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      {/* Beak and eye. */}
      <path d="M55.6 18.2 L61 20.2 L55.6 21.6 Z" fill="oklch(74% 0.06 55)" />
      <path d="M55.6 20 L61 20.2" stroke="oklch(55% 0.06 50)" strokeWidth="0.5" />
      <circle cx="51" cy="16.8" r="1.25" fill="oklch(25% 0.02 260)" />
      <circle cx="51.4" cy="16.4" r="0.4" fill="white" />
      {olive && (
        <g>
          <path
            d="M59 20.6 C62 22.8 63 25.8 62.4 28.8"
            stroke="oklch(48% 0.07 120)"
            strokeWidth="0.9"
            fill="none"
            strokeLinecap="round"
          />
          {[
            [60.8, 22.4, 30],
            [62.8, 25.2, -40],
            [61.2, 27.2, 50],
            [63.4, 28.8, -20],
          ].map(([x, y, angle]) => (
            <ellipse
              key={`${x}${y}`}
              cx={x}
              cy={y}
              rx="2.4"
              ry="0.9"
              fill="oklch(58% 0.09 125)"
              transform={`rotate(${angle} ${x} ${y})`}
            />
          ))}
        </g>
      )}
      {/* The near wing, raised, its primaries spread. */}
      <g className={still ? undefined : "lib-flap"} style={{ animationDelay: `${delay}ms` }}>
        <path
          d="M44 21 C38 21 32 18.6 28 14 C24.6 10 21.6 4.6 19.6 -1 C24 0.6 27.4 2.6 30 4.6 C29.4 1.8 29.6 -0.6 30.4 -2.6 C33.6 0 35.8 2.6 37.2 5 C37.8 2.8 38.6 1 39.8 -0.6 C41.8 3.4 42.8 7.4 43.2 10.8 C45.8 14 47 18 44 21 Z"
          fill={`url(#${id}-wing)`}
          stroke={L.doveShade}
          strokeWidth="0.5"
        />
        <path
          d="M30.6 7.6 C33.6 12.6 37.6 16.4 42.4 19 M36 7.6 C38 11.6 40.4 15 43.4 17.6 M26 7.4 C29.6 13 34.6 17.6 40.4 20.4"
          stroke={L.doveShade}
          strokeWidth="0.7"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </g>
  )
}

// ---- flowers -----------------------------------------------------------------------------------

/**
 * The flowers' shapes, drawn once in a `<defs>` and placed with `<use>`: a daisy, a poppy, a
 * cornflower and a sprig of blossom, each centred on (0, 0) about 12 across.
 */
function FlowerDefs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-yolk`} cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor={lighter(L.yolk, 50)} />
        <stop offset="0.55" stopColor={L.yolk} />
        <stop offset="1" stopColor={L.yolkDeep} />
      </radialGradient>
      <linearGradient id={`${id}-petal`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="white" />
        <stop offset="1" stopColor={L.daisyShade} />
      </linearGradient>
      <radialGradient id={`${id}-poppy-fill`} cx="0.4" cy="0.25" r="0.85">
        <stop offset="0" stopColor={lighter(L.poppy, 45)} />
        <stop offset="0.5" stopColor={L.poppy} />
        <stop offset="1" stopColor={L.poppyDeep} />
      </radialGradient>
      <radialGradient id={`${id}-corn`} cx="0.4" cy="0.3" r="0.8">
        <stop offset="0" stopColor={lighter(L.cornflower, 45)} />
        <stop offset="1" stopColor={darker(L.cornflower, 25)} />
      </radialGradient>
      <radialGradient id={`${id}-bloom-fill`} cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="white" />
        <stop offset="0.6" stopColor={L.blossom} />
        <stop offset="1" stopColor={L.blossomDeep} />
      </radialGradient>
      <g id={`${id}-daisy`}>
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed petals
            key={i}
            cx="0"
            cy="-3.6"
            rx="1.25"
            ry="3"
            fill={`url(#${id}-petal)`}
            stroke={L.daisyShade}
            strokeWidth="0.3"
            transform={`rotate(${i * 30})`}
          />
        ))}
        <circle r="2.3" fill={`url(#${id}-yolk)`} />
        <circle cx="-0.7" cy="-0.8" r="0.6" fill="white" opacity="0.6" />
      </g>
      <g id={`${id}-poppy`}>
        {/* Seen from above: two petals behind, two in front, crinkled, round a dark heart. */}
        <circle cx="-2" cy="-2.2" r="3.4" fill={L.poppyDeep} />
        <circle cx="2.2" cy="-2" r="3.4" fill={mix(L.poppy, L.poppyDeep, 50)} />
        <circle cx="-2.2" cy="1.8" r="3.5" fill={`url(#${id}-poppy-fill)`} />
        <circle cx="2" cy="2" r="3.5" fill={`url(#${id}-poppy-fill)`} />
        <path
          d="M-4.4 1.2 C-3.4 2.2 -2.6 3.4 -2.4 4.6 M4.4 1.4 C3.4 2.4 2.6 3.4 2.4 4.6"
          stroke={L.poppyDeep}
          strokeWidth="0.35"
          fill="none"
          opacity="0.6"
        />
        <circle r="1.9" fill="oklch(24% 0.03 330)" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <circle
            key={angle}
            cx="0"
            cy="-2.3"
            r="0.32"
            fill="oklch(24% 0.03 330)"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="0.95" fill="oklch(62% 0.05 140)" />
        <circle cx="-3.6" cy="0.6" r="0.9" fill="white" opacity="0.35" />
      </g>
      <g id={`${id}-cornflower`}>
        {Array.from({ length: 8 }, (_, i) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed petals
            key={i}
            d="M-1.3 -1 L-1.8 -4.6 L-0.9 -4 L0 -5 L0.9 -4 L1.8 -4.6 L1.3 -1 Z"
            fill={`url(#${id}-corn)`}
            transform={`rotate(${i * 45})`}
          />
        ))}
        <circle r="1.4" fill={darker(L.cornflower, 45)} />
      </g>
      <g id={`${id}-bloom`}>
        {Array.from({ length: 5 }, (_, i) => (
          <circle
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed petals
            key={i}
            cx="0"
            cy="-2.4"
            r="2.2"
            fill={`url(#${id}-bloom-fill)`}
            transform={`rotate(${i * 72})`}
          />
        ))}
        <circle r="1" fill={L.yolk} />
      </g>
      <path id={`${id}-leaf`} d="M0 0 C2.6 -2.6 7.4 -2.6 10 0 C7.4 2.6 2.6 2.6 0 0 Z" />
    </defs>
  )
}

const KINDS = ["daisy", "poppy", "daisy", "cornflower", "daisy", "poppy", "bloom"] as const

/** Flowers along a 1600-wide strip of meadow, its centre (where phones look) the fullest. */
const MEADOW_FLOWERS = Array.from({ length: 46 }, (_, i) => {
  const t = (i + scatter(i, 3) * 0.8) / 46
  // Pull them towards the middle: a phone only sees the strip's centre.
  const x = 800 + (t - 0.5) * 1600 * (0.55 + 0.45 * Math.abs(t - 0.5) * 2)
  const depth = scatter(i, 5)
  return {
    x: r1(x),
    y: r1(70 + depth * 44),
    stem: r1(10 + scatter(i, 6) * 12),
    scale: r1(0.7 + depth * 0.7),
    kind: KINDS[i % KINDS.length] as (typeof KINDS)[number],
    lean: Math.round((scatter(i, 7) - 0.5) * 20),
    sway: i % 5 === 0,
  }
}).sort((a, b) => a.y - b.y)

function Meadow() {
  const id = useSvgId("meadow")
  return (
    <svg
      aria-hidden
      viewBox="0 0 1600 120"
      className="absolute bottom-0 left-1/2 h-[120px] w-[1600px] -translate-x-1/2"
      overflow="visible"
    >
      <FlowerDefs id={id} />
      {MEADOW_FLOWERS.map((flower) => (
        <g
          key={flower.x}
          transform={`translate(${flower.x} ${flower.y}) scale(${flower.scale}) rotate(${flower.lean})`}
        >
          <g className={flower.sway ? "lib-sway" : undefined}>
            <path
              d={`M0 0 C1.4 ${-flower.stem * 0.4} -1 ${-flower.stem * 0.7} 0 ${-flower.stem}`}
              stroke={L.leafDeep}
              strokeWidth="1.1"
              fill="none"
            />
            <use
              href={`#${id}-leaf`}
              transform={`translate(0 ${-flower.stem * 0.3}) rotate(-35) scale(0.6)`}
              fill={L.leaf}
            />
            <use href={`#${id}-${flower.kind}`} transform={`translate(0 ${-flower.stem})`} />
          </g>
        </g>
      ))}
    </svg>
  )
}

// ---- blossoming trees --------------------------------------------------------------------------

/** Blossom clusters of the crown, in the tree's box 0 0 100 110, from the back to the front. */
const CROWN = Array.from({ length: 26 }, (_, i) => {
  const angle = scatter(i, 61) * Math.PI * 2
  const reach = Math.sqrt(scatter(i, 62))
  const r = r1(7 + scatter(i, 63) * 6)
  return { x: r1(50 + Math.cos(angle) * reach * 33), y: r1(40 + Math.sin(angle) * reach * 24), r }
}).sort((a, b) => a.y - b.y)

/** Petal-coloured dots over the crown, for texture. */
const SPECKS = Array.from({ length: 18 }, (_, i) => ({
  x: r1(22 + scatter(i, 64) * 56),
  y: r1(20 + scatter(i, 65) * 44),
  r: r1(0.8 + scatter(i, 66) * 1.1),
  light: i % 3 === 0,
}))

/** An almond tree in blossom, its foot at (50, 110). */
function BlossomTree({ far = 0 }: { far?: number }) {
  const id = useSvgId("tree")
  const fade = (color: string) => (far ? mix(color, L.sky, 100 - far) : color)
  return (
    <g>
      <defs>
        {/* One light for the whole crown, so the clusters read as one mass, not as bubbles. */}
        <linearGradient id={`${id}-bloom`} gradientUnits="userSpaceOnUse" x1="22" y1="12" x2="78" y2="72">
          <stop offset="0" stopColor={fade("white")} />
          <stop offset="0.45" stopColor={fade(L.blossom)} />
          <stop offset="1" stopColor={fade(L.blossomDeep)} />
        </linearGradient>
        <linearGradient id={`${id}-bark`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={fade(L.bark)} />
          <stop offset="1" stopColor={fade(L.barkDeep)} />
        </linearGradient>
      </defs>
      <ellipse cx="54" cy="109" rx="26" ry="3.5" fill={L.meadowDeep} opacity={far ? 0.12 : 0.3} />
      <path
        d="M46 110 C47 96 46 84 40 72 L44 70 C49 78 51 84 52 88 C54 80 58 72 64 66 L67 69 C60 78 57 92 57 110 Z"
        fill={`url(#${id}-bark)`}
      />
      <path
        d="M50 92 C42 84 34 80 26 72 M56 84 C64 80 72 76 78 66"
        stroke={fade(L.bark)}
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      {/* The crown's shadow side, then its clusters, then a glint on the lit ones. */}
      <g fill={fade(darker(L.blossomDeep, 8))} opacity="0.7">
        {CROWN.map((c) => (
          <circle key={`${c.x}${c.y}`} cx={c.x + 1.8} cy={c.y + 2.6} r={c.r} />
        ))}
      </g>
      {CROWN.map((c) => (
        <circle key={`${c.x}${c.y}`} cx={c.x} cy={c.y} r={c.r} fill={`url(#${id}-bloom)`} />
      ))}
      <g fill="white" opacity={far ? 0.3 : 0.5}>
        {CROWN.filter((c) => c.x + c.y < 90).map((c) => (
          <circle
            key={`${c.x}${c.y}`}
            cx={r1(c.x - c.r * 0.3)}
            cy={r1(c.y - c.r * 0.35)}
            r={r1(c.r * 0.42)}
          />
        ))}
      </g>
      {/* Branches showing through the lower clusters, and specks of petals and fresh leaves. */}
      <path
        d="M44 70 C40 62 34 58 28 56 M60 68 C64 60 70 56 74 50"
        stroke={fade(L.barkDeep)}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        opacity="0.8"
      />
      {SPECKS.map((speck) => (
        <circle
          key={`${speck.x}${speck.y}`}
          cx={speck.x}
          cy={speck.y}
          r={speck.r}
          fill={speck.light ? "white" : fade(L.blossomDeep)}
          opacity="0.85"
        />
      ))}
    </g>
  )
}

// ---- PoliNetwork's kite ------------------------------------------------------------------------

/** The kite's tail: a wavy string from its foot, with bows in the flag's colours. */
const KITE_BOWS = [
  { x: -2, y: 46, fill: TRI.green },
  { x: 4, y: 60, fill: TRI.white },
  { x: -1, y: 74, fill: TRI.red },
  { x: 5, y: 88, fill: TRI.green },
]

/**
 * A diamond kite in PoliNetwork blue and navy, the logo where the spars cross at (0, −6), its tail
 * with tricolour bows; in the box −24 −34 48 130, the line leaving from the cross towards the
 * bottom left.
 */
function Kite() {
  return (
    <g>
      <path
        d="M0 -6 C-30 30 -40 70 -60 140"
        stroke={L.doveDeep}
        strokeWidth="0.6"
        fill="none"
        opacity="0.7"
      />
      <g className="lib-kite-tail">
        <path
          d="M0 34 C-6 42 6 50 0 58 C-6 66 6 74 0 82 C-5 88 4 94 2 100"
          stroke={L.doveDeep}
          strokeWidth="0.8"
          fill="none"
        />
        {KITE_BOWS.map((bow) => (
          <g key={bow.y} transform={`translate(${bow.x} ${bow.y})`}>
            <path
              d="M0 0 L-5 -3 L-5 3 Z M0 0 L5 -3 L5 3 Z"
              fill={bow.fill}
              stroke={L.doveShade}
              strokeWidth="0.4"
            />
          </g>
        ))}
      </g>
      <path d="M0 -32 L22 -6 L0 34 Z" fill={PN.blue} />
      <path d="M0 -32 L-22 -6 L0 34 Z" fill={PN.navy} />
      <path d="M0 -32 L22 -6 L0 -6 Z" fill="white" opacity="0.12" />
      <path d="M0 -32 V34 M-22 -6 H22" stroke={PN.white} strokeWidth="0.9" opacity="0.55" />
      <path
        d="M0 -32 L22 -6 L0 34 L-22 -6 Z"
        fill="none"
        stroke={PN.navy}
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <PnLogo y={-6} size={20} rim={PN.navy} />
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** Doves crossing the sky: lane height (% of the sky), size, speed, start along the way. */
const SCENE_DOVES = [
  { top: 15, width: 54, duration: 34, delay: -6, flap: 0, rest: 0.12 },
  { top: 21, width: 40, duration: 40, delay: -9, flap: 300, rest: 0.7 },
  { top: 52, width: 46, duration: 38, delay: -25, flap: 150, rest: 0.4 },
]

const PETAL =
  "M5 1.6 C5.6 0.6 6.6 0.4 7.2 0.9 C9 3 8.6 6.6 5 9.6 C1.4 6.6 1 3 2.8 0.9 C3.4 0.4 4.4 0.6 5 1.6 Z"

function petals(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => ({
    left: r1(2 + scatter(i, salt) * 94),
    size: Math.round(7 + scatter(i, salt + 1) * 7),
    color: [L.blossom, "white", L.blossomDeep][i % 3] as string,
    opacity: r1(0.6 + scatter(i, salt + 2) * 0.4),
    duration: r1(12 + scatter(i, salt + 3) * 10),
    delay: r1(-scatter(i, salt + 4) * 22),
    drift: Math.round((scatter(i, salt + 5) - 0.3) * 120),
    spin: Math.round((scatter(i, salt + 6) - 0.5) * 540),
    fall,
  }))
}

const SCENE_PETALS = petals(12, 31, "calc(100svh + 2rem)")
const BOX_PETALS = petals(12, 47, "18rem").map((petal) => ({ ...petal, duration: r1(petal.duration * 0.55) }))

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
          className="lib-fall absolute -top-4"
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
          <path d={PETAL} fill={petal.color} stroke={L.blossomDeep} strokeWidth="0.4" />
          <path d="M5 3 V7.6" stroke={L.blossomDeep} strokeWidth="0.5" strokeLinecap="round" opacity="0.6" />
        </svg>
      ))}
    </div>
  )
}

/** A soft cumulus, 200 × 70, lit from above. */
function Cloud() {
  const id = useSvgId("cloud")
  return (
    <svg aria-hidden viewBox="0 0 200 70" className="block w-full" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="0.7" stopColor="white" stopOpacity="0.9" />
          <stop offset="1" stopColor="oklch(90% 0.03 230)" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <path
        d="M18 62 C4 62 2 44 16 42 C14 26 36 20 46 30 C52 12 80 8 92 24 C104 6 138 10 140 32 C152 24 172 30 170 44 C186 44 194 62 178 62 Z"
        fill={`url(#${id})`}
      />
    </svg>
  )
}

const CLOUDS = [
  { left: "-12%", top: "9%", width: 170, delay: 0, duration: 70 },
  { left: "62%", top: "28%", width: 130, delay: -30, duration: 90 },
  { left: "8%", top: "44%", width: 110, delay: -50, duration: 80 },
]

function Hills() {
  const far = useSvgId("lib-far")
  const back = useSvgId("lib-back")
  const front = useSvgId("lib-front")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[40svh] min-h-52">
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={far} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L.farHill} />
            <stop offset="0.5" stopColor={mix(L.farHill, L.haze, 60)} />
          </linearGradient>
          <linearGradient id={back} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L.meadowLight} />
            <stop offset="0.6" stopColor={mix(L.meadowLight, L.meadow, 50)} />
          </linearGradient>
        </defs>
        <path d="M0 70 C200 20 420 30 640 80 S1150 10 1600 60 V400 H0 Z" fill={`url(#${far})`} />
        <path d="M0 175 C260 110 560 130 860 170 S1380 110 1600 150 V400 H0 Z" fill={`url(#${back})`} />
        <path
          d="M0 175 C260 110 560 130 860 170 S1380 110 1600 150"
          stroke="white"
          strokeWidth="3"
          fill="none"
          opacity="0.45"
        />
      </svg>
      {/* Two far trees on the back hill, and the flag flying from its top. */}
      <svg
        aria-hidden
        viewBox="0 0 100 110"
        className="absolute w-[64px]"
        style={{ left: "12%", bottom: "57%" }}
      >
        <BlossomTree far={35} />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 100 110"
        className="absolute w-[46px]"
        style={{ right: "26%", bottom: "60%" }}
      >
        <BlossomTree far={35} />
      </svg>
      <svg
        aria-hidden
        viewBox="-6 -10 80 140"
        className="absolute w-[84px]"
        style={{ right: "6%", bottom: "50%" }}
        overflow="visible"
      >
        <Flag pole={128} />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L.meadow} />
            <stop offset="0.55" stopColor={mix(L.meadow, L.meadowDeep, 55)} />
            <stop offset="1" stopColor={L.meadowDeep} />
          </linearGradient>
        </defs>
        <path
          d="M0 290 C320 230 660 246 960 282 S1440 232 1600 256 V400 H0 Z"
          fill={L.meadowDeep}
          opacity="0.12"
          transform="translate(0 -7)"
        />
        <path d="M0 290 C320 230 660 246 960 282 S1440 232 1600 256 V400 H0 Z" fill={`url(#${front})`} />
        <path
          d="M0 290 C320 230 660 246 960 282 S1440 232 1600 256"
          stroke={L.meadowLight}
          strokeWidth="3"
          fill="none"
          opacity="0.7"
        />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 100 110"
        className="absolute w-[128px]"
        style={{ left: -34, bottom: "14%" }}
      >
        <BlossomTree />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 100 110"
        className="absolute w-[104px]"
        style={{ right: -30, bottom: "10%" }}
      >
        <BlossomTree />
      </svg>
      <Meadow />
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden [container-type:inline-size]"
      style={{ background: L.cream }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(36rem 22rem at 85% 8%, oklch(99% 0.04 95 / 0.85), transparent 70%), linear-gradient(to bottom, ${L.skyTop} 0%, ${L.sky} 38%, ${L.haze} 68%, ${L.cream} 100%)`,
        }}
      >
        {CLOUDS.map((cloud) => (
          <div
            key={cloud.left}
            className="lib-cloud absolute"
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
        {SCENE_DOVES.map((dove) => (
          <div
            key={dove.top}
            className="lib-glide absolute left-0"
            style={
              {
                top: `${dove.top}%`,
                width: dove.width,
                animationDuration: `${dove.duration}s`,
                animationDelay: `${dove.delay}s`,
                "--rest": dove.rest,
              } as CSSProperties
            }
          >
            <svg aria-hidden viewBox="0 0 64 40" className="block w-full" overflow="visible">
              <Dove delay={dove.flap} />
            </svg>
          </div>
        ))}
        {/* PoliNetwork's kite, high on the right below the header. */}
        <div
          className="lib-kite absolute w-[min(13vw,60px)]"
          style={{ right: "9%", top: "max(4.6rem, 9svh)" }}
        >
          <svg aria-hidden viewBox="-24 -34 48 130" className="block w-full" overflow="visible">
            <Kite />
          </svg>
        </div>
        <Hills />
        <Petals items={SCENE_PETALS} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

/** The garland under the cockade: where each flower sits along the arc, which, how big. */
const GARLAND = [
  { t: 0.04, kind: "bloom", s: 1.1 },
  { t: 0.12, kind: "daisy", s: 1.5 },
  { t: 0.2, kind: "cornflower", s: 1.2 },
  { t: 0.28, kind: "poppy", s: 1.8 },
  { t: 0.37, kind: "daisy", s: 1.3 },
  { t: 0.45, kind: "bloom", s: 1.2 },
  { t: 0.55, kind: "daisy", s: 1.6 },
  { t: 0.63, kind: "cornflower", s: 1.15 },
  { t: 0.72, kind: "poppy", s: 1.8 },
  { t: 0.81, kind: "daisy", s: 1.35 },
  { t: 0.89, kind: "bloom", s: 1.15 },
  { t: 0.97, kind: "daisy", s: 1.2 },
] as const

/** The garland's arc: the lower part of a circle round the cockade. */
const ARC = { cx: 130, cy: 96, r: 84, from: 160, to: 20 }
function arcPoint(t: number, radius = ARC.r) {
  const deg = ARC.from + (ARC.to - ARC.from) * t
  const a = (deg * Math.PI) / 180
  return { x: r1(ARC.cx + radius * Math.cos(a)), y: r1(ARC.cy + radius * Math.sin(a) * 0.9), deg }
}

const GARLAND_LEAVES = Array.from({ length: 22 }, (_, i) => {
  const t = i / 21
  const p = arcPoint(t, ARC.r + (i % 2 ? 5 : -5))
  return { ...p, angle: Math.round(p.deg + 90 + (i % 2 ? 30 : -30) + (scatter(i, 9) - 0.5) * 20) }
})

const RAYS = Array.from({ length: 16 }, (_, i) => {
  const a = ((i * 22.5 - 90) * Math.PI) / 180
  const b = a + 0.09
  return `M130 96 L${r1(130 + 120 * Math.cos(a - 0.09))} ${r1(96 + 120 * Math.sin(a - 0.09))} L${r1(130 + 120 * Math.cos(b))} ${r1(96 + 120 * Math.sin(b))} Z`
}).join(" ")

const HERO_PETALS = [
  { x: 58, y: 40, drift: 18, duration: 7, delay: -1 },
  { x: 196, y: 30, drift: -14, duration: 8.5, delay: -4 },
  { x: 222, y: 70, drift: -10, duration: 6.5, delay: -2.5 },
  { x: 34, y: 86, drift: 12, duration: 9, delay: -6 },
]

function Hero() {
  const disk = useSvgId("lib-disk")
  const glow = useSvgId("lib-glow")
  const rays = useSvgId("lib-rays")
  const plinth = useSvgId("lib-plinth")
  const flowers = useSvgId("lib-flowers")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 214" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={disk} cx="0.5" cy="0.42" r="0.6">
            <stop offset="0" stopColor="white" />
            <stop offset="0.55" stopColor="oklch(95% 0.035 220)" />
            <stop offset="1" stopColor="oklch(86% 0.06 232)" />
          </radialGradient>
          <radialGradient id={glow}>
            <stop offset="0" stopColor="oklch(99% 0.05 95)" />
            <stop offset="1" stopColor="oklch(99% 0.05 95)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={rays}>
            <stop offset="0.25" stopColor="white" stopOpacity="0.85" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={L.ink} stopOpacity="0.22" />
            <stop offset="1" stopColor={L.ink} stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${disk}-clip`}>
            <circle cx="130" cy="96" r="86" />
          </clipPath>
        </defs>
        <FlowerDefs id={flowers} />
        <ellipse cx="130" cy="204" rx="104" ry="8" fill={`url(#${plinth})`} />
        {/* A spring sky in a round window, the sun's rays turning slowly behind the cockade. */}
        <circle cx="130" cy="96" r="86" fill={`url(#${disk})`} />
        <g clipPath={`url(#${disk}-clip)`}>
          <path d={RAYS} fill={`url(#${rays})`} className="lib-rays" />
          <circle cx="130" cy="92" r="58" fill={`url(#${glow})`} />
          <path
            d="M44 150 C80 128 112 136 140 132 C170 128 200 128 216 140 V200 H44 Z"
            fill={L.meadowLight}
            opacity="0.85"
          />
          <path
            d="M44 166 C86 150 130 156 166 150 C190 146 206 150 216 156 V200 H44 Z"
            fill={L.meadow}
            opacity="0.9"
          />
        </g>
        <circle cx="130" cy="96" r="86" fill="none" stroke="white" strokeWidth="3" opacity="0.95" />
        {/* The tricolour flying across the window's sky, behind everything else. */}
        <g clipPath={`url(#${disk}-clip)`}>
          <g transform="translate(78 36) scale(1.15)">
            <Flag pole={140} />
          </g>
        </g>
        {/* Two doves flying out of the window, one with an olive sprig. */}
        <g transform="translate(2 98) scale(0.72)">
          <g className="lib-bob" style={{ animationDelay: "-2.4s" }}>
            <g transform="translate(64 0) scale(-1 1)">
              <Dove delay={200} />
            </g>
          </g>
        </g>
        <g transform="translate(176 18) scale(1.05)">
          <g className="lib-bob" style={{ animationDelay: "-1.6s" }}>
            <Dove olive />
          </g>
        </g>
        {/* The cockade, its tails falling behind the garland. */}
        <g transform="translate(150 118) scale(1.8)">
          <g className="lib-breathe">
            <Cockade logo />
          </g>
        </g>
        {/* The garland: leaves along the arc, then the flowers on them. */}
        {GARLAND_LEAVES.map((leaf) => (
          <use
            key={`${leaf.x}${leaf.y}`}
            href={`#${flowers}-leaf`}
            transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(1.2)`}
            fill={leaf.angle % 2 ? L.leaf : L.meadowDeep}
          />
        ))}
        {GARLAND.map((flower) => {
          const p = arcPoint(flower.t)
          return (
            <use
              key={flower.t}
              href={`#${flowers}-${flower.kind}`}
              transform={`translate(${p.x} ${p.y}) scale(${flower.s})`}
            />
          )
        })}
        {HERO_PETALS.map((petal) => (
          // The animation's CSS transform would replace an SVG transform on the same element.
          <g key={petal.x} transform={`translate(${petal.x} ${petal.y}) scale(0.9)`}>
            <path
              d={PETAL}
              fill={L.blossom}
              stroke={L.blossomDeep}
              strokeWidth="0.4"
              className="lib-petal"
              style={
                {
                  animationDuration: `${petal.duration}s`,
                  animationDelay: `${petal.delay}s`,
                  "--drift": `${petal.drift}px`,
                } as CSSProperties
              }
            />
          </g>
        ))}
        {[
          { x: 48, y: 52, size: 9, delay: 0 },
          { x: 214, y: 112, size: 8, delay: 1400 },
        ].map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={L.gold}
              className="lib-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A crown of daisies with a little cockade pinned at the front: for the piggy bank and friends. */
function Topper() {
  const id = useSvgId("lib-crown")
  const ring = [
    { x: -12, y: -1, kind: "daisy", s: 0.62 },
    { x: -7, y: -4.2, kind: "bloom", s: 0.6 },
    { x: 7.5, y: -4.2, kind: "poppy", s: 0.62 },
    { x: 12.5, y: -1, kind: "daisy", s: 0.6 },
  ] as const
  return (
    <g>
      <FlowerDefs id={id} />
      <path
        d="M-14 1.5 C-9 -6 9 -6 14 1.5"
        stroke={L.leafDeep}
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      {[-11, -5, 3, 9].map((x, i) => (
        <use
          key={x}
          href={`#${id}-leaf`}
          transform={`translate(${x} ${-2.6 - (i === 1 || i === 2 ? 1.8 : 0)}) rotate(${i < 2 ? -150 : -30}) scale(0.55)`}
          fill={i % 2 ? L.leaf : L.meadowDeep}
        />
      ))}
      {ring.map((flower) => (
        <use
          key={flower.x}
          href={`#${id}-${flower.kind}`}
          transform={`translate(${flower.x} ${flower.y}) scale(${flower.s})`}
        />
      ))}
      <g transform="translate(0 -7) scale(0.38)">
        <Cockade tails={false} />
      </g>
    </g>
  )
}

function Particles() {
  return <Petals items={BOX_PETALS} />
}

/** Diagonal stripes, 18px apart so a sliding bar loops seamlessly. */
const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`
const sheen = (light: string, deep: string) => `linear-gradient(180deg, ${light}, ${deep})`

export const liberationLook: Look = {
  id: "liberation",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: DOVE,
  colors: {
    light: TRI.greenLight,
    main: "oklch(55% 0.14 152)",
    deep: TRI.greenDeep,
    accent: TRI.red,
    accentDeep: TRI.redDeep,
    accentInk: "white",
    ink: L.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: TRI.greenDeep, text: "white" },
      { fill: TRI.white, text: TRI.greenDeep },
      // A shade deeper than the flag's red, so the small white names read well.
      { fill: "oklch(50% 0.18 24)", text: "white" },
      { fill: "oklch(90% 0.08 135)", text: TRI.greenDeep },
      { fill: "oklch(49% 0.12 152)", text: "white" },
      { fill: L.blossom, text: TRI.redDeep },
    ],
    mine: { fill: L.gold, text: "oklch(30% 0.06 70)" },
    rim: TRI.greenDeep,
    seam: "white",
    bulbs: ["white", L.gold, L.blossom, TRI.redLight],
  },
  confetti: [TRI.green, TRI.white, TRI.red, L.gold, L.blossom, TRI.greenLight, "white"],
  bars: {
    mine: stripes("oklch(55% 0.14 152)", "oklch(60% 0.14 150)"),
    other: stripes("oklch(88% 0.07 135)", "oklch(92% 0.05 135)"),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen("oklch(60% 0.14 150)", TRI.greenDeep), text: "white" },
    weak: { fill: sheen("white", "oklch(91% 0.05 135)"), text: TRI.greenDeep },
    mine: { fill: sheen("oklch(55% 0.19 24)", "oklch(46% 0.17 24)"), text: "white" },
    cap: null,
  },
  podium: [
    { fill: sheen("oklch(60% 0.14 150)", TRI.greenDeep), text: "white" },
    { fill: sheen("white", TRI.whiteShade), text: TRI.greenDeep },
    { fill: sheen("oklch(55% 0.19 24)", "oklch(46% 0.17 24)"), text: "white" },
  ],
  Hero,
  Topper,
  Particles,
}
