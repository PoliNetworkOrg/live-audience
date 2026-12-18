import type { CSSProperties } from "react"
import { darker, FloorShadow, lighter, Motif, MotifAt, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import { cx } from "../ui.tsx"
import "./bag.css"
import { type RevealProps, Sparkles } from "./shared.tsx"

/**
 * A marble out of a velvet bag. The bag drops in, marbles clatter inside it (it hops, bulges here
 * and there), the cord loosens and the mouth opens in a glow; one glossy marble, printed with the
 * theme's symbol, pops out on a trail of light, spins and lands big in front at 2.7 s with the
 * value on it. A long answer goes on a plaque above it instead.
 */
export default function Bag({ look, value }: RevealProps) {
  const short = value.length <= 6
  const { accent, light } = look.colors
  const glow = look.quiet ? mix(light, "white", 45) : mix(accent, "white", 55)
  return (
    <div className={cx("absolute inset-0", look.quiet && "bag-quiet")}>
      {/* The light out of the open mouth, behind everything that flies. */}
      <div
        className="bag-beam absolute left-1/2 -ml-[70px] h-[150px] w-[140px]"
        style={{
          top: -35,
          background: `radial-gradient(ellipse 50% 60% at 50% 100%, ${glow}, transparent 70%), linear-gradient(to top, ${mix(glow, "transparent", 70)}, transparent 85%)`,
          clipPath: "polygon(36% 100%, 64% 100%, 100% 0, 0 0)",
        }}
      />
      <div className="bag-drop absolute bottom-1 left-1/2 -ml-[92px] w-[184px]">
        <div className="bag-hop">
          <div className="bag-pop">
            <Pouch look={look} />
          </div>
        </div>
      </div>
      <div
        className="bag-trail absolute left-1/2 -ml-[9px] w-[18px] rounded-full"
        style={{
          top: 34,
          height: 84,
          background: `linear-gradient(to top, transparent, ${mix(glow, "transparent", 80)} 40%, white)`,
        }}
      />
      {/* Its shadow on the floor, growing as it comes down. */}
      <div
        className="bag-shadow absolute bottom-0 left-1/2 -ml-[10px] h-4 w-[116px] rounded-[50%]"
        style={{ background: "radial-gradient(closest-side, rgb(15 23 42 / 0.45), transparent)" }}
      />
      <div
        className="bag-ring absolute left-1/2 -ml-[32px] size-[160px] rounded-full"
        style={{
          top: 106,
          background: `radial-gradient(closest-side, transparent 55%, ${mix(glow, "transparent", 70)} 72%, transparent)`,
        }}
      />
      <Marble look={look} value={value} short={short} />
      {!short && (
        <div className="absolute inset-x-3 bottom-[138px] z-30 flex justify-center">
          <span
            className={cx(
              "bag-plaque rounded-2xl px-4 py-2 text-center font-display leading-tight font-semibold tracking-tight break-words",
              plaqueSize(value),
            )}
            style={{
              color: look.colors.ink,
              background: "linear-gradient(180deg, #ffffff, #f6f3ec)",
              boxShadow: `0 0 0 1.5px ${mix(accent, "transparent", 60)}, 0 14px 26px -14px rgb(15 23 42 / 0.55)`,
            }}
          >
            {value}
          </span>
        </div>
      )}
      <div className="absolute inset-0" style={short ? { transform: `translateX(${LAND_X}px)` } : undefined}>
        <Sparkles look={look} top={short ? 186 : 110} />
      </div>
    </div>
  )
}

function plaqueSize(value: string) {
  return value.length <= 12
    ? "text-3xl"
    : value.length <= 26
      ? "text-2xl"
      : value.length <= 60
        ? "text-lg"
        : "text-base"
}

function marbleText(value: string) {
  return value.length <= 2
    ? "text-5xl"
    : value.length === 3
      ? "text-[2.5rem]"
      : value.length === 4
        ? "text-[2.1rem]"
        : "text-[1.4rem]"
}

const PRINTS = [0, 90, 180, 270]
/** Where the marble lands, right of the middle: the bag steps back to the left. */
const LAND_X = 48

/** 128 px across: the shading stays put, the print (disc, symbols, value) spins under it. */
function Marble({ look, value, short }: { look: Look; value: string; short: boolean }) {
  const { main, deep, accent, accentDeep, ink } = look.colors
  return (
    <div className="bag-marble absolute top-[122px] left-1/2 -ml-16 size-32">
      <div className="bag-squash relative size-full">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 68% 82%, ${mix(lighter(accent, 50), "transparent", 60)}, transparent 36%), radial-gradient(circle at 36% 30%, ${lighter(accent, 40)}, ${accent} 44%, ${darker(accentDeep, 25)} 100%)`,
            boxShadow: `inset -6px -10px 18px ${mix(darker(accentDeep, 50), "transparent", 55)}, 0 0 0 1px ${mix(darker(accentDeep, 30), "transparent", 50)}`,
          }}
        />
        <div className="bag-spin absolute inset-0">
          {PRINTS.map((angle) => (
            <Motif
              key={angle}
              look={look}
              color={main}
              stroke="white"
              className="absolute top-1/2 left-1/2 -mt-2 -ml-2 size-4"
              style={{ transform: `rotate(${angle}deg) translateY(-55px)` }}
            />
          ))}
          <div
            className="absolute inset-[16%] flex items-center justify-center rounded-full"
            style={{
              background: "radial-gradient(circle at 40% 32%, #ffffff 40%, #eee9df)",
              boxShadow: `0 0 0 2.5px ${main}, 0 0 0 4px ${mix(deep, "transparent", 50)}, inset 0 -4px 8px rgb(15 23 42 / 0.12)`,
            }}
          >
            {short ? (
              <span
                className={cx(
                  "font-display leading-none font-semibold tracking-tight whitespace-nowrap",
                  marbleText(value),
                )}
                style={{ color: ink }}
              >
                {value}
              </span>
            ) : (
              <Motif look={look} color={main} stroke={deep} className="size-12" />
            )}
          </div>
        </div>
        {/* Gloss: a soft window light at the top left, a bright point, a rim of light below. */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={
            {
              background:
                "radial-gradient(ellipse 34% 22% at 34% 20%, rgb(255 255 255 / 0.85), rgb(255 255 255 / 0) 100%), radial-gradient(circle at 24% 28%, white 0 2.5%, transparent 4%), radial-gradient(ellipse 60% 30% at 50% 96%, rgb(255 255 255 / 0.28), transparent 70%)",
            } as CSSProperties
          }
        />
      </div>
    </div>
  )
}

const BUMPS = [
  { x: 50, y: 100, delay: 420 },
  { x: 108, y: 90, delay: 640 },
  { x: 84, y: 126, delay: 860 },
  { x: 120, y: 118, delay: 1040 },
  { x: 42, y: 122, delay: 1240 },
  { x: 98, y: 112, delay: 1420 },
  { x: 62, y: 80, delay: 1580 },
]

/** viewBox 0 0 160 150, 184 px wide: the mouth is at (80, 28), 115 px from the top of the box. */
function Pouch({ look }: { look: Look }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const velvet = useSvgId("bag-velvet")
  const edge = useSvgId("bag-edge")
  const rope = useSvgId("bag-rope")
  const twist = useSvgId("bag-twist")
  const bump = useSvgId("bag-bump")
  const shine = useSvgId("bag-shine")
  const pile = useSvgId("bag-pile")
  const body =
    "M54 50 C28 60 12 86 15 112 C18 135 46 145 80 145 C114 145 142 135 145 112 C148 86 132 60 106 50 Z"
  const ruffle =
    "M56 51 C45 46 43 32 53 27 C55 18 67 14 74 20 C78 13 89 13 93 20 C100 14 112 17 113 27 C121 31 117 46 104 51 Z"
  const glow = look.quiet ? lighter(light, 40) : lighter(accent, 45)
  return (
    <svg aria-hidden viewBox="0 0 160 150" className="block w-full" overflow="visible">
      <defs>
        <radialGradient id={velvet} cx="34%" cy="36%" r="78%">
          <stop offset="0" stopColor={mix(light, main, 70)} />
          <stop offset="0.45" stopColor={main} />
          <stop offset="0.8" stopColor={deep} />
          <stop offset="1" stopColor={darker(deep, 35)} />
        </radialGradient>
        <radialGradient id={edge} cx="46%" cy="52%" r="58%">
          <stop offset="0.7" stopColor={darker(deep, 50)} stopOpacity="0" />
          <stop offset="1" stopColor={darker(deep, 50)} stopOpacity="0.5" />
        </radialGradient>
        <linearGradient id={rope} x1="0" y1="44" x2="0" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={lighter(accent, 45)} />
          <stop offset="0.45" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <pattern id={twist} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-50)">
          <rect width="1.4" height="4" fill={darker(accentDeep, 20)} opacity="0.45" />
        </pattern>
        <radialGradient id={bump} cx="40%" cy="38%" r="60%">
          <stop offset="0" stopColor={lighter(light, 40)} stopOpacity="0.7" />
          <stop offset="1" stopColor={lighter(light, 40)} stopOpacity="0" />
        </radialGradient>
        {/* The pile of the velvet: a fine weave, barely there. */}
        <pattern id={pile} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="1" height="3" fill="white" opacity="0.06" />
          <rect x="1.5" width="1" height="3" fill="black" opacity="0.05" />
        </pattern>
        <radialGradient id={shine} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="white" />
          <stop offset="0.4" stopColor={glow} stopOpacity="0.9" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <FloorShadow x={80} y={145} width={130} />
      {/* The ruffle above the cord: pleats gathered in, and the dark mouth. */}
      <g className="bag-ruffle">
        <path d={ruffle} fill={main} />
        <path d={ruffle} fill={`url(#${velvet})`} opacity="0.55" />
        <g fill="none" strokeLinecap="round" stroke={darker(deep, 25)} strokeWidth="1.4" opacity="0.45">
          <path d="M62 31 C63 39 64 45 63 50" />
          <path d="M71 26 C71 36 71 44 70 50" />
          <path d="M89 26 C89 36 89 44 90 50" />
          <path d="M98 31 C97 39 96 45 97 50" />
        </g>
        <path
          d="M53 28 C55 19 67 15 74 21 C78 14 89 14 93 21 C100 15 112 18 113 28"
          fill="none"
          stroke={lighter(light, 30)}
          strokeWidth="1.6"
          opacity="0.55"
        />
      </g>
      <ellipse className="bag-mouth" cx="80" cy="28" rx="18" ry="4.6" fill={darker(deep, 62)} />
      <ellipse className="bag-mouthglow" cx="80" cy="27" rx="22" ry="9" fill={`url(#${shine})`} />
      {/* The body: velvet, its edges falling into shadow, and the light catching its rim. */}
      <path d={body} fill={`url(#${velvet})`} />
      <path d={body} fill={`url(#${edge})`} />
      <path d={body} fill={`url(#${pile})`} />
      <g opacity="0.75">
        <path d="M58 60 C52 76 50 96 56 118 C54 96 58 76 68 60 Z" fill={darker(deep, 30)} opacity="0.4" />
        <path
          d="M102 60 C108 76 110 96 104 118 C106 96 102 76 92 60 Z"
          fill={darker(deep, 30)}
          opacity="0.4"
        />
        <path d="M74 60 C70 78 70 98 74 116 C76 98 76 78 79 60 Z" fill="white" opacity="0.14" />
      </g>
      <path
        d="M50 54 C28 66 16 88 18 110"
        fill="none"
        stroke={lighter(light, 45)}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.16"
      />
      <path
        d="M48 57 C30 68 19 88 20 108"
        fill="none"
        stroke={lighter(light, 50)}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M30 126 C42 138 60 141 80 141"
        stroke="white"
        strokeWidth="2"
        opacity="0.14"
        fill="none"
        strokeLinecap="round"
      />
      {/* Marbles knocking against the velvet from inside. */}
      {BUMPS.map((spot) => (
        <g key={spot.delay} className="bag-bump" style={{ animationDelay: `${spot.delay}ms` }}>
          <ellipse cx={spot.x} cy={spot.y} rx="10" ry="8" fill={`url(#${bump})`} opacity="0.7" />
          <path
            d={`M${spot.x - 9} ${spot.y + 5} Q${spot.x} ${spot.y + 12} ${spot.x + 9} ${spot.y + 5}`}
            fill="none"
            stroke={darker(deep, 45)}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.35"
          />
        </g>
      ))}
      {/* The theme's symbol embroidered in gold inside a stitched ring. */}
      <circle
        cx="80"
        cy="106"
        r="21"
        fill="none"
        stroke={accent}
        strokeWidth="1.3"
        strokeDasharray="0.1 3.6"
        strokeLinecap="round"
        opacity="0.9"
      />
      <MotifAt look={look} x={80} y={106} size={26} fill={`url(#${rope})`} stroke={accentDeep} />
      <path
        d="M70 98 l3 -3"
        stroke="white"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity={look.quiet ? 0.25 : 0.6}
      />
      {look.snowy ? (
        // A fur cuff round the neck in place of the cord.
        <path
          className="bag-cord"
          d="M46 51 C44 43 54 41 58 44 C62 38 72 39 74 43 C78 38 86 38 88 43 C92 38 102 39 104 44 C110 41 118 45 114 52 C116 59 106 61 102 58 C96 63 86 62 82 59 C76 63 66 63 62 59 C56 63 46 61 46 51 Z"
          fill="white"
          stroke={lighter(light, 55)}
          strokeWidth="1.5"
        />
      ) : (
        <g className="bag-cord">
          {/* The cord round the neck, twisted, its knot and two tassels. */}
          <path d="M50 46 Q80 58 110 46 L111 53 Q80 66 49 53 Z" fill={`url(#${rope})`} />
          <path d="M50 46 Q80 58 110 46 L111 53 Q80 66 49 53 Z" fill={`url(#${twist})`} />
          <g className="bag-tassel bag-tassel-l">
            <path d="M78 60 C74 70 70 78 67 88" stroke={`url(#${rope})`} strokeWidth="3" fill="none" />
            <Tassel x={67} look={look} rope={rope} />
          </g>
          <g className="bag-tassel bag-tassel-r">
            <path d="M82 60 C86 70 90 78 93 88" stroke={`url(#${rope})`} strokeWidth="3" fill="none" />
            <Tassel x={93} look={look} rope={rope} />
          </g>
          <circle cx="80" cy="58" r="5.5" fill={`url(#${rope})`} stroke={accentDeep} strokeWidth="1" />
          <circle cx="78.5" cy="56.5" r="1.6" fill="white" opacity="0.7" />
        </g>
      )}
    </svg>
  )
}

function Tassel({ x, look, rope }: { x: number; look: Look; rope: string }) {
  const { accent, accentDeep } = look.colors
  return (
    <>
      <circle cx={x} cy={88} r="3.4" fill={`url(#${rope})`} stroke={accentDeep} strokeWidth="0.8" />
      <path d={`M${x - 4} 91 h8 l2 14 h-12 Z`} fill={accent} />
      <path
        d={`M${x - 3} 93 v11 M${x} 93 v12 M${x + 3} 93 v11`}
        stroke={accentDeep}
        strokeWidth="0.9"
        opacity="0.7"
      />
      <path d={`M${x - 4.4} 92 h8.8`} stroke={lighter(accent, 40)} strokeWidth="1.6" />
    </>
  )
}
