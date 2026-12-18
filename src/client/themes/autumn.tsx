import type { CSSProperties } from "react"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./autumn.css"

/**
 * Autumn: a soft, misty afternoon with a light drizzle, rolling hills of orange and russet trees,
 * leaves drifting down, chestnuts in their husk and a burgundy umbrella left on the leaves. Amber,
 * russet and burgundy, with old gold as the accent. PoliNetwork is in it too: the tea steams in its
 * blue mug with the logo, some maple leaves have the network for veins, and the umbrella left on
 * the leaves is PoliNetwork's, navy and blue with the logo.
 */

const AUT = {
  skyHigh: "oklch(80% 0.03 62)",
  sky: "oklch(88% 0.035 70)",
  mist: "oklch(94% 0.03 80)",
  hillFar: "oklch(82% 0.045 55)",
  hillMid: "oklch(74% 0.075 52)",
  meadowLight: "oklch(80% 0.1 78)",
  meadow: "oklch(70% 0.11 66)",
  meadowDeep: "oklch(56% 0.1 52)",
  orange: "oklch(70% 0.165 50)",
  russet: "oklch(55% 0.15 36)",
  amber: "oklch(78% 0.15 72)",
  burgundy: "oklch(42% 0.13 16)",
  burgundyLight: "oklch(56% 0.16 18)",
  gold: "oklch(85% 0.135 86)",
  goldDeep: "oklch(68% 0.14 70)",
  bark: "oklch(36% 0.045 42)",
  barkLight: "oklch(52% 0.06 50)",
  cocoa: "oklch(30% 0.06 40)",
  ink: "oklch(38% 0.1 38)",
  cream: "oklch(96% 0.02 80)",
  rain: "oklch(62% 0.03 240)",
  glass: "oklch(84% 0.03 230)",
  wood: "oklch(58% 0.09 55)",
  woodLight: "oklch(72% 0.08 65)",
  woodDeep: "oklch(40% 0.07 45)",
  chestnut: "oklch(42% 0.09 42)",
  chestnutLight: "oklch(62% 0.1 50)",
  husk: "oklch(72% 0.11 100)",
  huskDeep: "oklch(52% 0.09 85)",
  tea: "oklch(58% 0.13 55)",
  teaLight: "oklch(74% 0.13 68)",
}

/** A maple leaf, one clean outline with its stem (viewBox 0 0 20 20). */
const MAPLE = (() => {
  const right: [number, number][] = [
    [11.2, 3.4],
    [12.8, 2.6],
    [12.3, 7.2],
    [14.8, 4.8],
    [15.4, 6.1],
    [18.2, 5.2],
    [17.2, 7.6],
    [18.8, 8.6],
    [14.8, 11.8],
    [15.6, 13.4],
    [12.6, 13.8],
    [12.8, 15.2],
    [10.5, 14.4],
    [10.5, 19.6],
  ]
  const left = right.map(([x, y]) => [r1(20 - x), y] as [number, number]).reverse()
  return `M10 0.5 ${right.map(([x, y]) => `L${x} ${y}`).join(" ")} ${left.map(([x, y]) => `L${x} ${y}`).join(" ")} Z`
})()
/** Veins of the maple leaf, from the stem out to each lobe. */
const MAPLE_VEINS = "M10 15 V2.6 M10 12 L17 6.2 M10 12 L3 6.2 M10 14 L14.6 13 M10 14 L5.4 13"
/** A plain pointed leaf, as of a beech or a birch, and its veins. */
const OVAL = "M10 1.2 C15.6 5 16.4 12 10 18 C3.6 12 4.4 5 10 1.2 Z"
const OVAL_VEINS =
  "M10 2.4 V19.4 M10 7 L13 5.4 M10 7 L7 5.4 M10 10.5 L13.8 8.8 M10 10.5 L6.2 8.8 M10 14 L13 12.6 M10 14 L7 12.6"

/** Deterministic pseudo-random numbers, so the scenery looks scattered but never moves on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

function r1(value: number) {
  return Math.round(value * 10) / 10
}

// ---- leaves ------------------------------------------------------------------------------------

const LEAF_COLORS = [AUT.orange, AUT.russet, AUT.amber, AUT.burgundyLight, AUT.gold]

/**
 * A leaf in its own box 0 0 20 20, lit from the top left, its veins pressed in. With `pn`, a maple
 * leaf whose veins are PoliNetwork's network, the stem running into its lowest node.
 */
function LeafShape({ color, maple, pn = false }: { color: string; maple: boolean; pn?: boolean }) {
  const id = useSvgId("leaf")
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={mix(color, "white", 70)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={mix(color, AUT.cocoa, 70)} />
        </linearGradient>
      </defs>
      <path d={maple || pn ? MAPLE : OVAL} fill={`url(#${id})`} />
      {pn ? (
        <g opacity="0.9">
          <path
            d="M10.3 13.3 L10.4 19.4"
            stroke={mix(color, "white", 22)}
            strokeWidth="0.55"
            strokeLinecap="round"
          />
          <g transform="translate(10 9.5) scale(0.78)">
            <PnNetwork color={mix(color, "white", 22)} nodeScale={0.85} />
          </g>
        </g>
      ) : (
        <path
          d={maple ? MAPLE_VEINS : OVAL_VEINS}
          stroke={mix(color, AUT.cocoa, 45)}
          strokeWidth="0.6"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />
      )}
    </g>
  )
}

