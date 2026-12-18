import type { CSSProperties } from "react"
import { darker, lighter, MotifAt, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import { cx } from "../ui.tsx"
import "./scratch.css"
import { type RevealProps, Sparkles } from "./shared.tsx"

/**
 * A scratch card: a gilt-edged ticket in the theme's colours with a silver panel. A coin drops in,
 * scrubs the silver off in streaks from 0.9 s (flakes flying), the value showing through more and
 * more; at 2.45 s the last silver crumbles away and the value glows.
 *
 * The card is 272×176 px, centred; the panel is 212×104 px inside it, and the coin follows the
 * same path the mask scratches out of the silver, in the panel's px.
 */

const CARD_TOP = 44
const CARD: CSSProperties = { width: 272, height: 176, left: "50%", top: CARD_TOP, marginLeft: -136 }
const PANEL = { x: 30, y: 48, width: 212, height: 104 }
/** Where the coin scrubs, back and forth from the top to the bottom of the panel. */
const STROKES: [number, number][] = [
  [10, 14],
  [202, 22],
  [14, 42],
  [198, 50],
  [12, 70],
  [202, 78],
  [16, 94],
  [196, 96],
]
const SCRATCH = `M${STROKES.map(([x, y]) => `${x} ${y}`).join(" L")}`
/** The coin's edge leaves grooves, offset from its path, with threads of silver left between. */
const GROOVES = [
  [-12, 8],
  [-4, 5],
  [3, 6],
  [10.5, 7],
] as const
const SCRATCH_FROM = 900
const SCRATCH_MS = 1520

const SEGMENTS = STROKES.slice(1).map((end, index) => {
  const start = STROKES[index] ?? end
  return { start, end, length: Math.hypot(end[0] - start[0], end[1] - start[1]) }
})

/** The point at `fraction` of the scratch's length, for the flakes. */
function along(fraction: number) {
  let left = fraction * SEGMENTS.reduce((sum, segment) => sum + segment.length, 0)
  let point = { x: 0, y: 0 }
  for (const { start, end, length } of SEGMENTS) {
    const t = Math.min(1, left / length)
    point = { x: start[0] + (end[0] - start[0]) * t, y: start[1] + (end[1] - start[1]) * t }
    if (left <= length) break
    left -= length
  }
  return point
}

const FLAKES = Array.from({ length: 22 }, (_, index) => {
  const fraction = (index + 0.5) / 22
  const { x, y } = along(fraction)
  return {
    x,
    y,
    at: SCRATCH_FROM + fraction * SCRATCH_MS,
    dx: (index % 2 ? 1 : -1) * (8 + ((index * 7) % 16)),
    dy: 22 + ((index * 11) % 26),
    turn: (index % 3) * 120 - 120,
    size: 3 + (index % 3),
  }
})
/** The last silver crumbling at 2.45 s, from all over the panel. */
const CRUMBS = Array.from({ length: 12 }, (_, index) => ({
  x: 14 + ((index * 53) % 186),
  y: 10 + ((index * 37) % 86),
  at: 2420 + (index % 4) * 30,
  dx: ((index * 13) % 30) - 15,
  dy: 26 + ((index * 17) % 30),
  turn: index * 47,
  size: 3 + (index % 2),
}))

export default function Scratch({ look, value }: RevealProps) {
  const { accent, ink } = look.colors
  return (
    <>
      <div className="scratch-card absolute" style={CARD}>
        <Ticket look={look} />
        <div
          className="absolute overflow-visible"
          style={{ left: PANEL.x, top: PANEL.y, width: PANEL.width, height: PANEL.height }}
        >
          <div className="absolute inset-0 overflow-hidden rounded-[10px] bg-[linear-gradient(160deg,#fffdf7,#fff4dc)] shadow-[inset_0_2px_6px_rgb(15_23_42/0.25)]">
            <div
              className="scratch-glow absolute inset-0"
              style={{
                background: `radial-gradient(closest-side, ${mix(accent, "white", 45)}, transparent)`,
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center px-3">
              <span
                className={cx(
                  "scratch-value max-w-full text-center font-display font-semibold tracking-tight break-words",
                  valueSize(value),
                )}
                style={{ color: ink }}
              >
                {value}
              </span>
            </div>
          </div>
          <Silver look={look} />
          {[...FLAKES, ...CRUMBS].map((flake) => (
            <div
              key={`${flake.x}-${flake.y}-${flake.at}`}
              className="scratch-flake absolute rounded-[1px]"
              style={
                {
                  left: flake.x,
                  top: flake.y,
                  width: flake.size + 1,
                  height: flake.size,
                  background: "linear-gradient(135deg, #f8fafc, #94a3b8)",
                  "--dx": `${flake.dx}px`,
                  "--dy": `${flake.dy}px`,
                  "--turn": `${flake.turn}deg`,
                  animationDelay: `${flake.at}ms`,
                } as CSSProperties
              }
            />
          ))}
          <div
            className="scratch-coin-path absolute top-0 left-0 size-11"
            style={{ offsetPath: `path("${SCRATCH}")`, offsetRotate: "0deg" }}
          >
            <div className="scratch-coin-in absolute inset-0">
              <div className="scratch-coin-rub absolute inset-0">
                <Coin look={look} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <Sparkles look={look} top={CARD_TOP + PANEL.y + PANEL.height / 2} />
    </>
  )
}

function valueSize(value: string) {
  return value.length <= 4
    ? "text-5xl leading-none"
    : value.length <= 7
      ? "text-4xl leading-none"
      : value.length <= 12
        ? "text-2xl leading-tight"
        : value.length <= 28
          ? "text-lg leading-tight"
          : value.length <= 60
            ? "text-sm leading-tight"
            : "text-xs leading-tight"
}

/** The card itself: notched like a ticket, the theme's colour, a gilt edge, the symbol all over. */
function Ticket({ look }: { look: Look }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const paper = useSvgId("ticket")
  const gilt = useSvgId("gilt")
  const tile = useSvgId("tile")
  const ribbon = useSvgId("ribbon")
  const shape =
    "M14 0 H258 A14 14 0 0 1 272 14 V76 A12 12 0 0 0 272 100 V162 A14 14 0 0 1 258 176 H14 A14 14 0 0 1 0 162 V100 A12 12 0 0 0 0 76 V14 A14 14 0 0 1 14 0 Z"
  return (
    <svg aria-hidden viewBox="0 0 272 176" className="absolute inset-0 overflow-visible">
      <defs>
        <radialGradient id={paper} cx="25%" cy="15%" r="100%">
          <stop offset="0" stopColor={lighter(light, 15)} />
          <stop offset="0.5" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 25)} />
        </radialGradient>
        <linearGradient id={gilt} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lighter(accent, 55)} />
          <stop offset="0.35" stopColor={accent} />
          <stop offset="0.6" stopColor={lighter(accent, 40)} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <linearGradient id={ribbon} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(accent, 45)} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <pattern
          id={tile}
          width="26"
          height="26"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-12)"
        >
          <MotifAt look={look} x={7} y={7} size={9} fill="white" />
          <MotifAt look={look} x={20} y={20} size={6} fill="white" />
        </pattern>
      </defs>
      <path d={shape} fill="black" opacity="0.2" transform="translate(0 5)" />
      <path d={shape} fill={`url(#${paper})`} />
      <path d={shape} fill={`url(#${tile})`} opacity="0.13" />
      <path d={shape} fill="none" stroke={`url(#${gilt})`} strokeWidth="5" />
      <rect
        x="12"
        y="10"
        width="248"
        height="156"
        rx="9"
        fill="none"
        stroke={`url(#${gilt})`}
        strokeWidth="1.4"
      />
      <path d="M20 6 H200" stroke="white" strokeWidth="1.6" opacity="0.5" strokeLinecap="round" />
      {/* A gold ribbon across the top with the theme's symbol, two more in the corners. */}
      <path
        d="M86 18 H186 L180 27 L186 36 H86 L92 27 Z"
        fill={`url(#${ribbon})`}
        stroke={accentDeep}
        strokeWidth="0.8"
      />
      <path d="M92 21 H180" stroke="white" strokeWidth="1" opacity="0.5" />
      <MotifAt look={look} x={136} y={27} size={13} fill="white" stroke={accentDeep} />
      <MotifAt look={look} x={112} y={27} size={7} fill={lighter(accent, 60)} />
      <MotifAt look={look} x={160} y={27} size={7} fill={lighter(accent, 60)} />
      <MotifAt look={look} x={34} y={30} size={18} fill={`url(#${gilt})`} stroke={accentDeep} />
      <MotifAt look={look} x={238} y={30} size={18} fill={`url(#${gilt})`} stroke={accentDeep} />
      {/* The panel's gold frame, and a row of dots under it. */}
      <rect
        x={PANEL.x - 3}
        y={PANEL.y - 3}
        width={PANEL.width + 6}
        height={PANEL.height + 6}
        rx="12"
        fill="none"
        stroke={`url(#${gilt})`}
        strokeWidth="2.5"
      />
      {Array.from({ length: 13 }, (_, index) => (
        <circle
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of dots
          key={index}
          cx={64 + index * 12}
          cy="164"
          r={index % 2 ? 1.4 : 2}
          fill={lighter(accent, 30)}
          opacity="0.85"
        />
      ))}
      {look.snowy && (
        <path
          d="M6 8 C6 2 14 -3 24 -1 C34 -6 50 -5 58 -1 C70 -6 90 -6 100 -1 C114 -6 136 -6 148 -1 C162 -6 184 -6 196 -1 C210 -6 230 -6 240 -1 C252 -4 266 0 266 8 C258 5 250 9 240 6 C228 10 216 5 204 8 C190 4 176 9 162 6 C148 10 132 5 118 8 C104 4 88 9 74 6 C60 10 44 5 32 8 C22 5 14 10 6 8 Z"
          fill="white"
          stroke={lighter(light, 60)}
          strokeWidth="0.8"
        />
      )}
    </svg>
  )
}

