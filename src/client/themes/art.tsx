import { type CSSProperties, type ReactNode, useId } from "react"
import type { Look } from "./types.ts"

/**
 * The drawings shared by every theme: each takes the theme's colours and symbol, so a theme only
 * picks a palette. Drawn with light from the top left: a gradient for the volume, a soft shine,
 * a shadow on the floor. Shapes that move have the class their animation needs in `styles.css`.
 */

/** A mix of two colours, `amount` (0–100) of the first: for shades and lights of a theme colour. */
export function mix(color: string, other: string, amount: number) {
  return `color-mix(in oklab, ${color} ${amount}%, ${other})`
}
/** A lighter or darker shade of a theme colour, for highlights and shadows. */
export const lighter = (color: string, amount = 35) => mix(color, "white", 100 - amount)
export const darker = (color: string, amount = 30) => mix(color, "black", 100 - amount)

/** An id for SVG gradients and clips, unique on the page and safe inside `url(#…)`. */
export function useSvgId(name: string) {
  return `${name}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
}

/** The theme's symbol on its own, as an SVG. */
export function Motif({
  look,
  color,
  stroke,
  className,
  style,
}: {
  look: Look
  color?: string
  stroke?: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg aria-hidden viewBox="-1 -1 22 22" className={className} style={style} overflow="visible">
      <path
        d={look.motif}
        fill={color ?? look.colors.accent}
        stroke={stroke}
        strokeWidth={stroke ? 1 : undefined}
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** The motif inside an SVG drawing, centred on (x, y), `size` wide. */
export function MotifAt({
  look,
  x,
  y,
  size,
  fill,
  stroke,
}: {
  look: Look
  x: number
  y: number
  size: number
  fill: string
  stroke?: string
}) {
  const scale = size / 20
  return (
    <path
      d={look.motif}
      transform={`translate(${x - size / 2} ${y - size / 2}) scale(${scale})`}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? 1.2 / scale : undefined}
      strokeLinejoin="round"
    />
  )
}

export function FloorShadow({ x, y, width }: { x: number; y: number; width: number }) {
  const id = useSvgId("floor")
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#0f172a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={width / 2} ry={width / 12} fill={`url(#${id})`} />
    </>
  )
}

/** A shiny sphere in CSS: the bag's marble, a coin's glow, a bauble. */
export function sphere(color: string): string {
  return `radial-gradient(circle at 32% 26%, white 0 6%, ${lighter(color, 45)} 14%, ${color} 48%, ${darker(color, 35)} 100%)`
}

// ---- a velvet pouch, tied at the neck --------------------------------------------------------------

