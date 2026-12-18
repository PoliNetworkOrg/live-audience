import type { CSSProperties } from "react"
import { darker, lighter, Motif, MotifAt, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import { cx } from "../ui.tsx"
import "./envelope.css"
import { type RevealProps, Sparkles } from "./shared.tsx"

/**
 * A sealed envelope, like at an awards night. It slides in, waits a moment, its wax seal (stamped
 * with the theme's symbol) cracks in two and the pieces fall, the flap opens, and a gilt-edged card
 * slides up out of it and comes forward: the value writes itself on it at 2.7 s. Calm enough for a
 * day of remembrance (no trembling, no gleam, no sparkles then: only a soft light), so it also
 * stands in for the festive reveals on those days.
 */

/** The envelope, in px: every layer is placed in this box, 96 px from the top of the reveal. */
const W = 236
const H = 148
/** The flap's tip, where the seal sits. */
const TIP = 90

export default function Envelope({ look, value }: RevealProps) {
  const { accent, light } = look.colors
  const paper = mix(light, "#fbf7ee", 7)
  const place: CSSProperties = { left: `calc(50% - ${W / 2}px)`, top: 96, width: W, height: H }
  return (
    <div className={cx("absolute inset-0", look.quiet && "envelope-quiet")}>
      {/* The inside of the envelope, seen through its mouth once the flap is up. */}
      <div className="envelope-move absolute z-0" style={place}>
        <Back look={look} paper={paper} />
      </div>
      {/* The light the card comes out into. */}
      <div
        className="envelope-light absolute left-1/2 z-30 -ml-[150px] size-[300px] rounded-full"
        style={{
          top: 118 - 150,
          background: `radial-gradient(closest-side, ${mix(look.quiet ? "white" : accent, "transparent", look.quiet ? 75 : 45)}, ${mix(light, "transparent", 20)} 55%, transparent)`,
        }}
      />
      <div
        className="envelope-card absolute"
        style={{ ...place, height: 116, top: 96 + 8, width: 196, left: "calc(50% - 98px)" }}
      >
        <Card look={look} value={value} />
      </div>
      <div className="envelope-move absolute z-20" style={place}>
        <Pocket look={look} paper={paper} />
      </div>
      <div className="envelope-move envelope-flap-z absolute" style={{ ...place, height: TIP + 4 }}>
        <div className="envelope-flap relative size-full [transform-style:preserve-3d]">
          <Flap look={look} paper={paper} />
        </div>
      </div>
      <div className="envelope-move absolute z-50" style={place}>
        <Seal look={look} />
      </div>
      <Sparkles look={look} top={118} />
    </div>
  )
}

/** The lining: the theme's colour (`<id>-bg`) and the symbol repeated on it (`<id>`). */
function Lining({ look, id }: { look: Look; id: string }) {
  const { main, deep, accent } = look.colors
  return (
    <>
      <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor={lighter(main, 10)} />
        <stop offset="1" stopColor={darker(deep, 15)} />
      </linearGradient>
      <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
        <MotifAt look={look} x={9} y={9} size={8} fill={mix(accent, "transparent", 55)} />
      </pattern>
    </>
  )
}

function Back({ look, paper }: { look: Look; paper: string }) {
  const lining = useSvgId("envelope-lining")
  const shade = useSvgId("envelope-shade")
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="block size-full" overflow="visible">
      <defs>
        <Lining look={look} id={lining} />
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="black" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="black" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} rx="7" fill={paper} />
      <rect x="5" y="3" width={W - 10} height={H - 6} rx="4" fill={`url(#${lining}-bg)`} />
      <rect x="5" y="3" width={W - 10} height={H - 6} rx="4" fill={`url(#${lining})`} />
      <rect x="5" y="3" width={W - 10} height={H - 6} rx="4" fill={`url(#${shade})`} />
    </svg>
  )
}