/** The silver over the panel: scratched away along the coin's path, then crumbling at 2.45 s. */
function Silver({ look }: { look: Look }) {
  const silver = useSvgId("silver")
  const mask = useSvgId("scratch")
  const sheen = useSvgId("sheen")
  const tile = useSvgId("silvertile")
  const { width, height } = PANEL
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      className="scratch-silver absolute inset-0 overflow-visible"
      style={{ width, height }}
    >
      <defs>
        <linearGradient id={silver} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1f5f9" />
          <stop offset="0.3" stopColor="#a8b3c2" />
          <stop offset="0.55" stopColor="#e2e8f0" />
          <stop offset="0.8" stopColor="#94a3b8" />
          <stop offset="1" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.5" stopColor="white" stopOpacity="0.85" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <pattern id={tile} width="22" height="22" patternUnits="userSpaceOnUse">
          <MotifAt look={look} x={11} y={11} size={10} fill="#64748b" />
        </pattern>
        <mask id={mask} maskUnits="userSpaceOnUse" x="-20" y="-20" width={width + 40} height={height + 40}>
          <rect width={width} height={height} rx="10" fill="white" />
          {GROOVES.map(([offset, groove]) => (
            <path
              key={offset}
              d={SCRATCH}
              transform={`translate(0 ${offset})`}
              pathLength="100"
              stroke="black"
              strokeWidth={groove}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              className="scratch-stroke"
            />
          ))}
        </mask>
      </defs>
      <g mask={`url(#${mask})`}>
        <rect width={width} height={height} rx="10" fill={`url(#${silver})`} />
        <rect width={width} height={height} rx="10" fill={`url(#${tile})`} opacity="0.18" />
        <rect
          x="-60"
          y="-10"
          width="46"
          height={height + 20}
          fill={`url(#${sheen})`}
          className="scratch-sheen"
        />
        <rect
          x="1"
          y="1"
          width={width - 2}
          height={height - 2}
          rx="9"
          fill="none"
          stroke="white"
          strokeOpacity="0.6"
        />
      </g>
    </svg>
  )
}