function Leaf({ color, maple, pn, size }: { color: string; maple: boolean; pn?: boolean; size: number }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" width={size} height={size} className="block overflow-visible">
      <LeafShape color={color} maple={maple} pn={pn} />
    </svg>
  )
}

function leaves(count: number, salt: number, fall: string, sizes: [number, number, number]) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      left: scatter(i, salt) * 100,
      size: sizes[layer] as number,
      color: LEAF_COLORS[Math.floor(scatter(i, salt + 1) * LEAF_COLORS.length)] as string,
      maple: scatter(i, salt + 2) > 0.45,
      // One leaf in four has PoliNetwork's network for veins (it shows on the bigger ones).
      pn: i % 4 === 2,
      opacity: [0.7, 0.85, 1][layer] as number,
      duration: ([22, 17, 13][layer] as number) + scatter(i, salt + 3) * 6,
      delay: -scatter(i, salt + 4) * 26,
      drift: 30 + scatter(i, salt + 5) * 50,
      spin: 180 + scatter(i, salt + 6) * 360,
      flutter: 1.6 + scatter(i, salt + 7) * 1.4,
      fall,
    }
  })
}

const SCENE_LEAVES = leaves(12, 11, "calc(100svh + 3rem)", [14, 19, 26])
const BOX_LEAVES = leaves(10, 29, "18rem", [11, 14, 17])

/** Leaves drifting down: each swings from side to side as it falls, turning over. */
function Leaffall({ items }: { items: ReturnType<typeof leaves> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((leaf) => (
        <span
          key={leaf.left}
          className="autumn-fall absolute -top-8 block"
          style={
            {
              left: `${leaf.left}%`,
              opacity: leaf.opacity,
              animationDuration: `${leaf.duration}s`,
              animationDelay: `${leaf.delay}s`,
              "--drift": `${leaf.drift}px`,
              "--spin": `${leaf.spin}deg`,
              "--fall": leaf.fall,
            } as CSSProperties
          }
        >
          <span className="autumn-flutter block" style={{ animationDuration: `${leaf.flutter}s` }}>
            <Leaf color={leaf.color} maple={leaf.maple} pn={leaf.pn} size={leaf.size} />
          </span>
        </span>
      ))}
    </div>
  )
}

/** Light drizzle: thin slanted streaks. */
const DROPS = Array.from({ length: 16 }, (_, i) => ({
  left: scatter(i, 51) * 110,
  height: 14 + scatter(i, 52) * 14,
  duration: 0.9 + scatter(i, 53) * 0.6,
  delay: -scatter(i, 54) * 2,
  opacity: 0.25 + scatter(i, 55) * 0.25,
}))

