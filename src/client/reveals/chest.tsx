import type { CSSProperties } from "react"
import { darker, FloorShadow, lighter, MotifAt, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import { cx } from "../ui.tsx"
import "./chest.css"
import { type RevealProps, Sparkles, valueSize } from "./shared.tsx"

/**
 * A treasure chest: it rattles, its padlock clicks open and falls, the lid swings up and golden
 * light fans out of it; the value rises out of the glow while coins and gems glint inside.
 *
 * Everything is drawn on a 220×150 stage sitting on the floor of the box: the body's front wall is
 * y 64–142, the closed lid above it, the lid's hinge on the back edge at y 44–46.
 */

const STAGE: CSSProperties = { width: 220, height: 150, marginLeft: -110 }
const STAGE_BOX = "0 0 220 150"
/** Where the light comes from: the middle of the open chest. */
const MOUTH = { x: 110, y: 56 }

/** Coins in the chest, peeking above the front wall: x, y, rotation. */
const COINS = [
  [52, 60, -8],
  [64, 56, 6],
  [80, 53, -4],
  [96, 55, 10],
  [124, 54, -6],
  [140, 52, 8],
  [156, 56, -10],
  [168, 60, 4],
  [72, 61, 2],
  [110, 59, -3],
  [148, 61, 6],
] as const
/** Gems among the coins: x, y, size, which colour. */
const GEMS = [
  [88, 52, 9, 0],
  [116, 50, 11, 1],
  [134, 57, 8, 2],
  [60, 57, 7, 1],
  [160, 53, 8, 0],
] as const
const GLINTS = [
  { x: 82, y: 52, size: 14, at: 2500 },
  { x: 118, y: 48, size: 18, at: 2850 },
  { x: 150, y: 54, size: 12, at: 3250 },
  { x: 66, y: 57, size: 11, at: 3600 },
  { x: 136, y: 55, size: 15, at: 3950 },
]
/** A four-pointed glint, centred on 0 0, 2 wide. */
const GLINT =
  "M0 -1 C0.1 -0.2 0.2 -0.1 1 0 C0.2 0.1 0.1 0.2 0 1 C-0.1 0.2 -0.2 0.1 -1 0 C-0.2 -0.1 -0.1 -0.2 0 -1 Z"

export default function Chest({ look, value }: RevealProps) {
  return (
    <>
      <div className="absolute bottom-1 left-1/2" style={STAGE}>
        <div className="chest-rattle absolute inset-0">
          <Rays look={look} />
          <OpenLid look={look} />
          <Inside look={look} />
          <Glow look={look} />
          <Front look={look} />
          <ClosedLid look={look} />
          <Lock look={look} />
          {!look.quiet && (
            <svg aria-hidden viewBox={STAGE_BOX} className="absolute inset-0 overflow-visible">
              <g transform="translate(110 92) scale(18)">
                <path d={GLINT} fill="white" className="chest-click" />
              </g>
            </svg>
          )}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-[58px] z-20 flex -translate-y-1/2 justify-center px-4">
        <span
          className={cx(
            "chest-value max-w-full text-center font-display leading-none font-semibold tracking-tight break-words",
            value.length > 24 ? "text-lg leading-tight" : valueSize(value),
          )}
          style={{
            color: look.colors.ink,
            textShadow: `0 0 2px white, 0 0 14px white, 0 0 26px ${mix(look.colors.accent, "white", 60)}`,
          }}
        >
          {value}
        </span>
      </div>
      <Sparkles look={look} top={58} />
    </>
  )
}

function wood(look: Look) {
  return mix("#9a5b2e", look.colors.deep, 86)
}

/** The inside of the lid, standing open behind the chest: velvet lining, the symbol in gold. */
function OpenLid({ look }: { look: Look }) {
  const { main, deep, accent, accentDeep } = look.colors
  const lining = useSvgId("lining")
  const rim = useSvgId("lidrim")
  const lit = useSvgId("lit")
  const shell = "M28 47 V2 C28 -10 40 -16 54 -16 H166 C180 -16 192 -10 192 2 V47 Z"
  const velvet = "M40 46 V6 C40 -2 48 -6 58 -6 H162 C172 -6 180 -2 180 6 V46 Z"
  return (
    <svg
      aria-hidden
      viewBox={STAGE_BOX}
      className="chest-lid-open absolute inset-0 overflow-visible"
      style={{ transformOrigin: "110px 46px" }}
    >
      <defs>
        <linearGradient id={lining} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={darker(main, 20)} />
          <stop offset="1" stopColor={darker(deep, 45)} />
        </linearGradient>
        <linearGradient id={lit} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={warmLight(look)} stopOpacity="0.85" />
          <stop offset="0.6" stopColor={warmLight(look)} stopOpacity="0.15" />
          <stop offset="1" stopColor={warmLight(look)} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={rim} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={lighter(wood(look), 10)} />
          <stop offset="1" stopColor={darker(wood(look), 30)} />
        </linearGradient>
      </defs>
      <path d={shell} fill={`url(#${rim})`} />
      <path d={shell} fill="none" stroke={accent} strokeWidth="3" />
      <path d={velvet} fill={`url(#${lining})`} />
      <path d={velvet} fill={`url(#${lit})`} />
      {/* Tufts in the velvet, and the theme's symbol embroidered in gold. */}
      <g fill="black" opacity="0.18">
        <circle cx="70" cy="12" r="1.6" />
        <circle cx="150" cy="12" r="1.6" />
        <circle cx="70" cy="36" r="1.6" />
        <circle cx="150" cy="36" r="1.6" />
      </g>
      <MotifAt look={look} x={110} y={20} size={26} fill={accent} stroke={accentDeep} />
      <path d="M44 42 V8 C44 2 50 -2 58 -2" stroke="white" strokeWidth="2" opacity="0.18" fill="none" />
    </svg>
  )
}

/** What the open chest shows: its back wall, coins and gems heaped up. Hidden by the closed lid. */
function Inside({ look }: { look: Look }) {
  const { main, light, accent, accentDeep } = look.colors
  const coin = useSvgId("coin")
  const back = useSvgId("back")
  const gemColors = [main, light, mix(accent, main, 30)]
  return (
    <svg aria-hidden viewBox={STAGE_BOX} className="absolute inset-0 overflow-visible">
      <defs>
        <linearGradient id={back} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={darker(wood(look), 60)} />
          <stop offset="1" stopColor={darker(wood(look), 35)} />
        </linearGradient>
        <linearGradient id={coin} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(accent, 55)} />
          <stop offset="0.6" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
      </defs>
      <path d="M22 66 L32 44 H188 L198 66 Z" fill={`url(#${back})`} />
      {COINS.map(([x, y, r]) => (
        <g key={`${x}-${y}`} transform={`rotate(${r} ${x} ${y})`}>
          <ellipse cx={x} cy={y + 1.5} rx="9" ry="3.6" fill={accentDeep} />
          <ellipse cx={x} cy={y} rx="9" ry="3.6" fill={`url(#${coin})`} />
          <ellipse cx={x - 2} cy={y - 1} rx="4" ry="1.2" fill="white" opacity="0.6" />
        </g>
      ))}
      {GEMS.map(([x, y, size, color]) => (
        <g key={`${x}-${y}`}>
          <path
            d={`M${x} ${y - size / 2} L${x + size / 2} ${y} L${x} ${y + size / 2} L${x - size / 2} ${y} Z`}
            fill={gemColors[color]}
            stroke="white"
            strokeWidth="0.8"
            strokeOpacity="0.7"
          />
          <path d={`M${x} ${y - size / 2} L${x - size / 2} ${y} H${x} Z`} fill="white" opacity="0.55" />
        </g>
      ))}
    </svg>
  )
}

