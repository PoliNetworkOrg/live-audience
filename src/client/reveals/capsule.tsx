import type { CSSProperties } from "react"
import { darker, FloorShadow, lighter, MotifAt, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import { cx } from "../ui.tsx"
import "./capsule.css"
import { type RevealProps, Sparkles, valueSize } from "./shared.tsx"

/**
 * A capsule-toy machine: the knob turns three clicks, the capsules tumble in the glass dome, one
 * drops down the chute, rolls out and bounces to a stop, twists open and the value pops out of it.
 *
 * Laid out from the middle of the box: the machine (140×232) on the left, the capsule coming to
 * rest on the right, 82 px from the middle.
 */

const MACHINE: CSSProperties = { width: 140, height: 232, left: "50%", top: 22, marginLeft: -106 }
/** Where the dropped capsule comes to rest: its box, 44 px wide, centred 82 px right of the middle. */
const REST: CSSProperties = { width: 44, height: 44, left: "50%", top: 206, marginLeft: 60 }
const GLOBE = { x: 70, y: 66, r: 55 }

/** The capsules heaped in the dome: x, y, rotation, colour, which tumble group. */
const HEAP = [
  [34, 98, -20, 0, 0],
  [56, 104, 15, 1, 1],
  [80, 104, -10, 2, 0],
  [104, 98, 30, 3, 1],
  [24, 80, 40, 4, 1],
  [46, 84, -35, 2, 0],
  [70, 86, 10, 0, 1],
  [94, 82, -25, 1, 0],
  [116, 78, 20, 4, 0],
  [36, 62, 25, 1, 1],
  [60, 66, -15, 3, 0],
  [84, 64, 40, 4, 1],
  [106, 58, -30, 2, 1],
  [70, 46, 5, 0, 0],
  [48, 42, -40, 4, 1],
] as const

export default function Capsule({ look, value }: RevealProps) {
  return (
    <>
      <div className="capsule-dim absolute" style={MACHINE}>
        <Machine look={look} />
      </div>
      <div
        className="capsule-burst pointer-events-none absolute rounded-full"
        style={{
          width: 150,
          height: 150,
          left: "50%",
          top: 232 - 75,
          marginLeft: 82 - 75,
          background: `radial-gradient(closest-side, white, ${mix(look.colors.accent, "white", 55)} 35%, ${mix(look.colors.light, "transparent", 40)} 60%, transparent)`,
        }}
      />
      <div className="absolute" style={REST}>
        <div className="capsule-shadow absolute -inset-x-1 -bottom-1.5 h-3 rounded-[50%] bg-[radial-gradient(closest-side,rgb(15_23_42/0.3),transparent)]" />
        <div className="capsule-roll absolute inset-0">
          <div className="capsule-spin absolute inset-0">
            <div className="capsule-twist absolute inset-0">
              <Shell look={look} half="bottom" />
              <div className="capsule-pop absolute inset-0">
                <Shell look={look} half="top" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-[96px] z-20 flex -translate-y-1/2 justify-center px-4">
        <span
          className={cx(
            "capsule-value max-w-full text-center font-display leading-none font-semibold tracking-tight break-words",
            value.length > 24 ? "text-lg leading-tight" : valueSize(value),
          )}
          style={{
            color: look.colors.ink,
            textShadow: `0 0 2px white, 0 0 16px white, 0 0 30px ${mix(look.colors.accent, "transparent", 60)}`,
          }}
        >
          {value}
        </span>
      </div>
      <Sparkles look={look} top={96} />
    </>
  )
}

function capsuleColors(look: Look) {
  const { main, light, deep, accent } = look.colors
  return [main, accent, light, deep, lighter(accent, 45)] as const
}

/** One half of the dropped capsule, drawn in a 36×36 box: the coloured lid or the clear base. */
function Shell({ look, half }: { look: Look; half: "top" | "bottom" }) {
  const { main, deep, light } = look.colors
  const paint = useSvgId("shell")
  if (half === "bottom")
    return (
      <svg aria-hidden viewBox="-18 -18 36 36" className="absolute inset-0 overflow-visible">
        <defs>
          <linearGradient id={paint} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="white" />
            <stop offset="1" stopColor={mix(light, "white", 30)} />
          </linearGradient>
        </defs>
        <path
          d="M-17 0 A17 17 0 0 0 17 0 Z"
          fill={`url(#${paint})`}
          stroke={mix(deep, "white", 35)}
          strokeWidth="0.8"
        />
        <path
          d="M-12 5 A13 13 0 0 0 -2 13"
          stroke="white"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M8 13 A14 14 0 0 0 15 4"
          stroke={mix(deep, "transparent", 70)}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    )
  return (
    <svg aria-hidden viewBox="-18 -18 36 36" className="absolute inset-0 overflow-visible">
      <defs>
        <radialGradient id={paint} cx="32%" cy="18%" r="95%">
          <stop offset="0" stopColor={lighter(light, 45)} />
          <stop offset="0.45" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 25)} />
        </radialGradient>
      </defs>
      <path d="M-17 0 A17 17 0 0 1 17 0 Z" fill={`url(#${paint})`} />
      <rect x="-17.6" y="-1.6" width="35.2" height="3.2" rx="1.6" fill={darker(deep, 20)} />
      <MotifAt look={look} x={0} y={-8} size={11} fill="white" />
      <ellipse cx="-8" cy="-10" rx="4.5" ry="2.4" fill="white" opacity="0.6" transform="rotate(-35 -8 -10)" />
    </svg>
  )
}