/** The front of the pocket: the side flaps and the bottom flap folded up, the mouth a V at the top. */
function Pocket({ look, paper }: { look: Look; paper: string }) {
  const side = useSvgId("envelope-side")
  const bottom = useSvgId("envelope-bottom")
  const mid = W / 2
  const v = 82
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="block size-full" overflow="visible">
      <defs>
        <linearGradient id={side} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={paper} />
          <stop offset="1" stopColor={mix(paper, "#c9b998", 82)} />
        </linearGradient>
        <linearGradient id={bottom} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(paper, "#c9b998", 88)} />
          <stop offset="0.35" stopColor={paper} />
          <stop offset="1" stopColor={mix(paper, "#d8cbb0", 85)} />
        </linearGradient>
      </defs>
      {/* Its shadow on the table. */}
      <ellipse cx={mid} cy={H + 6} rx={W / 2 - 6} ry="8" fill="rgb(15 23 42 / 0.16)" />
      <path
        d={`M0 7 Q0 0 7 1 L${mid} ${v} L${W - 7} 1 Q${W} 0 ${W} 7 V${H - 7} Q${W} ${H} ${W - 7} ${H} H7 Q0 ${H} 0 ${H - 7} Z`}
        fill={`url(#${side})`}
      />
      {/* The right flap, a shade darker: the light comes from the top left. */}
      <path d={`M${W - 7} 1 Q${W} 0 ${W} 7 V${H - 7} L${mid + 14} ${v + 4} Z`} fill="black" opacity="0.045" />
      <path
        d={`M6 ${H} L${mid - 10} ${v + 12} Q${mid} ${v + 5} ${mid + 10} ${v + 12} L${W - 6} ${H} Z`}
        fill={`url(#${bottom})`}
      />
      <path
        d={`M6 ${H - 1} L${mid - 10} ${v + 12} Q${mid} ${v + 5} ${mid + 10} ${v + 12} L${W - 6} ${H - 1}`}
        fill="none"
        stroke="#a8946c"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
      <path
        d={`M1 2 L${mid} ${v} L${W - 1} 2`}
        fill="none"
        stroke="white"
        strokeOpacity="0.8"
        strokeWidth="1.2"
      />
      {/* A gilt line round the edge. */}
      <rect
        x="4"
        y="4"
        width={W - 8}
        height={H - 8}
        rx="5"
        fill="none"
        stroke={mix(look.colors.accent, "transparent", 45)}
        strokeWidth="1"
      />
      <rect width={W} height={H} rx="7" fill="none" stroke="#a8946c" strokeOpacity="0.35" />
    </svg>
  )
}

function Flap({ look, paper }: { look: Look; paper: string }) {
  const lining = useSvgId("envelope-flap-lining")
  const outer = useSvgId("envelope-flap")
  const h = TIP + 4
  const mid = W / 2
  const down = `M3 0 H${W - 3} Q${W} 0 ${W - 3} 4 L${mid + 8} ${TIP - 4} Q${mid} ${TIP + 2} ${mid - 8} ${TIP - 4} L3 4 Q0 0 3 0 Z`
  const up = `M3 ${h} H${W - 3} Q${W} ${h} ${W - 3} ${h - 4} L${mid + 8} 8 Q${mid} 2 ${mid - 8} 8 L3 ${h - 4} Q0 ${h} 3 ${h} Z`
  return (
    <>
      <svg
        aria-hidden
        viewBox={`0 0 ${W} ${h}`}
        className="absolute inset-0 size-full [backface-visibility:hidden]"
        overflow="visible"
      >
        <defs>
          <linearGradient id={outer} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor={mix(paper, "white", 50)} />
            <stop offset="1" stopColor={mix(paper, "#d9cbad", 80)} />
          </linearGradient>
        </defs>
        {/* Its shadow on the pocket below. */}
        <path d={down} transform="translate(0 4)" fill="rgb(60 40 10 / 0.16)" />
        <path d={down} fill={`url(#${outer})`} />
        <path
          d={`M6 4 L${mid - 6} ${TIP - 6}`}
          stroke="white"
          strokeOpacity="0.9"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d={down}
          transform={`translate(${W * 0.04} 3) scale(0.92)`}
          fill="none"
          stroke={mix(look.colors.accent, "transparent", 35)}
          strokeWidth="1.1"
        />
        <path d={down} fill="none" stroke="#a8946c" strokeOpacity="0.35" />
      </svg>
      <svg
        aria-hidden
        viewBox={`0 0 ${W} ${h}`}
        className="absolute inset-0 size-full [backface-visibility:hidden] [transform:rotateX(180deg)]"
        overflow="visible"
      >
        <defs>
          <Lining look={look} id={lining} />
        </defs>
        <path d={up} fill={paper} />
        <g transform={`translate(${W * 0.03} ${h * 0.06}) scale(0.94)`}>
          <path d={up} fill={`url(#${lining}-bg)`} />
          <path d={up} fill={`url(#${lining})`} />
        </g>
      </svg>
    </>
  )
}

/** The wax seal's rim: a circle with soft bumps where the wax spread. */
const RIM = Array.from({ length: 36 }, (_, index) => {
  const angle = (index / 36) * Math.PI * 2
  const r = 23 + Math.sin(index * 2.3) * 1.1 + Math.cos(index * 5.1) * 0.8
  return `${index ? "L" : "M"}${(Math.cos(angle) * r).toFixed(2)} ${(Math.sin(angle) * r).toFixed(2)}`
}).join(" ")

/** Where it cracks: top to bottom, zigzagging. */
const CRACK = "M1 -27 L-2 -15 L3 -7 L-3 3 L2 11 L-2 19 L1 27"