/** The coin, seen a little from the side as it scrubs: gold, the theme's symbol struck on it. */
function Coin({ look }: { look: Look }) {
  const { accent, accentDeep } = look.colors
  const face = useSvgId("coin")
  return (
    <svg
      aria-hidden
      viewBox="-22 -22 44 44"
      className="absolute inset-0 overflow-visible drop-shadow-[0_6px_6px_rgb(15_23_42/0.35)]"
    >
      <defs>
        <radialGradient id={face} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={lighter(accent, 60)} />
          <stop offset="0.5" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </radialGradient>
      </defs>
      <g transform="rotate(-24)">
        <ellipse cx="0" cy="4" rx="19" ry="15" fill={darker(accentDeep, 25)} />
        <ellipse cx="0" cy="0" rx="19" ry="15" fill={`url(#${face})`} stroke={accentDeep} strokeWidth="1" />
        <ellipse cx="0" cy="0" rx="14.5" ry="11" fill="none" stroke={lighter(accent, 45)} strokeWidth="1.2" />
        <g transform="scale(1 0.79)">
          <MotifAt look={look} x={0} y={0} size={15} fill={lighter(accent, 35)} stroke={accentDeep} />
        </g>
        <path
          d="M-13 -6 A15 11 0 0 1 -2 -11"
          stroke="white"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>
    </svg>
  )
}