function Drizzle() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {DROPS.map((drop) => (
        <span
          key={drop.left}
          className="autumn-rain absolute -top-8 block w-px"
          style={{
            left: `${drop.left}%`,
            height: drop.height,
            opacity: drop.opacity,
            background: `linear-gradient(to bottom, transparent, ${AUT.rain})`,
            animationDuration: `${drop.duration}s`,
            animationDelay: `${drop.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

// ---- a tree ------------------------------------------------------------------------------------

/**
 * A mass of foliage: a ring of points round an ellipse joined by arcs that bulge outwards, so the
 * outline is a soft scalloped cloud of leaves.
 */
function foliage(cx: number, cy: number, rx: number, ry: number, bumps: number, salt: number) {
  const points = Array.from({ length: bumps }, (_, k) => {
    const a = ((k + (scatter(k, salt) - 0.5) * 0.35) / bumps) * Math.PI * 2 - Math.PI / 2
    const f = 1 + (scatter(k, salt + 1) - 0.5) * 0.14
    return [cx + rx * f * Math.cos(a), cy + ry * f * Math.sin(a)] as const
  })
  let d = `M${r1(points[0]?.[0] ?? cx)} ${r1(points[0]?.[1] ?? cy)}`
  points.forEach((_, k) => {
    const [x0, y0] = points[k] as readonly [number, number]
    const [x1, y1] = points[(k + 1) % bumps] as readonly [number, number]
    const r = Math.hypot(x1 - x0, y1 - y0) * (0.56 + scatter(k, salt + 2) * 0.12)
    d += ` A${r1(r)} ${r1(r)} 0 0 1 ${r1(x1)} ${r1(y1)}`
  })
  return `${d} Z`
}

const CROWN = foliage(40, 40, 29, 30, 11, 3)
const CROWN_LIGHT = foliage(33, 30, 15, 12, 7, 5)
const CROWN_GLINT = foliage(51, 35, 9, 7, 6, 7)
const CROWN_LOW = foliage(42, 55, 18, 8, 7, 9)
const FLECKS = Array.from({ length: 9 }, (_, i) => ({
  x: r1(20 + scatter(i, 13) * 40),
  y: r1(18 + scatter(i, 14) * 40),
  turn: Math.round(scatter(i, 15) * 180),
}))

/** A round autumn tree, viewBox 0 0 80 100, standing at (40, 100); `far` fades it into the mist. */
function Tree({ color, far = 0 }: { color: string; far?: number }) {
  const id = useSvgId("tree")
  const fade = (value: string) => (far ? mix(value, AUT.mist, 100 - far) : value)
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-b`} cx="0.36" cy="0.28" r="0.8">
          <stop offset="0" stopColor={fade(mix(color, "white", 80))} />
          <stop offset="0.5" stopColor={fade(color)} />
          <stop offset="1" stopColor={fade(mix(color, AUT.cocoa, 62))} />
        </radialGradient>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={fade(mix(color, "white", 55))} />
          <stop offset="1" stopColor={fade(mix(color, "white", 85))} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={fade(AUT.barkLight)} />
          <stop offset="1" stopColor={fade(AUT.bark)} />
        </linearGradient>
        <clipPath id={`${id}-c`}>
          <path d={CROWN} />
        </clipPath>
      </defs>
      <path
        d="M37 100 C38 88 38 76 37.5 64 L32 55 L34 54 L39 60 L39.6 48 L42.4 48 L42.6 58 L47 52 L48.6 53.4 L43.4 64 C43 76 43 88 44 100 Z"
        fill={`url(#${id}-t)`}
      />
      <path d={CROWN} fill={`url(#${id}-b)`} />
      <g clipPath={`url(#${id}-c)`}>
        {/* The underside in shade, the trunk's shadow on the leaves, then the lit masses. */}
        <ellipse cx="44" cy="66" rx="36" ry="14" fill={fade(mix(color, AUT.cocoa, 45))} opacity="0.55" />
        <path d={CROWN_LOW} fill={fade(color)} opacity="0.55" />
        <path d={CROWN_LIGHT} fill={`url(#${id}-l)`} />
        <path d={CROWN_GLINT} fill={`url(#${id}-l)`} opacity="0.7" />
        {FLECKS.map((fleck) => (
          <ellipse
            key={`${fleck.x}-${fleck.y}`}
            cx={fleck.x}
            cy={fleck.y}
            rx="1.6"
            ry="0.9"
            fill={fade(mix(color, "white", 50))}
            opacity="0.7"
            transform={`rotate(${fleck.turn} ${fleck.x} ${fleck.y})`}
          />
        ))}
      </g>
    </g>
  )
}

// ---- an umbrella, chestnuts ---------------------------------------------------------------------

/** Rib tips round the rim; between them the cloth arches up, as on a rain umbrella. */
const RIBS = 6
const tipX = (i: number) => 60 - 54 * Math.cos((Math.PI * i) / RIBS)
const tipY = (i: number) => 52 + 4 * Math.sin((Math.PI * i) / RIBS)
const ribCtrl = (i: number) => `${r1(60 + (tipX(i) - 60) * 0.9)} 16`
const arch = (i: number) => {
  const x = (tipX(i) + tipX(i + 1)) / 2
  const y = (tipY(i) + tipY(i + 1)) / 2 - (2 + 0.12 * (tipX(i + 1) - tipX(i)))
  return `Q${r1(x)} ${r1(y)} ${r1(tipX(i + 1))} ${r1(tipY(i + 1))}`
}
const UMBRELLA_PANELS = Array.from(
  { length: RIBS },
  (_, i) => `M60 12 Q${ribCtrl(i)} ${r1(tipX(i))} ${r1(tipY(i))} ${arch(i)} Q${ribCtrl(i + 1)} 60 12 Z`,
)
const UMBRELLA = `M60 12 Q${ribCtrl(0)} 6 52 ${Array.from({ length: RIBS }, (_, i) => arch(i)).join(" ")} Q${ribCtrl(RIBS)} 60 12 Z`

const TIPS = Array.from({ length: RIBS + 1 }, (_, i) => [r1(tipX(i)), r1(tipY(i))] as const)

/**
 * A rain umbrella, viewBox 0 0 120 110, its J handle at the bottom: burgundy, or PoliNetwork's in
 * navy and blue with the logo on the panel right of the middle.
 */
function Umbrella({ pn = false }: { pn?: boolean }) {
  const id = useSvgId("brolly")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-v`} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor="white" stopOpacity="0.3" />
          <stop offset="0.4" stopColor="white" stopOpacity="0" />
          <stop offset="0.7" stopColor={AUT.cocoa} stopOpacity="0" />
          <stop offset="1" stopColor={AUT.cocoa} stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id={`${id}-h`}>
          <stop offset="0" stopColor="white" stopOpacity="0.5" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={AUT.woodLight} />
          <stop offset="1" stopColor={AUT.woodDeep} />
        </linearGradient>
        <clipPath id={`${id}-c`}>
          <path d={UMBRELLA} />
        </clipPath>
      </defs>
      <path d="M60 50 V96" stroke={AUT.cocoa} strokeWidth="2.2" />
      <path
        d="M60 94 V100 C60 108 72 108 72 100"
        stroke={`url(#${id}-w)`}
        strokeWidth="4.4"
        strokeLinecap="round"
        fill="none"
      />
      {UMBRELLA_PANELS.map((d, i) => (
        <path
          key={d}
          d={d}
          fill={pn ? (i % 2 ? PN.blue : PN.navy) : i % 2 ? AUT.burgundyLight : AUT.burgundy}
        />
      ))}
      <g clipPath={`url(#${id}-c)`}>
        {pn && (
          <g transform="translate(71.5 36) rotate(8) scale(0.92 1)">
            <PnLogo size={16} rim={null} />
          </g>
        )}
        <rect x="0" y="8" width="120" height="50" fill={`url(#${id}-v)`} />
        <ellipse cx="38" cy="26" rx="20" ry="7" fill={`url(#${id}-h)`} transform="rotate(-22 38 26)" />
      </g>
      {/* Raindrops beading on the cloth. */}
      {[
        [34, 32],
        [70, 24],
        [84, 40],
        [50, 44],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="1.3" fill="white" opacity="0.45" />
          <circle cx={(x as number) - 0.4} cy={(y as number) - 0.4} r="0.5" fill="white" />
        </g>
      ))}
      <path d="M60 12 V5" stroke={AUT.cocoa} strokeWidth="1.8" strokeLinecap="round" />
      {TIPS.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.2" fill={AUT.cocoa} />
      ))}
    </g>
  )
}