function Seal({ look }: { look: Look }) {
  const { main, deep } = look.colors
  const wax = useSvgId("envelope-wax")
  const left = useSvgId("envelope-left")
  const right = useSvgId("envelope-right")
  const halo = useSvgId("envelope-halo")
  const wax0 = mix(main, deep, 45)
  const halves = [
    // The halves overlap a little along the crack, so no seam shows before it cracks.
    { id: left, className: "envelope-half-l", clip: `${CRACK} L-40 27 L-40 -27 Z`, shift: 0.8 },
    { id: right, className: "envelope-half-r", clip: `${CRACK} L40 27 L40 -27 Z`, shift: -0.8 },
  ]
  return (
    <svg
      aria-hidden
      viewBox="-32 -32 64 64"
      className="envelope-seal absolute size-[76px]"
      style={{ left: W / 2 - 38, top: TIP - 7 - 38 }}
      overflow="visible"
    >
      <defs>
        <radialGradient id={wax} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor={lighter(wax0, 30)} />
          <stop offset="0.5" stopColor={wax0} />
          <stop offset="1" stopColor={darker(deep, 30)} />
        </radialGradient>
        <radialGradient id={halo}>
          <stop offset="0.5" stopColor={look.colors.accent} stopOpacity="0.55" />
          <stop offset="1" stopColor={look.colors.accent} stopOpacity="0" />
        </radialGradient>
        {halves.map((half) => (
          <clipPath key={half.id} id={half.id}>
            <path d={half.clip} transform={`translate(${half.shift} 0)`} />
          </clipPath>
        ))}
      </defs>
      <circle className="envelope-seal-glow" r="34" fill={`url(#${halo})`} />
      {halves.map((half) => (
        <g key={half.id} className={half.className}>
          <g clipPath={`url(#${half.id})`}>
            <path d={RIM} transform="translate(0 2)" fill="rgb(40 20 10 / 0.25)" />
            <path d={RIM} fill={`url(#${wax})`} />
            <circle r="16.5" fill="none" stroke={darker(deep, 35)} strokeWidth="1.6" opacity="0.55" />
            <circle r="17.8" fill="none" stroke={lighter(wax0, 35)} strokeWidth="1" opacity="0.6" />
            {/* The stamped symbol: pressed in, its lower edge catching the light. */}
            <g transform="translate(0.5 0.7)">
              <MotifAt look={look} x={0} y={0} size={18} fill={lighter(wax0, 40)} />
            </g>
            <MotifAt look={look} x={0} y={0} size={18} fill={darker(deep, 25)} />
            <path
              d="M-14 -12 A19 19 0 0 1 -4 -18"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity="0.45"
            />
          </g>
        </g>
      ))}
      <path
        className="envelope-crack"
        d={CRACK}
        pathLength={1}
        fill="none"
        stroke={darker(deep, 55)}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function cardSize(value: string) {
  const n = value.length
  return n <= 4 ? "text-5xl" : n <= 8 ? "text-4xl" : n <= 16 ? "text-2xl" : n <= 40 ? "text-base" : "text-xs"
}

/** The card: ivory, a gilt edge, a gilt rule with the symbol, and the value. */
function Card({ look, value }: { look: Look; value: string }) {
  const { accent, accentDeep, ink } = look.colors
  const gilt = `linear-gradient(135deg, ${lighter(accent, 55)}, ${accent} 30%, ${accentDeep} 55%, ${lighter(accent, 40)} 80%, ${accent})`
  return (
    <div
      className="relative size-full overflow-hidden rounded-xl"
      style={{
        border: "3px solid transparent",
        background: `linear-gradient(170deg, #fffefb, #f9f1df) padding-box, ${gilt} border-box`,
        boxShadow: "0 14px 28px -14px rgb(15 23 42 / 0.55)",
      }}
    >
      <div
        className="absolute inset-[5px] rounded-lg"
        style={{ boxShadow: `inset 0 0 0 1px ${mix(accent, "transparent", 20)}` }}
      />
      <div className="absolute inset-x-0 top-2.5 flex items-center justify-center gap-2">
        <span
          className="h-px w-8"
          style={{ background: `linear-gradient(to left, ${accent}, transparent)` }}
        />
        <Motif look={look} color={accent} stroke={accentDeep} className="size-3.5" />
        <span
          className="h-px w-8"
          style={{ background: `linear-gradient(to right, ${accent}, transparent)` }}
        />
      </div>
      <div className="absolute inset-x-3 top-7 bottom-3 flex items-center justify-center text-center">
        <span
          className={cx(
            "envelope-value max-w-full font-display leading-[1.05] font-semibold tracking-tight break-words",
            cardSize(value),
          )}
          style={{ color: ink }}
        >
          {value}
        </span>
      </div>
      <div
        className="envelope-gleam pointer-events-none absolute -inset-y-6 -left-full w-full"
        style={{
          background: `linear-gradient(105deg, transparent 30%, ${mix(lighter(accent, 70), "transparent", 30)} 46%, rgb(255 255 255 / 0.85) 50%, ${mix(lighter(accent, 70), "transparent", 30)} 54%, transparent 70%)`,
        }}
      />
    </div>
  )
}