/** viewBox 0 0 160 150. The marble rises from its mouth, around (80, 34). */
export function Pouch({ look, className }: { look: Look; className?: string }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const velvet = useSvgId("velvet")
  const rope = useSvgId("rope")
  return (
    <svg aria-hidden viewBox="0 0 160 150" className={className} overflow="visible">
      <defs>
        <radialGradient id={velvet} cx="36%" cy="38%" r="75%">
          <stop offset="0" stopColor={lighter(light, 10)} />
          <stop offset="0.45" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 25)} />
        </radialGradient>
        <linearGradient id={rope} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(accent, 40)} />
          <stop offset="0.5" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
      </defs>
      <FloorShadow x={80} y={143} width={118} />
      {/* The ruffle above the rope, and the dark mouth the marble comes out of. */}
      <path
        d="M54 48 C44 40 46 26 58 27 C60 18 74 16 80 23 C86 16 100 18 102 27 C114 26 116 40 106 48 Z"
        fill={main}
      />
      <path
        d="M54 48 C44 40 46 26 58 27 C60 18 74 16 80 23 C86 16 100 18 102 27 C114 26 116 40 106 48 Z"
        fill="white"
        opacity="0.12"
      />
      <ellipse cx="80" cy="31" rx="19" ry="5.5" fill={darker(deep, 55)} />
      <path
        d="M62 30 C64 38 66 44 64 48 M98 30 C96 38 94 44 96 48"
        stroke={darker(deep, 20)}
        strokeWidth="1.6"
        opacity="0.5"
        fill="none"
      />
      {/* The body, full and round. */}
      <path
        d="M52 50 C26 62 13 88 16 112 C19 134 46 143 80 143 C114 143 141 134 144 112 C147 88 134 62 108 50 Z"
        fill={`url(#${velvet})`}
      />
      {/* Folds from the neck, and the soft shine of velvet. */}
      <g fill="none" stroke={darker(deep, 35)} strokeWidth="2.4" strokeLinecap="round" opacity="0.35">
        <path d="M62 56 C54 72 50 90 54 106" />
        <path d="M98 56 C106 72 110 90 106 106" />
        <path d="M80 58 C79 70 79 78 80 86" />
      </g>
      <ellipse cx="48" cy="92" rx="9" ry="22" fill="white" opacity="0.16" transform="rotate(18 48 92)" />
      <path
        d="M30 120 C40 134 60 139 80 139"
        stroke="white"
        strokeWidth="2"
        opacity="0.12"
        fill="none"
        strokeLinecap="round"
      />
      {look.snowy ? (
        // A fur cuff in place of the ruffle's lower edge.
        <path
          d="M46 50 C44 42 54 40 58 43 C62 37 72 38 74 42 C78 37 86 37 88 42 C92 37 102 38 104 43 C110 40 118 44 114 51 C116 58 106 60 102 57 C96 62 86 61 82 58 C76 62 66 62 62 58 C56 62 46 60 46 50 Z"
          fill="white"
          stroke={lighter(light, 55)}
          strokeWidth="1.5"
        />
      ) : (
        <>
          {/* The rope round the neck, its knot and two tassels. */}
          <path d="M50 46 Q80 58 110 46 L111 53 Q80 66 49 53 Z" fill={`url(#${rope})`} />
          <path
            d="M80 60 C76 72 70 80 66 90 M80 60 C84 72 90 80 94 90"
            stroke={`url(#${rope})`}
            strokeWidth="3.2"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M62 88 h8 l-1 12 h-6 Z M90 88 h8 l-1 12 h-6 Z" fill={accentDeep} />
          <path d="M62 88 h8 v3 h-8 Z M90 88 h8 v3 h-8 Z" fill={lighter(accent, 30)} />
        </>
      )}
      <circle cx="80" cy="58" r="5.5" fill={`url(#${rope})`} stroke={accentDeep} strokeWidth="1" />
      {/* The theme's symbol, embroidered in gold. */}
      <MotifAt look={look} x={80} y={110} size={26} fill={`url(#${rope})`} stroke={accentDeep} />
    </svg>
  )
}

// ---- a potion flask --------------------------------------------------------------------------------

const FLASK_BUBBLES = [
  { x: 64, r: 4, delay: 0 },
  { x: 78, r: 3, delay: 400 },
  { x: 90, r: 5, delay: 750 },
  { x: 70, r: 2.5, delay: 1100 },
  { x: 98, r: 3, delay: 550 },
]