/** The machine, viewBox 0 0 140 232: a glass dome on a lacquered body, a knob, a chute. */
function Machine({ look }: { look: Look }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const glass = useSvgId("glass")
  const shine = useSvgId("shine")
  const body = useSvgId("body")
  const metal = useSvgId("metal")
  const knob = useSvgId("knob")
  const inside = useSvgId("inside")
  const colors = capsuleColors(look)
  return (
    <svg aria-hidden viewBox="0 0 140 232" className="absolute inset-0 overflow-visible">
      <defs>
        <radialGradient id={glass} cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor="white" stopOpacity="0.95" />
          <stop offset="0.6" stopColor={lighter(light, 75)} stopOpacity="0.7" />
          <stop offset="1" stopColor={lighter(light, 40)} stopOpacity="0.8" />
        </radialGradient>
        <linearGradient id={shine} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.85" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lighter(main, 25)} />
          <stop offset="0.5" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 25)} />
        </linearGradient>
        <linearGradient id={metal} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(accent, 50)} />
          <stop offset="0.5" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <radialGradient id={knob} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={lighter(main, 45)} />
          <stop offset="0.5" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 30)} />
        </radialGradient>
        <clipPath id={inside}>
          <circle cx={GLOBE.x} cy={GLOBE.y} r={GLOBE.r - 2} />
        </clipPath>
      </defs>
      <FloorShadow x={70} y={226} width={132} />
      {/* Feet and body. */}
      <rect x="22" y="212" width="20" height="14" rx="4" fill={darker(deep, 35)} />
      <rect x="98" y="212" width="20" height="14" rx="4" fill={darker(deep, 35)} />
      <rect x="14" y="120" width="112" height="98" rx="14" fill={`url(#${body})`} />
      <rect x="20" y="126" width="100" height="86" rx="10" fill="white" opacity="0.08" />
      <path
        d="M22 132 C22 126 26 124 32 124 H90"
        stroke="white"
        strokeWidth="2.4"
        opacity="0.4"
        fill="none"
        strokeLinecap="round"
      />
      {/* The glass dome, the capsules heaped inside it, the glass's shine over them. */}
      <circle cx={GLOBE.x} cy={GLOBE.y} r={GLOBE.r} fill={`url(#${glass})`} />
      <g clipPath={`url(#${inside})`}>
        {[0, 1].map((group) => (
          <g
            key={group}
            className={group ? "capsule-tumble-b" : "capsule-tumble-a"}
            style={{ transformOrigin: "70px 90px" }}
          >
            {HEAP.filter((item) => item[4] === group).map(([x, y, r, color]) => (
              <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
                <circle r="11.5" fill={darker(deep, 10)} opacity="0.25" cy="1.5" />
                <path d="M-11 0 A11 11 0 0 1 11 0 Z" fill={colors[color]} />
                <path d="M-11 0 A11 11 0 0 0 11 0 Z" fill="white" />
                <path
                  d="M-11 0 A11 11 0 0 0 11 0"
                  fill="none"
                  stroke={mix(deep, "white", 30)}
                  strokeWidth="0.8"
                />
                <rect x="-11.4" y="-1" width="22.8" height="2" rx="1" fill={darker(colors[color], 25)} />
                <ellipse
                  cx="-4.5"
                  cy="-6"
                  rx="3"
                  ry="1.6"
                  fill="white"
                  opacity="0.65"
                  transform="rotate(-30 -4.5 -6)"
                />
              </g>
            ))}
          </g>
        ))}
      </g>
      <circle cx={GLOBE.x} cy={GLOBE.y} r={GLOBE.r} fill="none" stroke="white" strokeWidth="2.5" />
      <circle
        cx={GLOBE.x}
        cy={GLOBE.y}
        r={GLOBE.r}
        fill="none"
        stroke={mix(deep, "transparent", 70)}
        strokeWidth="1"
      />
      <path
        d="M30 40 C36 26 50 17 64 15"
        stroke={`url(#${shine})`}
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="34" cy="52" r="3" fill="white" opacity="0.85" />
      <path
        d="M112 86 C108 98 100 106 90 112"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />
      {/* The gold collar under the dome and the cap on top, with the theme's symbol. */}
      <rect
        x="16"
        y="110"
        width="108"
        height="14"
        rx="7"
        fill={`url(#${metal})`}
        stroke={accentDeep}
        strokeWidth="0.8"
      />
      <path d="M24 113.5 H116" stroke="white" strokeWidth="1.4" opacity="0.55" strokeLinecap="round" />
      <path d="M50 14 C50 2 90 2 90 14 Z" fill={`url(#${metal})`} stroke={accentDeep} strokeWidth="0.8" />
      <circle cx="70" cy="0" r="10" fill={`url(#${knob})`} stroke={accentDeep} strokeWidth="1" />
      <MotifAt look={look} x={70} y={0} size={11} fill="white" />
      <ellipse cx="66" cy="-4" rx="3" ry="1.6" fill="white" opacity="0.6" />
      {look.snowy && (
        <>
          <path d="M56 -7 C58 -12 66 -13 70 -10 C74 -13 82 -12 84 -7 C80 -4 60 -4 56 -7 Z" fill="white" />
          <path
            d="M14 122 C14 112 26 108 34 111 C40 106 52 107 56 111 C62 106 76 106 82 111 C90 106 102 107 106 111 C116 108 128 112 126 122 C118 118 110 124 100 120 C90 124 80 119 70 122 C60 118 50 124 40 120 C30 124 22 118 14 122 Z"
            fill="white"
            stroke={lighter(light, 60)}
            strokeWidth="1"
          />
        </>
      )}
      {/* The knob on its gold plate: it turns three clicks. */}
      <circle cx="48" cy="156" r="21" fill={`url(#${metal})`} stroke={accentDeep} strokeWidth="1" />
      <circle cx="48" cy="156" r="16" fill={darker(accentDeep, 15)} opacity="0.4" />
      <g className="capsule-knob" style={{ transformOrigin: "48px 156px" }}>
        <circle cx="48" cy="156" r="15" fill={`url(#${knob})`} />
        <rect
          x="32"
          y="151.5"
          width="32"
          height="9"
          rx="4.5"
          fill="white"
          stroke={darker(deep, 10)}
          strokeWidth="0.8"
        />
        <rect x="35" y="153" width="20" height="2.4" rx="1.2" fill={lighter(light, 50)} />
      </g>
      {/* The coin slot. */}
      <rect
        x="88"
        y="134"
        width="22"
        height="34"
        rx="6"
        fill={`url(#${metal})`}
        stroke={accentDeep}
        strokeWidth="0.8"
      />
      <rect x="97" y="140" width="4" height="20" rx="2" fill={darker(accentDeep, 55)} />
      {/* The chute, dark inside, its clear flap lifting as the capsule goes through. */}
      <rect
        x="74"
        y="178"
        width="46"
        height="34"
        rx="9"
        fill={`url(#${metal})`}
        stroke={accentDeep}
        strokeWidth="0.8"
      />
      <rect x="79" y="183" width="36" height="25" rx="6" fill={darker(deep, 60)} />
      <path
        d="M79 189 C79 185 82 183 86 183 H108 C112 183 115 185 115 189 V196 H79 Z"
        fill="white"
        opacity="0.35"
        className="capsule-flap"
        style={{ transformOrigin: "97px 183px" }}
      />
    </svg>
  )
}