/** A glossy chestnut centred on (0, 0), about 15 wide, its pale scar at the bottom. */
function Chestnut({ turn = 0 }: { turn?: number }) {
  const id = useSvgId("chestnut")
  return (
    <g transform={`rotate(${turn})`}>
      <defs>
        <radialGradient id={`${id}-v`} cx="0.36" cy="0.28" r="0.8">
          <stop offset="0" stopColor={AUT.chestnutLight} />
          <stop offset="0.5" stopColor={AUT.chestnut} />
          <stop offset="1" stopColor={AUT.cocoa} />
        </radialGradient>
        <clipPath id={`${id}-c`}>
          <path d="M0 -7.4 C5.4 -7.4 8.2 -3 7.4 2 C6.6 6 3.4 7.4 0 7.4 C-3.4 7.4 -6.6 6 -7.4 2 C-8.2 -3 -5.4 -7.4 0 -7.4 Z" />
        </clipPath>
      </defs>
      <path
        d="M0 -7.4 C5.4 -7.4 8.2 -3 7.4 2 C6.6 6 3.4 7.4 0 7.4 C-3.4 7.4 -6.6 6 -7.4 2 C-8.2 -3 -5.4 -7.4 0 -7.4 Z"
        fill={`url(#${id}-v)`}
      />
      <g clipPath={`url(#${id}-c)`}>
        <ellipse cx="0" cy="6.4" rx="7.4" ry="3" fill={mix(AUT.woodLight, AUT.cream, 50)} />
        <path
          d="M-6 5.6 C-2 4.4 2 4.4 6 5.6"
          stroke={AUT.woodDeep}
          strokeWidth="0.5"
          fill="none"
          opacity="0.5"
        />
        <path
          d="M-3 -6 C-4 -2 -4 2 -3.4 4 M2.4 -6.4 C3.6 -2 3.8 1 3.2 4"
          stroke={AUT.cocoa}
          strokeWidth="0.5"
          opacity="0.35"
          fill="none"
        />
      </g>
      <path d="M-1 -7.2 L0 -9.6 L1 -7.2 Z" fill={AUT.woodLight} />
      <path
        d="M-4.4 -4 C-3.4 -5.8 -1.6 -6.6 0.2 -6.6"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.55"
        fill="none"
      />
    </g>
  )
}

/** Spines of the husk: little tapered thorns standing out round the bowl, and along its back rim. */
const SPINES = (() => {
  const thorns: string[] = []
  const thorn = (x: number, y: number, a: number, len: number) => {
    const [c, s] = [Math.cos(a), Math.sin(a)]
    return `M${r1(x - s * 0.9)} ${r1(y + c * 0.9)} L${r1(x + c * len)} ${r1(y + s * len)} L${r1(x + s * 0.9)} ${r1(y - c * 0.9)} Z`
  }
  for (let i = 0; i < 15; i++) {
    const a = (Math.PI * (i + 0.5)) / 15
    thorns.push(
      thorn(13 * Math.cos(a), 10 * Math.sin(a), a + (scatter(i, 61) - 0.5) * 0.4, 3 + scatter(i, 62) * 1.6),
    )
  }
  return thorns.join(" ")
})()
const BACK_SPINES = Array.from({ length: 9 }, (_, i) => {
  const x = -11 + i * 2.75
  const a = -Math.PI / 2 + (x / 13) * 0.9
  const [c, s] = [Math.cos(a), Math.sin(a)]
  const len = 2.6 + scatter(i, 63) * 1.4
  const y = -2.6 * Math.sqrt(Math.max(0, 1 - (x / 13) ** 2))
  return `M${r1(x - 0.8)} ${r1(y)} L${r1(x + c * len)} ${r1(y + s * len)} L${r1(x + 0.8)} ${r1(y)} Z`
}).join(" ")