/** viewBox 0 0 160 180: a round flask with a long neck and a cork, its potion glowing. */
export function Flask({ look, className }: { look: Look; className?: string }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const glass = useSvgId("glass")
  const potion = useSvgId("potion")
  const inside = useSvgId("inside")
  const cork = useSvgId("cork")
  const body =
    "M69 26 V62 C45 71 29 93 29 118 C29 146 52 169 80 169 C108 169 131 146 131 118 C131 93 115 71 91 62 V26 Z"
  return (
    <svg aria-hidden viewBox="0 0 160 180" className={className} overflow="visible">
      <defs>
        <linearGradient id={glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.75" />
          <stop offset="1" stopColor={lighter(light, 60)} stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={potion} cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor={lighter(light, 45)} />
          <stop offset="0.5" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 20)} />
        </radialGradient>
        <linearGradient id={cork} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a2b" />
          <stop offset="0.5" stopColor="#c48a4f" />
          <stop offset="1" stopColor="#7a4d22" />
        </linearGradient>
        <clipPath id={inside}>
          <path d={body} />
        </clipPath>
      </defs>
      <FloorShadow x={80} y={171} width={104} />
      {/* Glow of the potion through the glass. */}
      <circle cx="80" cy="128" r="46" fill={light} opacity="0.35" className="magic-liquid" />
      <path d={body} fill={`url(#${glass})`} />
      <g clipPath={`url(#${inside})`}>
        {/* The potion, its surface waving, and the bubbles rising through it. */}
        <path
          d="M20 108 C40 100 60 116 80 108 C100 100 120 116 140 108 V180 H20 Z"
          fill={`url(#${potion})`}
          className="magic-wave"
        />
        <ellipse cx="80" cy="110" rx="50" ry="5" fill="white" opacity="0.25" className="magic-wave" />
        {FLASK_BUBBLES.map((bubble) => (
          <circle
            key={bubble.x}
            cx={bubble.x}
            cy="156"
            r={bubble.r}
            fill="white"
            opacity="0.75"
            className="magic-bubble"
            style={{ animationDelay: `${bubble.delay}ms` }}
          />
        ))}
      </g>
      {/* The glass's edge and its shine. */}
      <path d={body} fill="none" stroke="white" strokeWidth="3" opacity="0.95" />
      <path d={body} fill="none" stroke={darker(deep, 10)} strokeWidth="1.2" opacity="0.35" />
      <path
        d="M45 104 C41 120 45 138 57 150"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <circle cx="60" cy="90" r="3" fill="white" opacity="0.8" />
      <path d="M73 32 V58" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      {/* The lip of the neck and the cork. */}
      <rect
        x="64"
        y="22"
        width="32"
        height="8"
        rx="4"
        fill="white"
        stroke={darker(deep, 10)}
        strokeOpacity="0.3"
      />
      <path d="M68 6 h24 l-2 18 h-20 Z" fill={`url(#${cork})`} />
      <path
        d="M72 11 h4 M83 9 h3 M76 17 h5"
        stroke="#5e3a17"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.6"
      />
      {/* A little tag on a string, with the theme's symbol. */}
      <path d="M91 34 C100 36 106 40 108 48" stroke={accentDeep} strokeWidth="1.2" fill="none" />
      <g transform="rotate(14 112 58)">
        <rect
          x="100"
          y="46"
          width="24"
          height="24"
          rx="4"
          fill="#fffaf0"
          stroke={accentDeep}
          strokeWidth="1.2"
        />
        <MotifAt look={look} x={112} y={58} size={14} fill={accent} stroke={accentDeep} />
      </g>
      {look.snowy && <path d="M66 7 C70 1 90 1 94 7 C90 9 70 9 66 7 Z" fill="white" />}
    </svg>
  )
}

// ---- cards --------------------------------------------------------------------------------------

/** The motif repeated, as a CSS background tile. */
function motifTile(look: Look, color: string, size: number) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-6 -6 32 32'><path d='${look.motif}' fill='${color}'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") center / ${size}px ${size}px`
}

/** The back of a card: the theme's colour, a gold frame, the motif repeated. */
export function cardBack(look: Look): CSSProperties {
  const { main, deep, accent } = look.colors
  return {
    background: `${motifTile(look, "rgba(255,255,255,0.16)", 22)}, radial-gradient(circle at 30% 20%, ${lighter(main, 25)}, ${main} 45%, ${darker(deep, 20)})`,
    border: "3px solid white",
    boxShadow: `inset 0 0 0 3px ${main}, inset 0 0 0 4.5px ${accent}, 0 12px 22px -12px rgb(15 23 42 / 0.55)`,
  }
}

