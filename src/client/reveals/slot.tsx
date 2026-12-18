import type { CSSProperties, ReactNode } from "react"
import { darker, FloorShadow, lighter, Motif, MotifAt, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import { cx } from "../ui.tsx"
import "./slot.css"
import { type RevealProps, Sparkles } from "./shared.tsx"

/**
 * A slot machine: its lights chase round the marquee and the window, the lever is pulled, the
 * reels blur with the theme's symbol and stop one after another, the last at 2.4 s, on the value;
 * then every light flashes. A number up to six characters takes a reel per character (dots and
 * commas sit still between them); a longer answer lands on one wide reel.
 *
 * The cabinet is drawn in px (viewBox = its size), its body centred 10 px left of the middle so
 * the lever fits on the right; the reels are real text laid over its window.
 */

const CABINET: CSSProperties = { width: 262, height: 250, left: "50%", top: 2, marginLeft: -128 }
const WINDOW = { x: 30, y: 90, width: 176, height: 78 }
/** The reels start when the lever is down, and the last one stops here; the lights flash from 2.45 s. */
const SPIN_FROM = 620
const LAST_STOP = 2400
/** Cells a reel runs through before landing: the value's cell is the top one. */
const CELLS = 14

export default function Slot({ look, value }: RevealProps) {
  // Characters as people see them: an emoji or an accented letter is one, whatever its code points.
  const chars =
    typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter().segment(value)].map(({ segment }) => segment)
      : Array.from(value)
  // A reel per character only for digits and letters (punctuation sits still between them): any
  // other symbol lands on one wide reel with the rest.
  const narrow =
    chars.length <= 6 && chars.every((char) => isStill(char) || /^[\p{L}\p{N}]\p{M}*$/u.test(char))
  const reels = narrow ? chars.filter((char) => !isStill(char)).length : 1
  const step = reels > 1 ? Math.min(220, 820 / (reels - 1)) : 0
  let reel = 0
  const stopAt = () => LAST_STOP - (reels - 1 - reel++) * step
  return (
    <>
      <div className="absolute" style={CABINET}>
        <Cabinet look={look} />
        <div
          className="slot-win-pulse absolute flex gap-[3px] overflow-hidden rounded-md"
          style={{ left: WINDOW.x, top: WINDOW.y, width: WINDOW.width, height: WINDOW.height }}
        >
          {narrow ? (
            chars.map((char, index) =>
              isStill(char) ? (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: the characters of one value
                  key={index}
                  className={cx(
                    "relative flex w-3.5 shrink-0 items-center justify-center overflow-hidden rounded-[4px] bg-white font-display leading-none font-semibold",
                    digitSize(reels),
                  )}
                  style={{ color: look.colors.ink }}
                >
                  {char}
                  <Drum />
                </div>
              ) : (
                <Reel
                  // biome-ignore lint/suspicious/noArrayIndexKey: the characters of one value
                  key={index}
                  look={look}
                  stop={stopAt()}
                  fillers={digitsOrLetters(char, index)}
                  className="min-w-0 flex-1"
                >
                  <span className={cx("font-display leading-none font-semibold", digitSize(reels))}>
                    {char}
                  </span>
                </Reel>
              ),
            )
          ) : (
            <Reel look={look} stop={LAST_STOP} fillers={null} className="flex-1">
              <span
                className={cx(
                  "max-w-full px-2 text-center font-display font-semibold tracking-tight break-words",
                  wideSize(value),
                )}
              >
                {value}
              </span>
            </Reel>
          )}
          {/* The glass over the reels. */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[38%] bg-gradient-to-b from-white/50 to-transparent" />
          <div
            className="slot-flash pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(closest-side, white, ${mix(look.colors.accent, "transparent", 50)})`,
            }}
          />
        </div>
      </div>
      <Sparkles look={look} top={WINDOW.y + WINDOW.height / 2 + 2} />
    </>
  )
}