/** An open chestnut husk with a chestnut in it, centred on (0, 0), sitting on its bottom. */
function Husk() {
  const id = useSvgId("husk")
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-v`} cx="0.4" cy="0.2" r="0.85">
          <stop offset="0" stopColor={mix(AUT.husk, "white", 70)} />
          <stop offset="0.55" stopColor={AUT.husk} />
          <stop offset="1" stopColor={AUT.huskDeep} />
        </radialGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(AUT.husk, "white", 60)} />
          <stop offset="1" stopColor={AUT.huskDeep} />
        </linearGradient>
      </defs>
      <path d={BACK_SPINES} fill={mix(AUT.husk, AUT.huskDeep, 50)} />
      <path d={SPINES} fill={`url(#${id}-s)`} />
      <path d="M-13 0 C-13 8 -6 10.4 0 10.4 C6 10.4 13 8 13 0 Z" fill={`url(#${id}-v)`} />
      <ellipse cx="0" cy="0" rx="13" ry="3.6" fill={mix(AUT.cream, AUT.husk, 55)} />
      <ellipse cx="0" cy="0.6" rx="10" ry="2.4" fill={mix(AUT.cream, AUT.husk, 75)} />
      <g transform="translate(0 -3) scale(0.9)">
        <Chestnut />
      </g>
      <path d="M-13 0 C-8 3.4 8 3.4 13 0" stroke={AUT.huskDeep} strokeWidth="0.8" fill="none" opacity="0.5" />
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** Where the trees stand: side, distance from the edge, height up the hills (%), size, colour, fade. */
const TREES = [
  { side: "left", at: "3%", bottom: 63, width: 34, color: AUT.amber, far: 50 },
  { side: "left", at: "17%", bottom: 67, width: 26, color: AUT.russet, far: 55 },
  { side: "left", at: "33%", bottom: 70, width: 30, color: AUT.orange, far: 58 },
  { side: "right", at: "8%", bottom: 64, width: 30, color: AUT.orange, far: 50 },
  { side: "right", at: "22%", bottom: 67, width: 24, color: AUT.gold, far: 55 },
  { side: "right", at: "36%", bottom: 66, width: 34, color: AUT.burgundyLight, far: 55 },
  { side: "left", at: "-14px", bottom: 34, width: 74, color: AUT.orange, far: 0 },
  { side: "left", at: "48px", bottom: 39, width: 50, color: AUT.burgundyLight, far: 0 },
  { side: "left", at: "24%", bottom: 44, width: 58, color: AUT.amber, far: 15 },
  { side: "right", at: "-10px", bottom: 36, width: 80, color: AUT.russet, far: 0 },
  { side: "right", at: "58px", bottom: 41, width: 46, color: AUT.amber, far: 0 },
  { side: "right", at: "25%", bottom: 42, width: 62, color: AUT.orange, far: 15 },
] as const

/** Leaves lying on the meadow, in front. */
const LITTER = Array.from({ length: 22 }, (_, i) => ({
  left: scatter(i, 71) * 100,
  bottom: scatter(i, 72) * 22,
  size: 9 + scatter(i, 73) * 8,
  turn: scatter(i, 74) * 360,
  color: LEAF_COLORS[Math.floor(scatter(i, 75) * LEAF_COLORS.length)] as string,
  maple: scatter(i, 76) > 0.5,
}))

function TreeAt({ side, at, bottom, width, color, far }: (typeof TREES)[number]) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 80 100"
      className="absolute"
      style={{ [side]: at, bottom: `${bottom}%`, width, height: (width * 100) / 80 }}
    >
      <Tree color={color} far={far} />
    </svg>
  )
}