/** The face of the magic card: warm paper, a gold edge glowing, the motif in two corners. */
export function CardFace({ look, children }: { look: Look; children: ReactNode }) {
  const { accent, accentDeep, ink } = look.colors
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center rounded-xl px-1.5 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]"
      style={{
        background: "linear-gradient(160deg, #fffdf7, #fff3d6)",
        border: `3px solid ${accent}`,
        boxShadow: `inset 0 0 0 2px white, inset 0 0 0 3.5px ${accentDeep}, 0 0 34px ${mix(accent, "transparent", 80)}`,
        color: ink,
      }}
    >
      <Motif look={look} className="absolute top-2 left-2 size-3.5" stroke={accentDeep} />
      <Motif look={look} className="absolute right-2 bottom-2 size-3.5 rotate-180" stroke={accentDeep} />
      {children}
    </div>
  )
}

// ---- a ballot box --------------------------------------------------------------------------------

/**
 * viewBox 0 -24 120 124: a box seen a little from above, its slot on top at about (60, 43).
 * `children` falls in: draw it above y = 0 and give it the `sent-drop` class.
 */
export function BallotBox({ look, children }: { look: Look; children?: ReactNode }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const front = useSvgId("front")
  const clip = useSvgId("slot")
  return (
    <>
      <defs>
        <linearGradient id={front} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={lighter(main, 15)} />
          <stop offset="1" stopColor={darker(deep, 15)} />
        </linearGradient>
        <clipPath id={clip}>
          <rect x="-20" y="-60" width="160" height="104" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>{children}</g>
      <g className="sent-bump" style={{ transformOrigin: "60px 96px" }}>
        <FloorShadow x={60} y={96} width={92} />
        {/* Top, side and front. */}
        <path d="M20 52 L34 38 H100 L86 52 Z" fill={lighter(light, 25)} />
        <path d="M86 52 L100 38 V82 L86 96 Z" fill={darker(deep, 30)} />
        <rect x="20" y="52" width="66" height="44" rx="3" fill={`url(#${front})`} />
        <path d="M22 54 H84" stroke="white" strokeWidth="1.5" opacity="0.35" />
        {/* The slot. */}
        <path d="M44 47 L50 41 H78 L72 47 Z" fill={darker(deep, 55)} />
        <path d="M44 47 L72 47" stroke="white" strokeWidth="1" opacity="0.5" />
        {/* A gold seal with the theme's symbol. */}
        <circle cx="53" cy="74" r="12" fill={accent} stroke={accentDeep} strokeWidth="1.5" />
        <circle cx="53" cy="74" r="9" fill="none" stroke="white" strokeWidth="1" opacity="0.6" />
        <MotifAt look={look} x={53} y={74} size={12} fill="white" />
        {look.snowy && (
          <path
            d="M18 53 C18 46 26 44 30 46 C32 38 44 37 48 41 C54 35 66 35 70 40 C76 35 88 36 90 42 C96 36 104 40 101 46 L86 54 C80 51 74 55 68 52 C60 56 50 52 44 55 C36 52 28 56 18 53 Z"
            fill="white"
            stroke={lighter(light, 60)}
            strokeWidth="1"
          />
        )}
      </g>
    </>
  )
}

/** A folded ballot with a tick, to fall in the box: draw it above the box (around y −10). */
export function Ballot({ look }: { look: Look }) {
  return (
    <g className="sent-drop">
      <rect
        x="47"
        y="-6"
        width="26"
        height="34"
        rx="2.5"
        fill="white"
        stroke={look.colors.light}
        strokeWidth="1.5"
      />
      <path d="M47 11 H73" stroke={look.colors.light} strokeWidth="1" strokeDasharray="2 2" />
      <path
        d="M52 0 h14 M52 5 h9"
        stroke={lighter(look.colors.light, 40)}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M53 19 l4 4 l8 -8"
        stroke={look.colors.deep}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  )
}

// ---- a piggy bank --------------------------------------------------------------------------------

/**
 * viewBox 0 -24 120 124: a round piggy bank in the theme's colour, wearing the theme's hat; its
 * slot on the back at about (56, 41). `children` (coins) fall in from above.
 */