/** Characters that don't get a reel of their own: separators of a formatted number. */
function isStill(char: string) {
  return /[.,'’\s:/-]/.test(char)
}

function digitSize(reels: number) {
  return reels <= 3
    ? "text-5xl"
    : reels === 4
      ? "text-[2.6rem]"
      : reels === 5
        ? "text-[2.2rem]"
        : "text-[1.9rem]"
}

function wideSize(value: string) {
  return value.length <= 10
    ? "text-3xl leading-none"
    : value.length <= 22
      ? "text-xl leading-tight"
      : value.length <= 48
        ? "text-base leading-tight"
        : "text-xs leading-tight"
}

/** What blurs past on a reel before it lands: digits for a digit, letters for a letter, null for symbols only. */
function digitsOrLetters(char: string, index: number): string[] | null {
  if (/\d/.test(char))
    return Array.from({ length: CELLS }, (_, cell) => String((cell * 7 + index * 3 + 1) % 10))
  if (/\p{L}/u.test(char))
    return Array.from({ length: CELLS }, (_, cell) => "AEMOPRSTLN".charAt((cell * 3 + index) % 10))
  return null
}

/**
 * One reel: a strip of cells running down, the value's cell on top, so the strip lands at 0.
 * Every third cell is the theme's symbol; `fillers` give the others (null: symbols only).
 */
function Reel({
  look,
  stop,
  fillers,
  className,
  children,
}: {
  look: Look
  stop: number
  fillers: string[] | null
  className?: string
  children: ReactNode
}) {
  const { main, accent, accentDeep, ink, deep } = look.colors
  const cells: ReactNode[] = [children]
  for (let cell = 1; cell < CELLS; cell++) {
    const color = cell % 2 ? main : accent
    cells.push(
      fillers && (CELLS - 1 - cell) % 3 ? (
        <span
          className="font-display text-4xl leading-none font-semibold"
          style={{ color: mix(ink, "white", 80) }}
        >
          {fillers[cell]}
        </span>
      ) : fillers ? (
        <Motif look={look} color={color} stroke={darker(color, 25)} className="size-7" />
      ) : (
        <span className="flex gap-3">
          {[main, accent, deep].map((paint, index) => (
            <Motif
              // biome-ignore lint/suspicious/noArrayIndexKey: three fixed symbols
              key={index}
              look={look}
              color={index === cell % 3 ? accent : paint}
              stroke={accentDeep}
              className="size-8"
            />
          ))}
        </span>
      ),
    )
  }
  const spin = stop - SPIN_FROM
  return (
    <div className={cx("relative h-full overflow-hidden rounded-[5px] bg-white", className)}>
      <div
        className="slot-strip absolute inset-x-0 top-0"
        style={
          {
            "--from": `-${(CELLS - 1) * WINDOW.height}px`,
            animationDuration: `${spin}ms, ${spin}ms`,
            animationDelay: `${SPIN_FROM}ms, ${SPIN_FROM}ms`,
            color: ink,
          } as CSSProperties
        }
      >
        {cells.map((cell, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: the cells of a reel never move
            key={index}
            className="flex items-center justify-center overflow-hidden"
            style={{ height: WINDOW.height }}
          >
            {cell}
          </div>
        ))}
      </div>
      <Drum />
    </div>
  )
}

/** A reel is a drum: darker where it turns away, top and bottom. */
function Drum() {
  return (
    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(15_23_42/0.38),transparent_30%,transparent_70%,rgb(15_23_42/0.38))]" />
  )
}

/** Bulbs round the marquee's arch and above and below the window: x, y. */
const BULBS = [
  ...Array.from({ length: 11 }, (_, index) => {
    const angle = Math.PI + (index / 10) * Math.PI
    return [118 + Math.cos(angle) * 92, 50 + Math.sin(angle) * 38] as const
  }),
  ...Array.from({ length: 9 }, (_, index) => [30 + index * 22, 81] as const),
  ...Array.from({ length: 9 }, (_, index) => [30 + index * 22, 177] as const),
]