function Hills() {
  const far = useSvgId("hill-far")
  const mid = useSvgId("hill-mid")
  const meadow = useSvgId("meadow")
  const puddle = useSvgId("puddle")
  return (
    <div className="absolute inset-x-0 bottom-0 h-[46svh] min-h-60">
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={far} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AUT.hillFar} />
            <stop offset="0.4" stopColor={AUT.mist} />
          </linearGradient>
          <linearGradient id={mid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AUT.hillMid} />
            <stop offset="0.5" stopColor={mix(AUT.hillMid, AUT.mist, 60)} />
          </linearGradient>
        </defs>
        <path
          d="M0 90 C200 40 420 50 640 96 C860 140 1100 50 1340 60 C1460 66 1540 80 1600 92 V400 H0 Z"
          fill={`url(#${far})`}
        />
        <path
          d="M0 176 C260 120 560 130 820 170 C1080 210 1360 128 1600 150 V400 H0 Z"
          fill={`url(#${mid})`}
        />
      </svg>
      {TREES.filter((tree) => tree.far).map((tree) => (
        <TreeAt key={`${tree.side}${tree.at}`} {...tree} />
      ))}
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={meadow} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AUT.meadowLight} />
            <stop offset="0.45" stopColor={AUT.meadow} />
            <stop offset="1" stopColor={AUT.meadowDeep} />
          </linearGradient>
        </defs>
        <path
          d="M0 262 C300 214 620 226 900 256 S1400 220 1600 236 V400 H0 Z"
          fill={AUT.cocoa}
          opacity="0.08"
          transform="translate(0 -6)"
        />
        <path d="M0 262 C300 214 620 226 900 256 S1400 220 1600 236 V400 H0 Z" fill={`url(#${meadow})`} />
      </svg>
      {TREES.filter((tree) => !tree.far).map((tree) => (
        <TreeAt key={`${tree.side}${tree.at}`} {...tree} />
      ))}
      {/* A puddle catching the sky, rings spreading where drops land. */}
      <svg
        aria-hidden
        viewBox="0 0 120 30"
        className="absolute"
        style={{ left: "34%", bottom: "9%", width: 120, height: 30 }}
      >
        <defs>
          <linearGradient id={puddle} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AUT.mist} />
            <stop offset="1" stopColor={AUT.glass} />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="16" rx="56" ry="11" fill={AUT.meadowDeep} opacity="0.5" />
        <ellipse cx="60" cy="15" rx="54" ry="10" fill={`url(#${puddle})`} />
        <ellipse
          cx="60"
          cy="15"
          rx="54"
          ry="10"
          fill="none"
          stroke="white"
          strokeOpacity="0.5"
          strokeWidth="0.8"
        />
        {[
          [40, 14, 0],
          [78, 17, 1.4],
        ].map(([cx, cy, delay]) => (
          <ellipse
            key={cx}
            cx={cx}
            cy={cy}
            rx="12"
            ry="3.4"
            fill="none"
            stroke="white"
            strokeWidth="1"
            className="autumn-ripple"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </svg>
      {LITTER.map((leaf) => (
        <span
          key={leaf.left}
          className="absolute block"
          style={{
            left: `${leaf.left}%`,
            bottom: `${leaf.bottom}%`,
            transform: `rotate(${leaf.turn}deg) scaleY(0.6)`,
          }}
        >
          <Leaf color={leaf.color} maple={leaf.maple} size={leaf.size} />
        </span>
      ))}
      <svg
        aria-hidden
        viewBox="0 0 120 110"
        className="absolute h-auto"
        style={{
          left: "-10px",
          bottom: "1%",
          width: "clamp(96px, 28vw, 150px)",
          transform: "rotate(-18deg)",
        }}
      >
        <Umbrella pn />
      </svg>
      <svg
        aria-hidden
        viewBox="-30 -18 64 34"
        className="absolute h-auto"
        style={{ right: "5%", bottom: "4%", width: "clamp(80px, 22vw, 120px)" }}
      >
        <ellipse cx="2" cy="12" rx="30" ry="3.4" fill={AUT.cocoa} opacity="0.2" />
        <g transform="translate(-10 0)">
          <Husk />
        </g>
        <g transform="translate(14 6)">
          <Chestnut turn={20} />
        </g>
        <g transform="translate(26 9) scale(0.85)">
          <Chestnut turn={-30} />
        </g>
      </svg>
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: AUT.meadowDeep }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(34rem 20rem at 20% 22%, oklch(97% 0.04 85 / 0.8), transparent 70%), linear-gradient(to bottom, ${AUT.skyHigh} 0%, ${AUT.sky} 36%, ${AUT.mist} 60%)`,
        }}
      >
        <Hills />
        <Drizzle />
        <Leaffall items={SCENE_LEAVES} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

const WINDOW = { x: 46, y: 8, w: 168, h: 140 }
const HERO_DROPS = [
  [70, 30, 1.6],
  [96, 58, 1.2],
  [118, 24, 1.4],
  [160, 40, 1.8],
  [186, 70, 1.3],
  [150, 96, 1.5],
  [76, 104, 1.2],
  [200, 116, 1.4],
] as const
const HERO_RAIN = Array.from({ length: 10 }, (_, i) => ({
  x: 54 + scatter(i, 81) * 160,
  len: 8 + scatter(i, 82) * 8,
  delay: -scatter(i, 83) * 1.4,
  duration: 1 + scatter(i, 84) * 0.5,
}))

function Hero() {
  const sky = useSvgId("hero-sky")
  const frame = useSvgId("hero-frame")
  const sill = useSvgId("hero-sill")
  const cup = useSvgId("hero-cup")
  const tea = useSvgId("hero-tea")
  const saucer = useSvgId("hero-saucer")
  const plinth = useSvgId("hero-plinth")
  const clip = useSvgId("hero-window")
  const hill = useSvgId("hero-hill")
  const glow = useSvgId("hero-glow")
  const steam = useSvgId("hero-steam")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 212" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AUT.skyHigh} />
            <stop offset="1" stopColor={AUT.mist} />
          </linearGradient>
          <linearGradient id={hill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AUT.hillMid} />
            <stop offset="1" stopColor={AUT.meadow} />
          </linearGradient>
          <linearGradient id={frame} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={AUT.woodLight} />
            <stop offset="0.5" stopColor={AUT.wood} />
            <stop offset="1" stopColor={AUT.woodDeep} />
          </linearGradient>
          <linearGradient id={sill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={AUT.woodLight} />
            <stop offset="1" stopColor={AUT.wood} />
          </linearGradient>
          <linearGradient id={cup} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={PN.blue} />
            <stop offset="0.28" stopColor={mix(PN.blue, "white", 62)} />
            <stop offset="0.45" stopColor={PN.blue} />
            <stop offset="1" stopColor={mix(PN.navy, AUT.cocoa, 65)} />
          </linearGradient>
          <radialGradient id={tea} cx="0.4" cy="0.4" r="0.7">
            <stop offset="0" stopColor={AUT.teaLight} />
            <stop offset="1" stopColor={AUT.tea} />
          </radialGradient>
          <linearGradient id={saucer} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="white" />
            <stop offset="0.7" stopColor={AUT.cream} />
            <stop offset="1" stopColor={mix(AUT.cream, AUT.wood, 70)} />
          </linearGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={AUT.cocoa} stopOpacity="0.25" />
            <stop offset="1" stopColor={AUT.cocoa} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={steam} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="white" stopOpacity="0.95" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={glow}>
            <stop offset="0" stopColor="white" stopOpacity="0.7" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <clipPath id={clip}>
            <rect x={WINDOW.x} y={WINDOW.y} width={WINDOW.w} height={WINDOW.h} rx="12" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="172" rx="118" ry="7" fill={`url(#${plinth})`} />
        {/* A window on a drizzly afternoon: hills, trees turning, rain on the glass. */}
        <g clipPath={`url(#${clip})`}>
          <rect x={WINDOW.x} y={WINDOW.y} width={WINDOW.w} height={WINDOW.h} fill={`url(#${sky})`} />
          <circle cx="90" cy="44" r="44" fill={`url(#${glow})`} />
          <path
            d="M40 100 C80 80 120 84 150 96 C180 108 200 92 230 94 V160 H40 Z"
            fill={mix(AUT.hillFar, AUT.mist, 60)}
          />
          <g transform="translate(150 74) scale(0.4)">
            <Tree color={AUT.amber} far={40} />
          </g>
          <g transform="translate(178 80) scale(0.32)">
            <Tree color={AUT.russet} far={45} />
          </g>
          <path
            d="M40 124 C80 108 130 110 170 120 C190 125 210 118 230 116 V160 H40 Z"
            fill={`url(#${hill})`}
          />
          <g transform="translate(54 64) scale(0.7)">
            <Tree color={AUT.orange} />
          </g>
          <g transform="translate(92 90) scale(0.42)">
            <Tree color={AUT.burgundyLight} />
          </g>
          {HERO_RAIN.map((drop) => (
            <path
              key={drop.x}
              d={`M${r1(drop.x)} 0 l${r1(-drop.len * 0.2)} ${r1(drop.len)}`}
              stroke={AUT.rain}
              strokeOpacity="0.5"
              strokeWidth="0.8"
              strokeLinecap="round"
              className="autumn-rain-hero"
              style={{ animationDelay: `${drop.delay}s`, animationDuration: `${drop.duration}s` }}
            />
          ))}
          {/* Drops on the glass, two running down. */}
          {HERO_DROPS.map(([x, y, r]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r={r} fill={AUT.glass} opacity="0.7" />
              <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.4} fill="white" />
            </g>
          ))}
          {[
            [108, 0],
            [174, 2.6],
          ].map(([x, delay]) => (
            <g key={x} className="autumn-drip" style={{ animationDelay: `${delay}s` }}>
              <path
                d={`M${x} 12 v14`}
                stroke="white"
                strokeOpacity="0.45"
                strokeWidth="1"
                strokeLinecap="round"
              />
              <circle cx={x} cy="27" r="1.7" fill={AUT.glass} />
              <circle cx={(x as number) - 0.5} cy="26.4" r="0.6" fill="white" />
            </g>
          ))}
          <rect x={WINDOW.x} y={WINDOW.y} width={WINDOW.w} height={WINDOW.h} fill="white" opacity="0.08" />
        </g>
        {/* The frame, its mullions, and light catching the top left edges. */}
        <rect
          x={WINDOW.x}
          y={WINDOW.y}
          width={WINDOW.w}
          height={WINDOW.h}
          rx="12"
          fill="none"
          stroke={`url(#${frame})`}
          strokeWidth="7"
        />
        <path
          d={`M130 ${WINDOW.y} V${WINDOW.y + WINDOW.h} M${WINDOW.x} 74 H${WINDOW.x + WINDOW.w}`}
          stroke={`url(#${frame})`}
          strokeWidth="4.5"
        />
        <path
          d="M44 140 V20 C44 12 50 6 58 6 H200"
          stroke={AUT.woodLight}
          strokeWidth="1.4"
          fill="none"
          opacity="0.9"
        />
        {/* The sill, its front face in shade. */}
        <path d="M24 150 H236 L240 158 H20 Z" fill={`url(#${sill})`} />
        <rect x="20" y="158" width="220" height="10" rx="2" fill={AUT.wood} />
        <rect x="20" y="166" width="220" height="2" fill={AUT.woodDeep} opacity="0.5" />
        <path d="M24 150 H236" stroke="white" strokeOpacity="0.45" strokeWidth="1" />
        {/* Tea steaming in PoliNetwork's mug, on its saucer. */}
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${136 + i * 9} 112 c-5 -8 5 -12 0 -20 c-5 -8 5 -12 0 -20`}
            stroke={`url(#${steam})`}
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
            className="autumn-steam"
            style={{ animationDelay: `${i * 1.3}s` }}
          />
        ))}
        <ellipse cx="146" cy="156" rx="34" ry="5" fill={AUT.cocoa} opacity="0.25" />
        <ellipse cx="145" cy="153" rx="32" ry="6.5" fill={`url(#${saucer})`} />
        <ellipse cx="145" cy="151.6" rx="20" ry="3.6" fill={mix(AUT.cream, AUT.wood, 80)} />
        <path
          d="M171 125 C182 123 184 140 170 141"
          stroke={PN.navy}
          strokeWidth="4.2"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M171.5 126.4 C179 126 180 137 170.6 138.4" stroke={PN.blue} strokeWidth="1.2" fill="none" />
        <path d="M121 118 C121 134 128 151 145 151 C162 151 169 134 169 118 Z" fill={`url(#${cup})`} />
        <PnLogo x={144} y={133.5} size={17} rim={null} />
        <ellipse cx="145" cy="118" rx="24" ry="5" fill={AUT.cream} />
        <ellipse cx="145" cy="118.8" rx="21" ry="3.8" fill={`url(#${tea})`} />
        <path
          d="M131 117.6 C138 116 150 116 158 117.4"
          stroke="white"
          strokeOpacity="0.5"
          strokeWidth="0.8"
          fill="none"
        />
        {/* The tea bag's string and its tag over the rim. */}
        <path d="M156 118 C162 120 164 128 162 134" stroke={AUT.cream} strokeWidth="0.7" fill="none" />
        <rect x="158.5" y="133" width="7" height="8" rx="1" fill={AUT.amber} transform="rotate(8 162 137)" />
        <path
          d="M124 124 C125 134 130 144 138 148"
          stroke="white"
          strokeOpacity="0.35"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
        {/* Chestnuts, a husk and a leaf on the sill. */}
        <g transform="translate(70 145)">
          <Husk />
        </g>
        <g transform="translate(95 147)">
          <Chestnut turn={18} />
        </g>
        <g transform="translate(188 132) rotate(26) scale(1.65)">
          <LeafShape color={AUT.orange} maple pn />
        </g>
        <g transform="translate(206 148) rotate(-50) scale(0.9)">
          <LeafShape color={AUT.burgundyLight} maple={false} />
        </g>
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A felt beret with a maple leaf tucked in and a PoliNetwork pin, for the piggy bank and friends. */
function Topper() {
  const felt = useSvgId("beret")
  return (
    <g>
      <defs>
        <radialGradient id={felt} cx="0.36" cy="0.28" r="0.85">
          <stop offset="0" stopColor={mix(AUT.burgundyLight, "white", 70)} />
          <stop offset="0.5" stopColor={AUT.burgundyLight} />
          <stop offset="1" stopColor={AUT.burgundy} />
        </radialGradient>
      </defs>
      <path
        d="M-14 -3 C-15 -10 -6 -13.5 2 -13 C10 -12.6 15.6 -9 14 -3.6 C12 -0.4 -11 0.6 -14 -3 Z"
        fill={`url(#${felt})`}
      />
      <path d="M-12 -1.4 C-6 0.4 6 0.2 12 -1.8 L11.6 0.4 C5 2.6 -6 2.6 -11.6 0.6 Z" fill={AUT.burgundy} />
      <path
        d="M-11.6 0.6 C-6 2.6 5 2.6 11.6 0.4"
        stroke={mix(AUT.burgundy, AUT.cocoa, 50)}
        strokeWidth="0.6"
        fill="none"
      />
      <path
        d="M0.6 -13 C0.4 -15 1.6 -16.4 2.6 -16"
        stroke={AUT.burgundy}
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-8 -9 C-5 -11.4 -1 -12.2 3 -12"
        stroke="white"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.35"
        fill="none"
      />
      <g transform="translate(6 -9) rotate(24) scale(0.55)">
        <LeafShape color={AUT.amber} maple />
      </g>
      <PnLogo x={-6.5} y={-5.6} size={6} dotted={false} />
    </g>
  )
}