export function Piggy({ look, children }: { look: Look; children?: ReactNode }) {
  const { main, deep, light } = look.colors
  const skin = useSvgId("skin")
  const clip = useSvgId("piggy")
  const Topper = look.Topper
  return (
    <>
      <defs>
        <radialGradient id={skin} cx="38%" cy="32%" r="78%">
          <stop offset="0" stopColor={lighter(light, 35)} />
          <stop offset="0.5" stopColor={light} />
          <stop offset="1" stopColor={main} />
        </radialGradient>
        <clipPath id={clip}>
          <rect x="-20" y="-60" width="160" height="102" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>{children}</g>
      <g className="sent-bump" style={{ transformOrigin: "60px 94px" }}>
        <FloorShadow x={58} y={95} width={84} />
        {/* Legs behind, the tail, the body, then legs in front. */}
        <rect x="40" y="76" width="11" height="17" rx="4" fill={main} />
        <rect x="72" y="76" width="11" height="17" rx="4" fill={main} />
        <path
          d="M24 62 C16 62 14 54 19 52 C24 50 25 57 20 58"
          stroke={main}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <ellipse cx="56" cy="64" rx="34" ry="26" fill={`url(#${skin})`} />
        <ellipse cx="48" cy="54" rx="16" ry="7" fill="white" opacity="0.3" transform="rotate(-12 48 54)" />
        <rect x="32" y="78" width="11" height="16" rx="4" fill={darker(main, 8)} />
        <rect x="64" y="78" width="11" height="16" rx="4" fill={darker(main, 8)} />
        <path d="M32 90 h11 M64 90 h11" stroke={darker(deep, 25)} strokeWidth="2" opacity="0.4" />
        {/* The ear, folded forward. */}
        <path d="M72 42 C74 30 82 28 88 34 C86 42 80 46 74 46 Z" fill={main} />
        <path d="M75 42 C77 34 82 32 85 35 C83 40 80 43 76 44 Z" fill={mix(main, "#ff8fab", 60)} />
        {/* The snout, the eye, a blush. */}
        <ellipse cx="90" cy="66" rx="8" ry="9.5" fill={lighter(light, 15)} stroke={main} strokeWidth="1.5" />
        <ellipse cx="88" cy="63" rx="1.6" ry="2.4" fill={darker(deep, 40)} />
        <ellipse cx="92.5" cy="63" rx="1.6" ry="2.4" fill={darker(deep, 40)} />
        <circle cx="77" cy="56" r="3" fill={darker(deep, 60)} />
        <circle cx="78" cy="55" r="1" fill="white" />
        <ellipse cx="78" cy="68" rx="5" ry="3" fill="#ff6b8b" opacity="0.28" />
        {/* The slot for the coins. */}
        <path
          d="M44 41.5 Q56 38.5 68 41.5"
          stroke={darker(deep, 50)}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        {Topper && (
          <g transform="translate(80 37) rotate(14)">
            <Topper />
          </g>
        )}
      </g>
    </>
  )
}

/** A gold coin with a €, falling into the piggy bank (delay in ms). */
export function Coin({ delay }: { delay: number }) {
  return (
    <g className="sent-coin" style={{ animationDelay: `${delay}ms` }}>
      <g className="sent-coin-spin" style={{ transformOrigin: "56px 8px", animationDelay: `${delay}ms` }}>
        <circle cx="56" cy="8" r="11" fill="#f5b400" />
        <circle cx="56" cy="8" r="11" fill="none" stroke="#b46a00" strokeWidth="1.5" />
        <circle cx="56" cy="8" r="8" fill="#ffd34d" stroke="#e0a000" strokeWidth="1" />
        <text x="56" y="12.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#9a5800">
          €
        </text>
        <path
          d="M49 3 A9 9 0 0 1 56 -1"
          stroke="white"
          strokeWidth="1.6"
          fill="none"
          opacity="0.8"
          strokeLinecap="round"
        />
      </g>
    </g>
  )
}

// ---- a present with a padlock -------------------------------------------------------------------