function warmLight(look: Look) {
  return mix(look.colors.accent, "white", look.quiet ? 35 : 55)
}

/** The rays fanning up out of the chest, behind its open lid. */
function Rays({ look }: { look: Look }) {
  const { light, accent } = look.colors
  const ray = useSvgId("ray")
  const quiet = look.quiet
  const warm = warmLight(look)
  const count = quiet ? 7 : 13
  const rays = Array.from({ length: count }, (_, index) => {
    const angle = 200 + (index * 140) / (count - 1)
    const half = index % 2 ? 4 : 6.5
    const reach = index % 2 ? 140 : 170
    const a = ((angle - half) * Math.PI) / 180
    const b = ((angle + half) * Math.PI) / 180
    return `M0 0 L${Math.cos(a) * reach} ${Math.sin(a) * reach} L${Math.cos(b) * reach} ${Math.sin(b) * reach} Z`
  })
  return (
    <svg
      aria-hidden
      viewBox="-190 -190 380 380"
      className={cx("absolute overflow-visible", quiet ? "chest-rays-quiet" : "chest-rays")}
      style={{ left: MOUTH.x - 190, top: MOUTH.y - 190, width: 380, height: 380 }}
    >
      <defs>
        <radialGradient id={ray} cx="0" cy="0" r="170" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="white" stopOpacity="0.95" />
          <stop offset="0.3" stopColor={warm} stopOpacity="0.6" />
          <stop offset="1" stopColor={quiet ? lighter(light, 40) : accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      {rays.map((d) => (
        <path key={d} d={d} fill={`url(#${ray})`} />
      ))}
    </svg>
  )
}

/** The glow in the open chest, and its coins glinting. */
function Glow({ look }: { look: Look }) {
  const warm = warmLight(look)
  return (
    <>
      <div
        className="chest-bloom absolute rounded-full"
        style={{
          left: MOUTH.x - 90,
          top: MOUTH.y - 46,
          width: 180,
          height: 92,
          background: `radial-gradient(closest-side, white, ${mix(warm, "transparent", 80)} 40%, transparent)`,
        }}
      />
      <svg aria-hidden viewBox={STAGE_BOX} className="absolute inset-0 overflow-visible">
        {GLINTS.map((glint) => (
          <g key={glint.at} transform={`translate(${glint.x} ${glint.y}) scale(${glint.size / 2})`}>
            <path
              d={GLINT}
              fill="white"
              opacity={look.quiet ? 0.7 : 1}
              className="chest-glint"
              style={{ animationDelay: `${glint.at}ms` }}
            />
          </g>
        ))}
      </svg>
    </>
  )
}

/** The chest's front wall: wood planks, gold bands and rivets. */
function Front({ look }: { look: Look }) {
  const { accent, accentDeep } = look.colors
  const planks = useSvgId("planks")
  const metal = useSvgId("band")
  const shade = useSvgId("shade")
  const body = "M20 64 H200 V134 Q200 142 192 142 H28 Q20 142 20 134 Z"
  const base = wood(look)
  return (
    <svg aria-hidden viewBox={STAGE_BOX} className="absolute inset-0 overflow-visible">
      <defs>
        <linearGradient id={planks} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(base, 18)} />
          <stop offset="1" stopColor={darker(base, 22)} />
        </linearGradient>
        <linearGradient id={shade} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="black" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={lighter(accent, 50)} />
          <stop offset="0.45" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
      </defs>
      <FloorShadow x={110} y={144} width={210} />
      <path d={body} fill={`url(#${planks})`} />
      {/* Planks, and a little grain. */}
      <g stroke={darker(base, 45)} strokeWidth="1.4" opacity="0.5">
        <path d="M20 90 H200" />
        <path d="M20 116 H200" />
      </g>
      <g stroke="white" strokeWidth="1" opacity="0.14">
        <path d="M20 91.5 H200" />
        <path d="M20 117.5 H200" />
      </g>
      <g stroke={darker(base, 35)} strokeWidth="0.8" fill="none" opacity="0.35" strokeLinecap="round">
        <path d="M66 78 C78 76 90 80 104 77" />
        <path d="M120 103 C134 100 146 105 158 102" />
        <path d="M70 128 C84 126 94 130 110 127" />
        <path d="M130 80 C140 82 150 78 156 80" />
      </g>
      <path d={body} fill={`url(#${shade})`} />
      {/* Bands: the top rim, the bottom, two straps; rivets on them. */}
      <rect x="20" y="64" width="180" height="8" fill={`url(#${metal})`} />
      <rect x="20" y="134" width="180" height="8" rx="3" fill={`url(#${metal})`} />
      {[38, 168].map((x) => (
        <g key={x}>
          <rect x={x} y="64" width="14" height="78" fill={`url(#${metal})`} />
          <path d={`M${x + 3} 74 V132`} stroke="white" strokeWidth="1.4" opacity="0.45" />
          {[82, 104, 124].map((y) => (
            <g key={y}>
              <circle cx={x + 7} cy={y} r="2.4" fill={accentDeep} />
              <circle cx={x + 6.3} cy={y - 0.7} r="1" fill="white" opacity="0.8" />
            </g>
          ))}
        </g>
      ))}
      <path d="M20 64.5 H200" stroke="white" strokeWidth="1" opacity="0.5" />
      {/* The plate the padlock hangs over. */}
      <path
        d="M98 72 H122 V92 C122 98 116 102 110 104 C104 102 98 98 98 92 Z"
        fill={`url(#${metal})`}
        stroke={accentDeep}
        strokeWidth="1"
      />
    </svg>
  )
}