function Particles() {
  return <Leaffall items={BOX_LEAVES} />
}

const tweed = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`
const sheen = (light: string, deep: string) => `linear-gradient(180deg, ${light}, ${deep})`

export const autumnLook: Look = {
  id: "autumn",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: MAPLE,
  colors: {
    light: AUT.amber,
    main: AUT.orange,
    deep: AUT.russet,
    accent: AUT.gold,
    accentDeep: AUT.goldDeep,
    accentInk: AUT.cocoa,
    ink: AUT.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: AUT.burgundy, text: "white" },
      { fill: "oklch(87% 0.1 80)", text: AUT.cocoa },
      // A shade deeper than `russet`, so the small white names read well (4.5:1).
      { fill: "oklch(50% 0.14 38)", text: "white" },
      { fill: "oklch(94% 0.03 80)", text: AUT.cocoa },
      { fill: PN.blue, text: "white" },
      { fill: "oklch(80% 0.12 60)", text: AUT.cocoa },
    ],
    mine: { fill: AUT.gold, text: AUT.cocoa },
    rim: "oklch(32% 0.07 35)",
    seam: AUT.cream,
    bulbs: [AUT.amber, AUT.cream, AUT.orange, AUT.gold],
  },
  confetti: [AUT.orange, AUT.russet, AUT.amber, AUT.burgundy, AUT.gold, AUT.cream, PN.blue],
  bars: {
    mine: tweed(AUT.russet, "oklch(60% 0.15 42)"),
    other: tweed("oklch(84% 0.09 72)", "oklch(90% 0.06 78)"),
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen("oklch(62% 0.16 42)", "oklch(46% 0.14 30)"), text: "white" },
    weak: { fill: sheen(AUT.cream, "oklch(86% 0.09 75)"), text: AUT.cocoa },
    mine: { fill: sheen("oklch(92% 0.09 88)", AUT.gold), text: AUT.cocoa },
    // A little brown cap: the words hang like acorns.
    cap: AUT.bark,
  },
  podium: [
    { fill: sheen("oklch(92% 0.09 88)", AUT.goldDeep), text: AUT.cocoa },
    { fill: sheen("oklch(84% 0.1 60)", AUT.orange), text: AUT.cocoa },
    { fill: sheen("oklch(66% 0.15 22)", AUT.burgundy), text: "white" },
  ],
  Hero,
  Topper,
  Particles,
}