/** viewBox 0 0 120 120: a wrapped present in the theme's colour, locked with a gold padlock. */
export function LockedGift({ look, className }: { look: Look; className?: string }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const paper = useSvgId("paper")
  const ribbon = useSvgId("ribbon")
  const lock = useSvgId("lock")
  return (
    <svg aria-hidden viewBox="0 0 120 120" className={className} overflow="visible">
      <defs>
        <linearGradient id={paper} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lighter(light, 10)} />
          <stop offset="0.5" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 15)} />
        </linearGradient>
        <linearGradient id={ribbon} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={accentDeep} />
          <stop offset="0.45" stopColor={lighter(accent, 35)} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <linearGradient id={lock} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(accent, 40)} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
      </defs>
      <FloorShadow x={60} y={112} width={96} />
      <rect x="20" y="52" width="80" height="58" rx="5" fill={`url(#${paper})`} />
      <rect x="20" y="52" width="80" height="9" fill="black" opacity="0.12" />
      <rect x="53" y="52" width="14" height="58" fill={`url(#${ribbon})`} />
      <rect x="14" y="38" width="92" height="17" rx="4" fill={`url(#${paper})`} />
      <rect x="14" y="38" width="92" height="5" rx="2.5" fill="white" opacity="0.2" />
      <rect x="53" y="38" width="14" height="17" fill={`url(#${ribbon})`} />
      {/* The bow: two loops, two tails, a knot. */}
      <path d="M60 38 C48 16 26 22 36 34 C41 39 52 39 60 38 Z" fill={`url(#${ribbon})`} />
      <path d="M60 38 C72 16 94 22 84 34 C79 39 68 39 60 38 Z" fill={`url(#${ribbon})`} />
      <path
        d="M44 30 C48 28 54 32 58 36 M76 30 C72 28 66 32 62 36"
        stroke={accentDeep}
        strokeWidth="1.2"
        fill="none"
        opacity="0.6"
      />
      <ellipse cx="60" cy="38" rx="7" ry="6" fill={accentDeep} />
      <ellipse cx="58.5" cy="36.5" rx="2.5" ry="1.8" fill="white" opacity="0.5" />
      {look.snowy && (
        <path
          d="M14 42 C14 34 26 34 30 37 C36 31 48 33 50 37 L50 42 Z M70 37 C74 32 86 32 90 36 C96 33 106 35 106 42 L70 42 Z"
          fill="white"
        />
      )}
      {/* The padlock, hanging off the ribbon. */}
      <g className="animate-lock-click" style={{ transformOrigin: "86px 72px" }}>
        <path
          d="M78 76 V68 C78 60 94 60 94 68 V76"
          stroke={darker(accentDeep, 15)}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <rect
          x="72"
          y="74"
          width="28"
          height="24"
          rx="5"
          fill={`url(#${lock})`}
          stroke={accentDeep}
          strokeWidth="1.2"
        />
        <rect x="75" y="76.5" width="22" height="4" rx="2" fill="white" opacity="0.35" />
        <circle cx="86" cy="85" r="3" fill={darker(accentDeep, 40)} />
        <path d="M86 86 V92" stroke={darker(accentDeep, 40)} strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}

// ---- a crown -------------------------------------------------------------------------------------

