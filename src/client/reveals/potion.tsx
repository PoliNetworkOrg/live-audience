import type { CSSProperties } from "react"
import { darker, FloorShadow, lighter, MotifAt, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import { cx } from "../ui.tsx"
import "./potion.css"
import { type RevealProps, Sparkles, VALUE_AT } from "./shared.tsx"

/**
 * An alchemist's flask on a little brass stand over a flame. The potion swirls and glows brighter,
 * bubbles rise, the flask starts to rattle and the cork to push; the cork pops off, a plume of
 * coloured smoke curls up out of the neck and opens into a cloud, and the value is in it at 2.7 s.
 */

/** The plume: puffs leaving the neck one after the other, each curling a little on its way up. */
const PLUME = Array.from({ length: 14 }, (_, index) => ({
  delay: 1970 + index * 32,
  size: 22 + index * 2.5,
  swing: (index % 3) - 1 === 0 ? 10 : ((index % 3) - 1) * 16,
}))

/** The cloud: puffs round its middle, each opening from the top of the plume. */
const CLOUD = [
  { x: -78, y: 14, size: 66 },
  { x: 78, y: 12, size: 70 },
  { x: -50, y: -16, size: 80 },
  { x: 46, y: -20, size: 86 },
  { x: -6, y: -24, size: 88 },
  { x: -96, y: -4, size: 48 },
  { x: 100, y: -8, size: 50 },
  { x: -40, y: 22, size: 76 },
  { x: 36, y: 22, size: 80 },
  { x: 0, y: 8, size: 110 },
]

export default function Potion({ look, value }: RevealProps) {
  const { light, main } = look.colors
  const smoke = look.quiet ? mix(light, "#e9e7e3", 35) : mix(light, "white", 55)
  const edge = look.quiet ? mix(light, "#d9d6d0", 50) : mix(light, main, 75)
  return (
    <div className={cx("absolute inset-0", look.quiet && "potion-quiet")}>
      <div className="potion-shake absolute bottom-0 left-1/2 -ml-[68px] w-[136px]">
        <Flask look={look} />
      </div>
      {/* The plume, rising from the neck (100 px from the top of the box) into the cloud. */}
      <div className="absolute top-[100px] left-1/2">
        {PLUME.map((puff) => (
          <span
            key={puff.delay}
            className="potion-plume absolute rounded-full"
            style={
              {
                left: -puff.size / 2,
                top: -puff.size / 2,
                width: puff.size,
                height: puff.size,
                background: `radial-gradient(circle at 45% 40%, ${smoke}, ${mix(smoke, "transparent", 55)} 45%, ${mix(edge, "transparent", 25)} 60%, transparent 70%)`,
                "--swing": `${puff.swing}px`,
                animationDelay: `${puff.delay}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="potion-cloud absolute top-[60px] left-1/2">
        {CLOUD.map((puff, index) => (
          <span
            key={`${puff.x}:${puff.y}`}
            className="potion-puff absolute rounded-full"
            style={
              {
                left: puff.x - puff.size / 2,
                top: puff.y - puff.size / 2,
                width: puff.size,
                height: puff.size,
                background: `radial-gradient(circle at 42% 32%, white 38%, ${mix(smoke, "white", 60)} 66%, ${edge} 100%)`,
                boxShadow: `inset -5px -9px 14px ${mix(edge, "transparent", puff.y > 0 ? 30 : 60)}, 0 0 18px ${mix(smoke, "transparent", 60)}`,
                "--x": `${-puff.x}px`,
                "--y": `${16 - puff.y}px`,
                animationDelay: `${2330 + index * 30}ms`,
              } as CSSProperties
            }
          />
        ))}
        {/* The cloud's lit middle, where the value sits. */}
        <span
          className="potion-puff absolute -top-[42px] -left-[104px] h-[92px] w-[208px] rounded-full"
          style={
            {
              background: "radial-gradient(closest-side, white 70%, rgb(255 255 255 / 0))",
              "--x": "0px",
              "--y": "16px",
              animationDelay: "2450ms",
            } as CSSProperties
          }
        />
      </div>
      <div className="absolute inset-x-5 top-[62px] z-20 flex -translate-y-1/2 justify-center">
        <span
          className={cx(
            "magic-value-pop max-w-full text-center font-display leading-[1.08] font-semibold tracking-tight break-words",
            valueSize(value),
          )}
          style={{ color: look.colors.ink, animationDelay: `${VALUE_AT}ms` }}
        >
          {value}
        </span>
      </div>
      <Sparkles look={look} top={60} />
    </div>
  )
}

function valueSize(value: string) {
  const n = value.length
  return n <= 4 ? "text-5xl" : n <= 8 ? "text-4xl" : n <= 20 ? "text-2xl" : n <= 60 ? "text-base" : "text-sm"
}

const BUBBLES = [
  { x: 64, r: 3.5, delay: 0 },
  { x: 80, r: 2.5, delay: 300 },
  { x: 92, r: 4, delay: 560 },
  { x: 72, r: 2, delay: 820 },
  { x: 100, r: 2.5, delay: 420 },
  { x: 58, r: 2, delay: 1000 },
  { x: 86, r: 3, delay: 1250 },
]

/**
 * viewBox 0 0 160 200, 136 px wide: a round flask held by a brass ring on three legs, a little
 * flame under it. The neck's top is at (80, 16), 100 px from the top of the box.
 */
function Flask({ look }: { look: Look }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const glass = useSvgId("potion-glass")
  const liquid = useSvgId("potion-liquid")
  const glow = useSvgId("potion-glow")
  const inside = useSvgId("potion-inside")
  const cork = useSvgId("potion-cork")
  const brass = useSvgId("potion-brass")
  const flame = useSvgId("potion-flame")
  const bulb =
    "M70 22 V70 C50 75 34 92 34 114 C34 139 55 158 80 158 C105 158 126 139 126 114 C126 92 110 75 90 70 V22 Z"
  return (
    <svg aria-hidden viewBox="0 0 160 200" className="block w-full" overflow="visible">
      <defs>
        <linearGradient id={glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.6" />
          <stop offset="1" stopColor={lighter(light, 60)} stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id={liquid} cx="45%" cy="40%" r="70%">
          <stop offset="0" stopColor={lighter(light, 50)} />
          <stop offset="0.45" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 25)} />
        </radialGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={lighter(light, 55)} stopOpacity="0.95" />
          <stop offset="0.5" stopColor={light} stopOpacity="0.45" />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={cork} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a2b" />
          <stop offset="0.45" stopColor="#cf9658" />
          <stop offset="1" stopColor="#6e4420" />
        </linearGradient>
        <linearGradient id={brass} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={accentDeep} />
          <stop offset="0.35" stopColor={lighter(accent, 45)} />
          <stop offset="0.6" stopColor={accent} />
          <stop offset="1" stopColor={darker(accentDeep, 20)} />
        </linearGradient>
        <radialGradient id={flame} cx="50%" cy="75%" r="70%">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.35" stopColor="#ffd45c" />
          <stop offset="0.75" stopColor="#ff8a2a" />
          <stop offset="1" stopColor="#e5521a" stopOpacity="0.9" />
        </radialGradient>
        <clipPath id={inside}>
          <path d={bulb} />
        </clipPath>
      </defs>
      <FloorShadow x={80} y={196} width={132} />
      {/* The glow of the potion on everything round it. */}
      <circle className="potion-halo" cx="80" cy="116" r="66" fill={`url(#${glow})`} />
      {/* The back leg and the back of the ring, behind the glass. */}
      <path d="M80 150 L80 192" stroke={darker(accentDeep, 25)} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M38 150 A42 9 0 0 1 122 150" fill="none" stroke={darker(accentDeep, 15)} strokeWidth="4" />
      {/* The flame, under the flask. */}
      <g className="potion-flame">
        <path
          d="M80 150 C72 160 71 170 74 176 C76 180 84 180 86 176 C89 170 88 160 80 150 Z"
          fill={`url(#${flame})`}
        />
        <path
          d="M80 162 C77 167 77 172 79 175 C80 176 81 176 82 175 C83 172 83 167 80 162 Z"
          fill="#fffdf2"
        />
      </g>
      {/* The burner. */}
      <path d="M68 178 h24 l4 14 h-32 Z" fill={`url(#${brass})`} />
      <rect x="64" y="190" width="32" height="5" rx="2.5" fill={darker(accentDeep, 10)} />
      <rect x="74" y="175" width="12" height="4" rx="1.5" fill={darker(accentDeep, 20)} />
      {/* The glass and the potion in it. */}
      <path d={bulb} fill={`url(#${glass})`} />
      <g clipPath={`url(#${inside})`}>
        <g className="potion-level">
          <g className="potion-wave">
            <path
              d="M10 98 C30 92 50 104 70 98 C90 92 110 104 130 98 C140 95 150 98 160 98 V170 H10 Z"
              fill={`url(#${liquid})`}
            />
            <path
              d="M10 98 C30 92 50 104 70 98 C90 92 110 104 130 98 C140 95 150 98 160 98"
              fill="none"
              stroke={lighter(light, 50)}
              strokeWidth="2"
              opacity="0.7"
            />
          </g>
          {/* A slow whirl inside the potion, seen from the side. */}
          <g transform="translate(80 126) scale(1 0.42)">
            <g className="potion-swirl">
              <g
                fill="none"
                stroke={lighter(light, 55)}
                strokeLinecap="round"
                strokeWidth="3.4"
                opacity="0.55"
              >
                <path d="M-34 0 A34 34 0 0 1 0 -34" />
                <path d="M34 0 A34 34 0 0 1 0 34" />
                <path d="M-20 4 A20 20 0 0 1 4 -20" opacity="0.7" />
                <path d="M20 -4 A20 20 0 0 1 -4 20" opacity="0.7" />
              </g>
            </g>
          </g>
          <circle className="potion-core" cx="80" cy="126" r="26" fill={`url(#${glow})`} />
          {BUBBLES.map((bubble) => (
            <circle
              key={bubble.x}
              cx={bubble.x}
              cy="152"
              r={bubble.r}
              fill="white"
              fillOpacity="0.25"
              stroke="white"
              strokeOpacity="0.85"
              strokeWidth="1"
              className="potion-bubble"
              style={{ animationDelay: `${bubble.delay}ms` }}
            />
          ))}
        </g>
      </g>
      {/* The glass's rim and its shine. */}
      <path d={bulb} fill="none" stroke="white" strokeWidth="2.6" opacity="0.9" />
      <path d={bulb} fill="none" stroke={darker(deep, 15)} strokeWidth="1" opacity="0.35" />
      <path
        d="M48 100 C42 114 45 132 56 144"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <circle cx="58" cy="88" r="2.6" fill="white" opacity="0.85" />
      <path d="M74 28 V64" stroke="white" strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
      {/* The front of the ring and the two front legs. */}
      <path
        d="M44 156 L30 194 M116 156 L130 194"
        stroke={`url(#${brass})`}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M38 150 A42 9 0 0 0 122 150" fill="none" stroke={`url(#${brass})`} strokeWidth="4.5" />
      <circle cx="30" cy="194" r="3.2" fill={accentDeep} />
      <circle cx="130" cy="194" r="3.2" fill={accentDeep} />
      {/* The lip of the neck. */}
      <rect
        x="65"
        y="17"
        width="30"
        height="7"
        rx="3.5"
        fill="white"
        stroke={darker(deep, 10)}
        strokeOpacity="0.3"
      />
      {/* A tag on a string, with the theme's symbol. */}
      <path d="M90 30 C99 32 105 36 107 44" stroke={accentDeep} strokeWidth="1.2" fill="none" />
      <g transform="rotate(14 112 56)">
        <rect
          x="100"
          y="44"
          width="24"
          height="24"
          rx="4"
          fill="#fffaf0"
          stroke={accentDeep}
          strokeWidth="1.2"
        />
        <MotifAt look={look} x={112} y={56} size={14} fill={accent} stroke={accentDeep} />
      </g>
      {/* The cork, which pops. */}
      <g className="potion-cork">
        <path d="M68 2 h24 l-2.5 18 h-19 Z" fill={`url(#${cork})`} />
        <ellipse cx="80" cy="2" rx="12" ry="2.6" fill="#d7a368" />
        <path
          d="M73 8 h4 M83 6 h3 M76 14 h5"
          stroke="#5e3a17"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.6"
        />
        {look.snowy && <path d="M66 3 C70 -4 90 -4 94 3 C90 6 70 6 66 3 Z" fill="white" />}
      </g>
      {/* The pop: a little ring of light at the neck. */}
      <circle className="potion-pop" cx="80" cy="14" r="14" fill="none" stroke="white" strokeWidth="2.5" />
    </svg>
  )
}