/** The closed lid: a barrel top with straps and a hasp. It folds away at 2 s. */
function ClosedLid({ look }: { look: Look }) {
  const { accent, accentDeep } = look.colors
  const dome = useSvgId("dome")
  const metal = useSvgId("lidband")
  const clip = useSvgId("domeclip")
  const base = wood(look)
  const shape = "M16 68 V40 C16 22 50 13 110 13 C170 13 204 22 204 40 V68 Z"
  return (
    <svg
      aria-hidden
      viewBox={STAGE_BOX}
      className="chest-lid absolute inset-0 overflow-visible"
      style={{ transformOrigin: "110px 44px" }}
    >
      <defs>
        <radialGradient id={dome} cx="30%" cy="10%" r="95%">
          <stop offset="0" stopColor={lighter(base, 35)} />
          <stop offset="0.5" stopColor={base} />
          <stop offset="1" stopColor={darker(base, 30)} />
        </radialGradient>
        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={lighter(accent, 50)} />
          <stop offset="0.45" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <clipPath id={clip}>
          <path d={shape} />
        </clipPath>
      </defs>
      {/* The light leaking through the seam while something inside pushes. */}
      <rect
        x="24"
        y="64"
        width="172"
        height="5"
        rx="2.5"
        fill={mix(accent, "white", 40)}
        className="chest-seam"
      />
      <path d={shape} fill={`url(#${dome})`} />
      <g clipPath={`url(#${clip})`}>
        <g stroke={darker(base, 45)} strokeWidth="1.4" fill="none" opacity="0.45">
          <path d="M16 34 C50 26 170 26 204 34" />
          <path d="M16 50 C50 44 170 44 204 50" />
        </g>
        <path d="M40 22 C70 16 100 15 120 15" stroke="white" strokeWidth="3" opacity="0.25" fill="none" />
        <rect x="38" y="0" width="14" height="68" fill={`url(#${metal})`} />
        <rect x="168" y="0" width="14" height="68" fill={`url(#${metal})`} />
        <rect x="16" y="60" width="188" height="8" fill={`url(#${metal})`} />
        <path d="M41 24 V58 M171 18 V58" stroke="white" strokeWidth="1.3" opacity="0.45" />
      </g>
      {look.snowy && (
        <path
          d="M18 36 C18 22 40 16 60 15 C64 9 80 9 84 13 C96 8 116 8 122 13 C134 9 150 11 152 15 C176 17 200 24 202 36 C196 32 186 35 180 31 C170 36 160 30 150 33 C138 29 126 34 116 30 C104 34 94 29 82 33 C72 29 62 34 52 30 C40 35 30 31 18 36 Z"
          fill="white"
          stroke={lighter(look.colors.light, 60)}
          strokeWidth="1"
        />
      )}
      {/* The hasp coming down over the front, with its loop for the padlock. */}
      <rect
        x="102"
        y="56"
        width="16"
        height="26"
        rx="3"
        fill={`url(#${metal})`}
        stroke={accentDeep}
        strokeWidth="1"
      />
      <rect x="106" y="72" width="8" height="5" rx="2" fill={darker(accentDeep, 50)} />
    </svg>
  )
}