/** The cabinet, in px: marquee, body, window frame, buttons, tray and the lever on the right. */
function Cabinet({ look }: { look: Look }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const body = useSvgId("body")
  const marquee = useSvgId("marquee")
  const chrome = useSvgId("chrome")
  const ball = useSvgId("ball")
  const bulb = useSvgId("bulb")
  const arch = "M16 64 V46 C16 18 62 4 118 4 C174 4 220 18 220 46 V64 Z"
  return (
    <svg aria-hidden viewBox="0 0 262 250" className="absolute inset-0 overflow-visible">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor={lighter(main, 25)} />
          <stop offset="0.45" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 25)} />
        </linearGradient>
        <radialGradient id={marquee} cx="40%" cy="20%" r="90%">
          <stop offset="0" stopColor={lighter(deep, 20)} />
          <stop offset="1" stopColor={darker(deep, 45)} />
        </radialGradient>
        <linearGradient id={chrome} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(accent, 55)} />
          <stop offset="0.5" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <radialGradient id={ball} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor={lighter(main, 60)} />
          <stop offset="0.45" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 30)} />
        </radialGradient>
        <radialGradient id={bulb}>
          <stop offset="0" stopColor="white" />
          <stop offset="0.45" stopColor={lighter(accent, 50)} />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <FloorShadow x={118} y={244} width={230} />
      {/* The lever, behind the body: an arm and a ball, pulled down at 0.3 s. */}
      <rect
        x="226"
        y="118"
        width="20"
        height="30"
        rx="5"
        fill={`url(#${chrome})`}
        stroke={accentDeep}
        strokeWidth="0.8"
      />
      <g className="slot-arm" style={{ transformOrigin: "246px 132px" }}>
        <rect
          x="242"
          y="62"
          width="8"
          height="72"
          rx="4"
          fill={`url(#${chrome})`}
          stroke={accentDeep}
          strokeWidth="0.8"
        />
        <path d="M244.5 68 V128" stroke="white" strokeWidth="1.4" opacity="0.6" strokeLinecap="round" />
      </g>
      <g className="slot-ball">
        <circle cx="246" cy="56" r="11" fill={`url(#${ball})`} />
        <ellipse cx="242" cy="51" rx="4" ry="2.5" fill="white" opacity="0.7" transform="rotate(-30 242 51)" />
      </g>
      {/* Body with chrome edges. */}
      <rect x="4" y="56" width="228" height="186" rx="16" fill={`url(#${body})`} />
      <rect
        x="4"
        y="56"
        width="228"
        height="186"
        rx="16"
        fill="none"
        stroke={`url(#${chrome})`}
        strokeWidth="3"
      />
      <path d="M14 76 V226" stroke="white" strokeWidth="3" opacity="0.25" strokeLinecap="round" />
      {/* The marquee: an arch, the theme's symbol big in the middle. */}
      <path d={arch} fill={`url(#${marquee})`} stroke={`url(#${chrome})`} strokeWidth="3" />
      <path
        d="M40 30 C64 16 92 12 118 12"
        stroke="white"
        strokeWidth="2.5"
        opacity="0.25"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="118" cy="38" r="17" fill={mix(accent, "transparent", 70)} className="slot-halo" />
      <MotifAt look={look} x={118} y={38} size={26} fill={`url(#${chrome})`} stroke={accentDeep} />
      <MotifAt look={look} x={78} y={42} size={13} fill={light} />
      <MotifAt look={look} x={158} y={42} size={13} fill={light} />
      {look.snowy && (
        <path
          d="M16 50 V46 C16 18 62 4 118 4 C174 4 220 18 220 46 V50 C214 46 210 38 204 36 C196 26 184 22 174 25 C164 16 150 14 140 17 C128 12 110 12 98 16 C86 14 72 17 62 23 C50 22 38 28 32 36 C26 38 22 46 16 50 Z"
          fill="white"
          stroke={lighter(light, 60)}
          strokeWidth="1"
        />
      )}
      {/* The window: a chrome frame and a dark bezel the reels sit in. */}
      <rect
        x="18"
        y="78"
        width="200"
        height="102"
        rx="12"
        fill={`url(#${chrome})`}
        stroke={accentDeep}
        strokeWidth="1"
      />
      <rect x="25" y="85" width="186" height="88" rx="8" fill={darker(deep, 55)} />
      {/* Arrows marking the line that wins. */}
      <path d="M20 122 L28 129 L20 136 Z" fill={darker(accentDeep, 25)} className="slot-arrow" />
      <path d="M216 122 L208 129 L216 136 Z" fill={darker(accentDeep, 25)} className="slot-arrow" />
      {/* Buttons and the tray where coins fall. */}
      {[light, accent, main].map((paint, index) => (
        <g key={paint}>
          <ellipse cx={86 + index * 32} cy="196" rx="11" ry="7" fill={darker(paint, 35)} />
          <ellipse
            cx={86 + index * 32}
            cy="194"
            rx="10"
            ry="6"
            fill={paint}
            stroke="white"
            strokeOpacity="0.6"
          />
          <ellipse cx={83 + index * 32} cy="192" rx="4" ry="1.6" fill="white" opacity="0.7" />
        </g>
      ))}
      <rect
        x="44"
        y="210"
        width="148"
        height="22"
        rx="8"
        fill={`url(#${chrome})`}
        stroke={accentDeep}
        strokeWidth="0.8"
      />
      <rect x="50" y="214" width="136" height="12" rx="5" fill={darker(deep, 55)} />
      {/* The bulbs: a dim glass each, and its light chasing round. */}
      {BULBS.map(([x, y], index) => (
        <g key={`${x}-${y}`}>
          <circle
            cx={x}
            cy={y}
            r="3.6"
            fill={mix(accent, "white", 50)}
            stroke={accentDeep}
            strokeWidth="0.6"
          />
          <circle
            cx={x}
            cy={y}
            r="7"
            fill={`url(#${bulb})`}
            className="slot-bulb"
            style={{ animationDelay: `${-(index % 3) * 150}ms, 2450ms` }}
          />
        </g>
      ))}
    </svg>
  )
}