/** viewBox 0 0 40 32: a gold crown with jewels in the theme's colour. */
export function Crown({ look, className, style }: { look: Look; className?: string; style?: CSSProperties }) {
  const { accent, accentDeep, light, main } = look.colors
  const gold = useSvgId("gold")
  return (
    <svg aria-hidden viewBox="0 0 40 32" className={className} style={style} overflow="visible">
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(accent, 45)} />
          <stop offset="0.55" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
      </defs>
      <path
        d="M5 25 L2 8 L12 15 L20 3 L28 15 L38 8 L35 25 Z"
        fill={`url(#${gold})`}
        stroke={accentDeep}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <rect
        x="4.5"
        y="24"
        width="31"
        height="6"
        rx="2"
        fill={`url(#${gold})`}
        stroke={accentDeep}
        strokeWidth="1"
      />
      <circle cx="2" cy="8" r="2.2" fill={`url(#${gold})`} stroke={accentDeep} strokeWidth="0.8" />
      <circle cx="38" cy="8" r="2.2" fill={`url(#${gold})`} stroke={accentDeep} strokeWidth="0.8" />
      <circle cx="20" cy="3" r="2.4" fill={`url(#${gold})`} stroke={accentDeep} strokeWidth="0.8" />
      <circle cx="12" cy="27" r="1.8" fill={main} />
      <circle cx="28" cy="27" r="1.8" fill={main} />
      <circle cx="20" cy="27" r="2.2" fill={light} stroke="white" strokeWidth="0.6" />
      <MotifAt look={look} x={20} y={17} size={8} fill={light} stroke="white" />
      <path d="M7 22 L5 11" stroke="white" strokeWidth="1.2" opacity="0.6" strokeLinecap="round" />
    </svg>
  )
}

// ---- the wheel's pointer and hub -----------------------------------------------------------------

/** viewBox 0 0 28 36: a pin pointing down, with the theme's symbol on its head. */
export function Pin({ look, className }: { look: Look; className?: string }) {
  const { accent, accentDeep } = look.colors
  const metal = useSvgId("pin")
  return (
    <svg aria-hidden viewBox="0 0 28 36" className={className} overflow="visible">
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lighter(accent, 45)} />
          <stop offset="0.5" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
      </defs>
      <path
        d="M14 35 L4.5 19 A11 11 0 1 1 23.5 19 Z"
        fill={`url(#${metal})`}
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <MotifAt look={look} x={14} y={13} size={11} fill="white" />
    </svg>
  )
}

/** The wheel's hub, drawn in the wheel's own coordinates (centre 0, 0). */
export function Hub({ look }: { look: Look }) {
  const { accent, accentDeep, main, light } = look.colors
  const cap = useSvgId("hub")
  return (
    <g>
      <defs>
        <radialGradient id={cap} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={lighter(light, 40)} />
          <stop offset="0.6" stopColor={main} />
          <stop offset="1" stopColor={darker(main, 30)} />
        </radialGradient>
      </defs>
      <circle r="19" fill="black" opacity="0.15" cy="2" />
      <circle r="18" fill={accent} stroke={accentDeep} strokeWidth="1" />
      <circle r="14" fill={`url(#${cap})`} />
      <MotifAt look={look} x={0} y={0} size={13} fill="white" />
      <ellipse cx="-5" cy="-7" rx="4" ry="2.2" fill="white" opacity="0.45" transform="rotate(-30 -5 -7)" />
    </g>
  )
}

/** viewBox 0 0 40 48: a padlock, gold with a steel shackle. */
export function Padlock({ look, className }: { look: Look; className?: string }) {
  const { accent, accentDeep } = look.colors
  const body = useSvgId("padlock")
  const steel = useSvgId("steel")
  return (
    <svg aria-hidden viewBox="0 0 40 48" className={className} overflow="visible">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={lighter(accent, 45)} />
          <stop offset="0.5" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <linearGradient id={steel} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#94a3b8" />
          <stop offset="0.45" stopColor="#f1f5f9" />
          <stop offset="1" stopColor="#64748b" />
        </linearGradient>
      </defs>
      <path
        d="M9 22 V14 C9 3 31 3 31 14 V22"
        stroke={`url(#${steel})`}
        strokeWidth="5.5"
        fill="none"
        strokeLinecap="round"
      />
      <rect
        x="3"
        y="20"
        width="34"
        height="26"
        rx="6"
        fill={`url(#${body})`}
        stroke={accentDeep}
        strokeWidth="1"
      />
      <rect x="6" y="22.5" width="28" height="4" rx="2" fill="white" opacity="0.4" />
      <circle cx="20" cy="32" r="3.4" fill={darker(accentDeep, 45)} />
      <path d="M20 33 V40" stroke={darker(accentDeep, 45)} strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