/** The padlock with the theme's symbol: it swings, clicks open and drops away. */
function Lock({ look }: { look: Look }) {
  const { accent, accentDeep } = look.colors
  const body = useSvgId("lockbody")
  const steel = useSvgId("locksteel")
  return (
    <svg
      aria-hidden
      viewBox={STAGE_BOX}
      className="chest-lock absolute inset-0 overflow-visible"
      style={{ transformOrigin: "110px 75px" }}
    >
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={lighter(accent, 50)} />
          <stop offset="0.5" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <linearGradient id={steel} x1="100" y1="0" x2="120" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#94a3b8" />
          <stop offset="0.45" stopColor="#f1f5f9" />
          <stop offset="1" stopColor="#64748b" />
        </linearGradient>
      </defs>
      <g className="chest-shackle">
        <path
          d="M102 90 V80 C102 70 118 70 118 80 V90"
          stroke={`url(#${steel})`}
          strokeWidth="3.6"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <rect
        x="95"
        y="86"
        width="30"
        height="26"
        rx="6"
        fill={`url(#${body})`}
        stroke={accentDeep}
        strokeWidth="1"
      />
      <rect x="98" y="88.5" width="24" height="3.5" rx="1.75" fill="white" opacity="0.45" />
      <MotifAt look={look} x={110} y={101} size={13} fill={lighter(accent, 60)} stroke={accentDeep} />
    </svg>
  )
}
