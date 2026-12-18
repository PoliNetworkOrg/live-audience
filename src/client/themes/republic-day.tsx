import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { Cockade, Flag, r1, scatter, TRI } from "./liberation.tsx"
import { PN, PnLogo } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./republic-day.css"

/**
 * Festa della Repubblica, 2 June: a bright early-summer sky over the roofs, domes and umbrella pines
 * of Rome, and the Frecce Tricolori drawing their green, white and red smoke across it; on the
 * waiting screen the jets climbing in a tricolour arc over a rooftop flag, sealed with the cockade.
 * Summer blue as the main hue, gold (the star of the Republic) as the accent.
 *
 * PoliNetwork celebrates like everyone else: its blue banner hangs among the tricolour drapes on
 * the balconies, in the city and on the rooftop by the flag, and its logo is the heart of the
 * cockade.
 */

const R = {
  skyTop: "oklch(60% 0.14 250)",
  sky: "oklch(72% 0.12 240)",
  skyLow: "oklch(86% 0.06 228)",
  haze: "oklch(94% 0.03 210)",
  blueLight: "oklch(78% 0.1 240)",
  blue: "oklch(54% 0.16 255)",
  blueDeep: "oklch(37% 0.13 262)",
  navy: "oklch(27% 0.09 264)",
  jet: "oklch(40% 0.15 262)",
  jetLight: "oklch(62% 0.13 252)",
  gold: "oklch(85% 0.13 86)",
  goldLight: "oklch(94% 0.07 92)",
  goldDeep: "oklch(64% 0.12 70)",
  stone: "oklch(92% 0.03 82)",
  stoneShade: "oklch(80% 0.04 72)",
  stoneDeep: "oklch(66% 0.05 65)",
  ochre: "oklch(82% 0.08 70)",
  terracotta: "oklch(63% 0.13 40)",
  terracottaDeep: "oklch(48% 0.11 35)",
  pine: "oklch(46% 0.07 150)",
  pineDeep: "oklch(32% 0.05 155)",
  bark: "oklch(42% 0.05 50)",
  straw: "oklch(86% 0.09 85)",
  strawDeep: "oklch(68% 0.1 72)",
  ink: "oklch(33% 0.12 262)",
}

/** The five-pointed star of the Republic, in the 0 0 20 20 box. */
const STAR = (() => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 ? 3.9 : 9.6
    return `${r1(10 + r * Math.cos(a))} ${r1(10.6 + r * Math.sin(a))}`
  })
  return `M${points.join(" L")} Z`
})()

const lighter = (color: string, amount: number) => mix(color, "white", 100 - amount)
const darker = (color: string, amount: number) => mix(color, "black", 100 - amount)

// ---- a jet of the Frecce Tricolori -------------------------------------------------------------

/**
 * An MB-339 seen from above, nose pointing right (+x), centred on (0, 0), 26 long: blue with the
 * tricolour across its back, straight wings with tip tanks.
 */
function Jet({ id }: { id: string }) {
  return (
    <g>
      {/* Wings and tail, then the fuselage over them. */}
      <path
        d="M3.5 -1.8 L-1.6 -12 L-4.6 -12 L-4 -1.8 Z M3.5 1.8 L-1.6 12 L-4.6 12 L-4 1.8 Z"
        fill={`url(#${id}-wing)`}
      />
      <ellipse cx="-3.2" cy="-12.3" rx="3" ry="1.15" fill={R.jet} />
      <ellipse cx="-3.2" cy="12.3" rx="3" ry="1.15" fill={R.jet} />
      <path
        d="M-8.4 -1.4 L-11 -5.4 L-12.8 -5.4 L-12 -1.4 Z M-8.4 1.4 L-11 5.4 L-12.8 5.4 L-12 1.4 Z"
        fill={`url(#${id}-wing)`}
      />
      <path
        d="M13 0 C11 -1.7 6.5 -2.4 0 -2.4 L-10.5 -1.9 L-13 -1 L-13 1 L-10.5 1.9 L0 2.4 C6.5 2.4 11 1.7 13 0 Z"
        fill={`url(#${id}-body)`}
      />
      {/* The tricolour band across its back, and the canopy. */}
      <rect x="-6.6" y="-2.1" width="1.4" height="4.2" fill={TRI.green} />
      <rect x="-5.2" y="-2.15" width="1.4" height="4.3" fill={TRI.white} />
      <rect x="-3.8" y="-2.2" width="1.4" height="4.4" fill={TRI.red} />
      <ellipse cx="4.6" cy="0" rx="3.4" ry="1.2" fill={R.navy} />
      <ellipse cx="5.4" cy="-0.4" rx="1.6" ry="0.45" fill="white" opacity="0.7" />
    </g>
  )
}

function JetDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={lighter(R.jetLight, 40)} />
        <stop offset="0.45" stopColor={R.jetLight} />
        <stop offset="1" stopColor={darker(R.jet, 25)} />
      </linearGradient>
      <linearGradient id={`${id}-wing`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={R.jetLight} />
        <stop offset="1" stopColor={R.jet} />
      </linearGradient>
    </defs>
  )
}

/** The five trails, top to bottom: green, green, white, red, red; and where each jet flies in the V. */
const FORMATION = [
  { dy: -26, back: 30, color: TRI.green },
  { dy: -13, back: 15, color: TRI.green },
  { dy: 0, back: 0, color: TRI.white },
  { dy: 13, back: 15, color: TRI.red },
  { dy: 26, back: 30, color: TRI.red },
]

/**
 * A trail of smoke, `y` across, from far behind (x = −TRAIL) up to `to`, just behind its jet: it
 * travels with the jet, so the sky ahead stays clear and the smoke seems to stay where it was drawn.
 */
function Trail({ y, to, color, fade }: { y: number; to: number; color: string; fade: string }) {
  const d = `M${-TRAIL} ${y} H${to}`
  return (
    <g>
      <path d={d} stroke={color} strokeWidth="15" strokeLinecap="round" opacity="0.28" />
      <path d={d} stroke={color} strokeWidth="9" strokeLinecap="round" opacity="0.6" />
      <path d={d} stroke={color} strokeWidth="5" strokeLinecap="round" />
      <path d={d} stroke={`url(#${fade})`} strokeWidth="16" />
    </g>
  )
}

// ---- drapes on the balconies -------------------------------------------------------------------

/** A banner hung over a railing from (0, 0), 16 wide and 22 long, cut in a point. */
const DRAPE = "M-8 0 H8 V17 L0 22 L-8 17 Z"

/** A tricolour drape, as hung from balconies on the 2nd of June. */
function TricolourDrape() {
  return (
    <g>
      <path d={DRAPE} fill={TRI.white} />
      <path d="M-8 0 H-2.7 V19.3 L-8 17 Z" fill={TRI.green} />
      <path d="M2.7 0 H8 V17 L2.7 19.3 Z" fill={TRI.red} />
      <path d={DRAPE} fill="none" stroke={R.navy} strokeOpacity="0.25" strokeWidth="0.5" />
      <path d="M-9 0 H9" stroke={R.stoneDeep} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  )
}

/** PoliNetwork's banner: blue, a navy hem, the logo in the middle and a little gold fringe. */
function PoliNetworkDrape() {
  return (
    <g>
      <path d={DRAPE} fill={PN.blue} />
      <path d="M-8 0 H8 V2.2 H-8 Z" fill={PN.navy} />
      <path d="M-8 17 L0 22 L8 17" stroke={R.gold} strokeWidth="0.9" fill="none" strokeLinejoin="round" />
      <path d="M-5.6 2.2 V16" stroke="white" strokeOpacity="0.18" strokeWidth="1.4" />
      <PnLogo y={10} size={11} rim={PN.navy} />
      <path d="M-9 0 H9" stroke={R.stoneDeep} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  )
}

/** Drapes on the palazzi's upper windows: x of the window and which drape. */
const CITY_DRAPES = [
  { x: 1018, pn: false },
  { x: 1044, pn: true },
  { x: 1070, pn: false },
  { x: 1198, pn: false },
  { x: 228, pn: false },
  { x: 398, pn: true },
  { x: 450, pn: false },
  { x: 1518, pn: true },
  { x: 1570, pn: false },
]

// ---- the scene ---------------------------------------------------------------------------------

/** How long the trails reach behind the jets (drawing units), and how open the V is. */
const TRAIL = 2600
const SPREAD = 1.7

/**
 * The formation drawn with its leader's nose at x = 0 and everything else behind it, to the left;
 * `part` picks the trails or the jets, so the two can move apart at the end of the flypast.
 */
function Formation({ part }: { part: "trails" | "jets" }) {
  const id = useSvgId("flypast")
  return (
    <svg
      aria-hidden
      viewBox={`${-TRAIL} -60 ${TRAIL + 30} 120`}
      className="absolute right-0 h-[clamp(64px,8cqw,96px)] -translate-y-1/2"
      style={{ aspectRatio: `${TRAIL + 30} / 120` }}
      overflow="visible"
    >
      {part === "trails" ? (
        <>
          <defs>
            {/* The sky showing through the oldest smoke, far behind, as it thins out. */}
            <linearGradient id={`${id}-fade`} gradientUnits="userSpaceOnUse" x1={-TRAIL} y1="0" x2="0" y2="0">
              <stop offset="0" stopColor={R.sky} stopOpacity="1" />
              <stop offset="0.6" stopColor={R.sky} stopOpacity="0.15" />
              <stop offset="1" stopColor={R.sky} stopOpacity="0" />
            </linearGradient>
          </defs>
          {FORMATION.map((jet) => (
            <Trail
              key={jet.dy}
              y={jet.dy * SPREAD}
              to={-jet.back * SPREAD - 32}
              color={jet.color}
              fade={`${id}-fade`}
            />
          ))}
        </>
      ) : (
        <>
          <JetDefs id={id} />
          {FORMATION.map((jet) => (
            <g key={jet.dy} transform={`translate(${-jet.back * SPREAD - 14} ${jet.dy * SPREAD}) scale(1.5)`}>
              <Jet id={id} />
            </g>
          ))}
        </>
      )}
    </svg>
  )
}

/**
 * The Frecce crossing the sky on a rising line, their smoke reaching back off screen, so the trail
 * seems drawn as they go; then the jets fly off, the smoke thins out, and they come round again.
 */
function Flypast() {
  return (
    <div className="absolute inset-x-0 top-[40%] h-0 origin-left -rotate-[14deg]">
      <div className="rep-trails absolute top-0 left-0 h-0 w-0">
        <Formation part="trails" />
      </div>
      <div className="rep-jets absolute top-0 left-0 h-0 w-0">
        <Formation part="jets" />
      </div>
    </div>
  )
}

/** A soft summer cloud, 200 × 60. */
function Cloud() {
  const id = useSvgId("rep-cloud")
  return (
    <svg aria-hidden viewBox="0 0 200 60" className="block w-full" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="0.7" stopColor="white" stopOpacity="0.92" />
          <stop offset="1" stopColor={R.skyLow} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path
        d="M16 54 C2 54 2 38 16 36 C16 22 36 18 46 26 C54 10 82 8 94 22 C106 6 138 10 140 30 C154 24 172 30 170 42 C186 42 194 54 178 54 Z"
        fill={`url(#${id})`}
      />
    </svg>
  )
}

const CLOUDS = [
  { left: "-8%", top: "16%", width: 140, delay: 0, duration: 85 },
  { left: "66%", top: "52%", width: 120, delay: -45, duration: 95 },
]

/**
 * An umbrella pine standing at (x, 0), `h` high: a leaning trunk that forks, and a flat crown of
 * overlapping clumps, lit from above.
 */
function pine(x: number, h: number, w: number) {
  const top = -h
  const lean = w * 0.08
  const clumps = [
    [-0.32, 0.9, 0.3],
    [0.28, 0.9, 0.32],
    [-0.05, 0.97, 0.36],
    [-0.42, 0.84, 0.18],
    [0.44, 0.85, 0.2],
  ].map(([dx, dy, rx]) => ({
    cx: r1(x + lean + (dx as number) * w),
    cy: r1(top * (dy as number)),
    rx: r1((rx as number) * w),
    ry: r1((rx as number) * w * 0.36),
  }))
  return {
    trunk: `M${r1(x - 2.6)} 0 C${r1(x - 2)} ${r1(top * 0.45)} ${r1(x + lean - 1)} ${r1(top * 0.7)} ${r1(x + lean - 2)} ${r1(top * 0.84)} L${r1(x + lean + 2)} ${r1(top * 0.84)} C${r1(x + lean + 2)} ${r1(top * 0.68)} ${r1(x + 2.6)} ${r1(top * 0.45)} ${r1(x + 2.6)} 0 Z`,
    branches: `M${r1(x + lean)} ${r1(top * 0.8)} L${r1(x + lean - w * 0.28)} ${r1(top * 0.88)} M${r1(x + lean)} ${r1(top * 0.8)} L${r1(x + lean + w * 0.26)} ${r1(top * 0.88)}`,
    clumps,
  }
}

const PINES = [
  pine(120, 120, 70),
  pine(330, 96, 58),
  pine(640, 104, 62),
  pine(786, 98, 60),
  pine(1088, 90, 54),
  pine(1120, 112, 66),
  pine(1400, 92, 54),
  pine(1660, 118, 70),
]

/** Back-row buildings in the haze: a pitched roof, a flat one with a little dome, or a campanile. */
const FAR_ROOFS = (() => {
  let d = ""
  for (let i = 0, x = -40; x < 1840; i++) {
    const w = Math.round(54 + scatter(i, 82) * 30)
    const top = Math.round(220 - 98 - scatter(i, 83) * 40)
    const kind = i % 7 === 3 ? "dome" : i % 9 === 5 ? "tower" : "roof"
    if (kind === "tower") {
      const tx = x + w / 2 - 9
      d += `M${x} 220 V${top + 30} H${tx} V${top - 24} L${tx + 9} ${top - 40} L${tx + 18} ${top - 24} V${top + 30} H${x + w} V220 Z `
    } else if (kind === "dome") {
      const cx = x + w / 2
      d += `M${x} 220 V${top} H${cx - 18} C${cx - 18} ${top - 26} ${cx + 18} ${top - 26} ${cx + 18} ${top} H${x + w} V220 Z `
    } else {
      d += `M${x} 220 V${top} L${x + w / 2} ${top - 12} L${x + w} ${top} V220 Z `
    }
    x += w - 6
  }
  return d
})()

/** Front palazzi: x, width, height, colour; each with a terracotta roof and a row of windows. */
const PALAZZI = [
  { x: 0, w: 160, h: 88, tone: R.ochre },
  { x: 210, w: 120, h: 70, tone: R.stone },
  { x: 380, w: 150, h: 96, tone: "oklch(86% 0.07 55)" },
  { x: 1000, w: 130, h: 82, tone: R.stone },
  { x: 1180, w: 170, h: 74, tone: R.ochre },
  { x: 1500, w: 150, h: 92, tone: "oklch(86% 0.07 55)" },
  { x: 1680, w: 140, h: 70, tone: R.stone },
]

/** Rome at the bottom of the page: far roofs, a great dome, palazzi, a tower with the flag, pines. */
function City() {
  const id = useSvgId("city")
  return (
    <svg
      aria-hidden
      viewBox="0 0 1800 220"
      preserveAspectRatio="xMidYMax meet"
      className="absolute bottom-0 left-1/2 aspect-[1800/220] h-[min(220px,30svh)] -translate-x-1/2"
      overflow="visible"
    >
      <defs>
        <linearGradient id={`${id}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(R.stoneShade, R.skyLow, 45)} />
          <stop offset="1" stopColor={mix(R.stoneShade, R.skyLow, 20)} />
        </linearGradient>
        <linearGradient id={`${id}-dome`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={lighter(R.stone, 40)} />
          <stop offset="0.45" stopColor={R.stone} />
          <stop offset="1" stopColor={R.stoneDeep} />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0.25" />
          <stop offset="0.7" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="black" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id={`${id}-pine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter(R.pine, 25)} />
          <stop offset="1" stopColor={R.pineDeep} />
        </linearGradient>
        <linearGradient id={`${id}-street`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={R.stoneShade} />
          <stop offset="1" stopColor={R.stoneDeep} />
        </linearGradient>
      </defs>
      {/* The far roofs, hazy blue-grey with the distance. */}
      <path d={FAR_ROOFS} fill={`url(#${id}-far)`} />
      {/* A great dome in the middle: a portico with its pediment, the drum, the dome, a lantern. */}
      <g>
        <path d="M836 100 C836 46 964 46 964 100 Z" fill={`url(#${id}-dome)`} />
        <path
          d="M856 99 C860 68 880 56 900 54 M944 99 C940 68 920 56 900 54 M900 54 V99"
          stroke={R.stoneDeep}
          strokeWidth="1.6"
          fill="none"
          opacity="0.55"
        />
        <path
          d="M850 72 C858 60 872 52 888 50"
          stroke="white"
          strokeWidth="2.4"
          fill="none"
          opacity="0.6"
          strokeLinecap="round"
        />
        <rect x="890" y="34" width="20" height="20" fill={`url(#${id}-dome)`} />
        <path d="M888 36 L900 22 L912 36 Z" fill={R.stoneShade} />
        <circle cx="900" cy="19" r="3" fill={R.gold} />
        <rect x="830" y="98" width="140" height="8" fill={R.stoneShade} />
        <rect x="838" y="106" width="124" height="46" fill={`url(#${id}-dome)`} />
        {[850, 872, 894, 916, 938].map((x) => (
          <rect key={x} x={x} y="114" width="11" height="26" rx="5.5" fill={R.stoneDeep} opacity="0.45" />
        ))}
        <rect x="786" y="150" width="228" height="70" fill={R.stone} />
        <rect x="786" y="150" width="228" height="70" fill={`url(#${id}-wall)`} />
        <path
          d="M842 150 L900 126 L958 150 Z"
          fill={`url(#${id}-dome)`}
          stroke={R.stoneShade}
          strokeWidth="2"
        />
        <rect x="838" y="150" width="124" height="6" fill={R.stoneShade} />
        {[848, 868, 888, 908, 928, 948].map((x) => (
          <g key={x}>
            <rect x={x} y="158" width="7" height="54" fill={lighter(R.stone, 50)} />
            <rect x={x + 5} y="158" width="2" height="54" fill={R.stoneDeep} opacity="0.35" />
          </g>
        ))}
        <rect x="842" y="158" width="116" height="54" fill={R.stoneDeep} opacity="0.22" />
        {[800, 820, 980, 1000].map((x) => (
          <rect key={x} x={x - 4} y="168" width="10" height="20" rx="1" fill={R.navy} opacity="0.45" />
        ))}
        <rect x="780" y="212" width="240" height="8" fill={R.stoneShade} />
      </g>
      {/* A bell tower carrying the flag. */}
      <rect x="700" y="74" width="40" height="146" fill={R.stone} />
      <rect x="700" y="74" width="40" height="146" fill={`url(#${id}-wall)`} />
      <path d="M696 74 L720 50 L744 74 Z" fill={R.terracotta} />
      {[96, 126].map((y) => (
        <rect key={y} x="712" y={y} width="16" height="22" rx="8" fill={R.stoneDeep} opacity="0.55" />
      ))}
      <g transform="translate(720 -40) scale(0.9)">
        <Flag pole={100} />
      </g>
      {/* Palazzi in warm stone and ochre, terracotta roofs, rows of windows. */}
      {PALAZZI.map((house) => (
        <g key={house.x}>
          <rect x={house.x} y={220 - house.h} width={house.w} height={house.h} fill={house.tone} />
          <rect x={house.x} y={220 - house.h} width={house.w} height={house.h} fill={`url(#${id}-wall)`} />
          <path
            d={`M${house.x - 6} ${220 - house.h} L${house.x + 10} ${208 - house.h} H${house.x + house.w - 10} L${house.x + house.w + 6} ${220 - house.h} Z`}
            fill={R.terracotta}
          />
          <path
            d={`M${house.x - 6} ${220 - house.h} H${house.x + house.w + 6}`}
            stroke={R.terracottaDeep}
            strokeWidth="3"
          />
          {Array.from({ length: Math.floor((house.w - 20) / 26) }, (_, i) => house.x + 18 + i * 26).flatMap(
            (x) =>
              [1, 2].map((row) => (
                <g key={`${x}-${row}`}>
                  <rect
                    x={x}
                    y={220 - house.h + row * 26 - 10}
                    width="10"
                    height="16"
                    rx="1"
                    fill={R.navy}
                    opacity="0.55"
                  />
                  <rect
                    x={x - 2}
                    y={220 - house.h + row * 26 + 6}
                    width="14"
                    height="2"
                    fill="white"
                    opacity="0.5"
                  />
                  <rect
                    x={x - 3}
                    y={220 - house.h + row * 26 - 10}
                    width="3"
                    height="16"
                    fill="oklch(55% 0.08 150)"
                    opacity="0.8"
                  />
                  <rect
                    x={x + 10}
                    y={220 - house.h + row * 26 - 10}
                    width="3"
                    height="16"
                    fill="oklch(55% 0.08 150)"
                    opacity="0.8"
                  />
                </g>
              )),
          )}
        </g>
      ))}
      {/* Drapes over the upper sills: the tricolour, and PoliNetwork's blue among them. */}
      {CITY_DRAPES.map((drape) => {
        const house = PALAZZI.find((one) => drape.x > one.x && drape.x < one.x + one.w)
        if (!house) return null
        return (
          <g key={drape.x} transform={`translate(${drape.x + 5} ${220 - house.h + 33}) scale(0.9)`}>
            {drape.pn ? <PoliNetworkDrape /> : <TricolourDrape />}
          </g>
        )
      })}
      {/* Umbrella pines. */}
      {PINES.map((tree) => (
        <g key={tree.trunk} transform="translate(0 220)">
          <path d={tree.trunk} fill={R.bark} />
          <path d={tree.branches} stroke={R.bark} strokeWidth="2.4" strokeLinecap="round" />
          {tree.clumps.map((clump) => (
            <ellipse
              key={`${clump.cx}${clump.cy}`}
              cx={clump.cx + 1.5}
              cy={clump.cy + 3}
              rx={clump.rx}
              ry={clump.ry}
              fill={R.pineDeep}
              opacity="0.6"
            />
          ))}
          {tree.clumps.map((clump) => (
            <ellipse
              key={`${clump.cx}${clump.cy}`}
              cx={clump.cx}
              cy={clump.cy}
              rx={clump.rx}
              ry={clump.ry}
              fill={`url(#${id}-pine)`}
            />
          ))}
        </g>
      ))}
      <rect x="-200" y="212" width="2200" height="20" fill={`url(#${id}-street)`} />
    </svg>
  )
}

/** Paper confetti in the flag's colours, and a few gold stars, drifting down. */
function confetti(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => ({
    left: r1(2 + scatter(i, salt) * 94),
    size: Math.round(7 + scatter(i, salt + 1) * 6),
    star: i % 5 === 4,
    color: [TRI.green, TRI.white, TRI.red, TRI.green, R.gold][i % 5] as string,
    opacity: r1(0.7 + scatter(i, salt + 2) * 0.3),
    duration: r1(12 + scatter(i, salt + 3) * 9),
    delay: r1(-scatter(i, salt + 4) * 22),
    drift: Math.round((scatter(i, salt + 5) - 0.5) * 100),
    spin: Math.round((scatter(i, salt + 6) - 0.5) * 720),
    fall,
  }))
}

const SCENE_CONFETTI = confetti(10, 17, "calc(100svh + 2rem)")
const BOX_CONFETTI = confetti(14, 37, "18rem").map((piece) => ({
  ...piece,
  duration: r1(piece.duration * 0.5),
}))

function Confetti({ items }: { items: ReturnType<typeof confetti> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((piece, index) => (
        <svg
          aria-hidden
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list, never reordered
          key={index}
          viewBox="0 0 20 20"
          width={piece.size}
          height={piece.size}
          className="rep-fall absolute -top-4"
          style={
            {
              left: `${piece.left}%`,
              opacity: piece.opacity,
              animationDuration: `${piece.duration}s`,
              animationDelay: `${piece.delay}s`,
              "--drift": `${piece.drift}px`,
              "--spin": `${piece.spin}deg`,
              "--fall": piece.fall,
            } as CSSProperties
          }
        >
          {piece.star ? (
            <path d={STAR} fill={piece.color} stroke={R.goldDeep} strokeWidth="1" strokeLinejoin="round" />
          ) : (
            <rect
              x="6"
              y="1"
              width="8"
              height="18"
              rx="1.5"
              fill={piece.color}
              stroke={mix(piece.color, "black", 82)}
              strokeWidth="0.8"
            />
          )}
        </svg>
      ))}
    </div>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden [container-type:inline-size]"
      style={{ background: R.haze }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(34rem 20rem at 86% 6%, oklch(100% 0 0 / 0.55), transparent 70%), linear-gradient(to bottom, ${R.skyTop} 0%, ${R.sky} 34%, ${R.skyLow} 70%, ${R.haze} 100%)`,
        }}
      >
        {CLOUDS.map((cloud) => (
          <div
            key={cloud.left}
            className="rep-cloud absolute"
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
        <Flypast />
        <City />
        <Confetti items={SCENE_CONFETTI} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

/**
 * The tricolour arc: the five trails climbing from the bottom left round to the top right of the
 * panel (one curve, offset sideways for each jet), and the jets at their heads.
 */
const ARC = { x0: 14, y0: 196, cx: 64, cy: 34, x1: 214, y1: 54 }
function arcAt(t: number, offset: number) {
  const { x0, y0, cx, cy, x1, y1 } = ARC
  const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1
  const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1
  const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx)
  const dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy)
  const len = Math.hypot(dx, dy)
  // Sideways: perpendicular to the way they fly, to the right of it.
  return {
    x: r1(x - (dy / len) * offset),
    y: r1(y + (dx / len) * offset),
    angle: r1((Math.atan2(dy, dx) * 180) / Math.PI),
  }
}
const HERO_TRAILS = FORMATION.map((jet) => {
  const end = 1 - jet.back / 320
  const points = Array.from({ length: 25 }, (_, i) => arcAt((i / 24) * end, jet.dy * 0.5))
  return {
    ...jet,
    d: `M${points.map((p) => `${p.x} ${p.y}`).join(" L")}`,
    head: arcAt(end, jet.dy * 0.5),
  }
})

const HERO_SPARKLES = [
  { x: 24, y: 30, size: 10, delay: 0 },
  { x: 238, y: 118, size: 8, delay: 1300 },
]

function Hero() {
  const sky = useSvgId("rep-sky")
  const sun = useSvgId("rep-sun")
  const clip = useSvgId("rep-panel")
  const plinth = useSvgId("rep-plinth")
  const jets = useSvgId("rep-jets")
  const fade = useSvgId("rep-fade")
  const stone = useSvgId("rep-stone")
  const panel =
    "M30 14 H230 A18 18 0 0 1 248 32 V164 A18 18 0 0 1 230 182 H30 A18 18 0 0 1 12 164 V32 A18 18 0 0 1 30 14 Z"
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 214" className="block w-full" overflow="visible">
        <defs>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={R.skyTop} />
            <stop offset="0.55" stopColor={R.sky} />
            <stop offset="1" stopColor={R.skyLow} />
          </linearGradient>
          <radialGradient id={sun}>
            <stop offset="0" stopColor="white" />
            <stop offset="0.3" stopColor={R.goldLight} stopOpacity="0.8" />
            <stop offset="1" stopColor={R.goldLight} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={plinth}>
            <stop offset="0" stopColor={R.navy} stopOpacity="0.25" />
            <stop offset="1" stopColor={R.navy} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1="30" y1="168" x2="120" y2="40">
            <stop offset="0" stopColor={R.skyLow} stopOpacity="1" />
            <stop offset="1" stopColor={R.skyLow} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={stone} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={lighter(R.stone, 40)} />
            <stop offset="0.6" stopColor={R.stone} />
            <stop offset="1" stopColor={R.stoneShade} />
          </linearGradient>
          <clipPath id={clip}>
            <path d={panel} />
          </clipPath>
        </defs>
        <JetDefs id={jets} />
        <ellipse cx="130" cy="204" rx="108" ry="8" fill={`url(#${plinth})`} />
        {/* A panel of summer sky, its frame white like a postcard's. */}
        <path d={panel} fill={R.navy} opacity="0.12" transform="translate(2 5)" />
        <g clipPath={`url(#${clip})`}>
          <rect x="0" y="0" width="260" height="200" fill={`url(#${sky})`} />
          <circle cx="212" cy="44" r="46" fill={`url(#${sun})`} />
          <g className="rep-drift">
            <g transform="translate(118 104) scale(0.5)">
              <Cloud />
            </g>
          </g>
          <g transform="translate(-10 120) scale(0.55)">
            <Cloud />
          </g>
          {/* The trails, oldest at the bottom left, fading into the haze. */}
          {HERO_TRAILS.map((trail) => (
            <g key={trail.dy} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={trail.d} stroke={trail.color} strokeWidth="9" opacity="0.3" />
              <path d={trail.d} stroke={trail.color} strokeWidth="5.5" opacity="0.65" />
              <path d={trail.d} stroke={trail.color} strokeWidth="3" />
            </g>
          ))}
          {HERO_TRAILS.map((trail) => (
            <path key={trail.dy} d={trail.d} stroke={`url(#${fade})`} strokeWidth="10" fill="none" />
          ))}
          {/* A rooftop of travertine with the flag, at the bottom right. */}
          <path d="M150 182 V150 H250 V182 Z" fill={`url(#${stone})`} />
          <path d="M146 150 H254 V144 H146 Z" fill={R.stoneShade} />
          {[160, 176, 192, 208, 224, 240].map((x) => (
            <rect key={x} x={x} y="154" width="7" height="20" rx="3.5" fill={R.stoneDeep} opacity="0.4" />
          ))}
          <g transform="translate(174 82) scale(0.82)">
            <Flag pole={76} />
          </g>
          {/* PoliNetwork's banner over the parapet, beside the flag. */}
          <g transform="translate(214 150) scale(1.1)">
            <PoliNetworkDrape />
          </g>
        </g>
        <path d={panel} fill="none" stroke="white" strokeWidth="4" />
        {/* The jets at the head of the arc, rocking a little in the air. */}
        <g className="rep-bob">
          {HERO_TRAILS.map((trail) => (
            <g
              key={trail.dy}
              transform={`translate(${trail.head.x} ${trail.head.y}) rotate(${trail.head.angle}) scale(0.56)`}
            >
              <Jet id={jets} />
            </g>
          ))}
        </g>
        {/* The cockade, sealing the panel's lower edge like a medal. */}
        <g transform="translate(62 176) scale(1.05)">
          <Cockade logo />
        </g>
        {HERO_SPARKLES.map((sparkle) => (
          <g
            key={sparkle.x}
            transform={`translate(${sparkle.x - sparkle.size / 2} ${sparkle.y - sparkle.size / 2}) scale(${sparkle.size / 20})`}
          >
            <path
              d={SPARKLE_PATH}
              fill={R.gold}
              className="rep-twinkle"
              style={{ animationDelay: `${sparkle.delay}ms` }}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A straw boater with a tricolour band and a little cockade: summer and the holiday. */
function Topper() {
  const id = useSvgId("boater")
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-straw`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={lighter(R.straw, 50)} />
          <stop offset="0.5" stopColor={R.straw} />
          <stop offset="1" stopColor={R.strawDeep} />
        </linearGradient>
      </defs>
      <ellipse
        cx="0"
        cy="0"
        rx="16"
        ry="4.2"
        fill={`url(#${id}-straw)`}
        stroke={R.strawDeep}
        strokeWidth="0.6"
      />
      <path
        d="M-9.5 -0.5 V-9 C-9.5 -11 9.5 -11 9.5 -9 V-0.5 C9.5 1.6 -9.5 1.6 -9.5 -0.5 Z"
        fill={`url(#${id}-straw)`}
      />
      <ellipse
        cx="0"
        cy="-9.6"
        rx="9.5"
        ry="2.2"
        fill={lighter(R.straw, 30)}
        stroke={R.strawDeep}
        strokeWidth="0.5"
      />
      {/* The band: green, white and red. */}
      <path d="M-9.5 -5.6 C-6 -4.4 6 -4.4 9.5 -5.6 V-4.2 C6 -3 -6 -3 -9.5 -4.2 Z" fill={TRI.green} />
      <path d="M-9.5 -4.2 C-6 -3 6 -3 9.5 -4.2 V-2.8 C6 -1.6 -6 -1.6 -9.5 -2.8 Z" fill={TRI.white} />
      <path d="M-9.5 -2.8 C-6 -1.6 6 -1.6 9.5 -2.8 V-1.4 C6 -0.2 -6 -0.2 -9.5 -1.4 Z" fill={TRI.red} />
      <path
        d="M-14 0.6 C-8 2.6 8 2.6 14 0.6"
        stroke={R.strawDeep}
        strokeWidth="0.5"
        fill="none"
        opacity="0.6"
      />
      <path d="M-7 -8.4 C-6 -9.4 -3 -10 0 -10" stroke="white" strokeWidth="0.8" fill="none" opacity="0.6" />
      <g transform="translate(6.4 -3.4) scale(0.17)">
        <Cockade tails={false} />
      </g>
    </g>
  )
}

function Particles() {
  return <Confetti items={BOX_CONFETTI} />
}

const sheen = (light: string, deep: string) => `linear-gradient(180deg, ${light}, ${deep})`

export const republicDayLook: Look = {
  id: "republic-day",
  Scene,
  strip: false,
  // The sky behind the header is a deep summer blue: the header needs its pill.
  night: true,
  cards: true,
  motif: STAR,
  colors: {
    light: R.blueLight,
    main: R.blue,
    deep: R.blueDeep,
    accent: R.gold,
    accentDeep: R.goldDeep,
    accentInk: "oklch(30% 0.06 70)",
    ink: R.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: R.blueDeep, text: "white" },
      { fill: TRI.white, text: R.blueDeep },
      { fill: "oklch(46% 0.12 152)", text: "white" },
      { fill: "oklch(88% 0.05 235)", text: R.blueDeep },
      // A shade deeper than the flag's red, so the small white names read well.
      { fill: "oklch(50% 0.18 24)", text: "white" },
      { fill: R.stone, text: R.blueDeep },
    ],
    mine: { fill: R.gold, text: "oklch(30% 0.06 70)" },
    rim: R.navy,
    seam: "white",
    bulbs: ["white", R.gold, TRI.greenLight, TRI.redLight],
  },
  confetti: [TRI.green, TRI.white, TRI.red, R.gold, R.blue, R.blueLight, "white"],
  bars: {
    // The tricolour sliding by for your own choice: 18px a period, so it loops.
    mine: `repeating-linear-gradient(-45deg, ${TRI.green} 0 6px, ${TRI.white} 6px 12px, ${TRI.red} 12px 18px)`,
    other: `repeating-linear-gradient(-45deg, ${R.blueLight} 0 9px, oklch(85% 0.07 238) 9px 18px)`,
    moving: true,
  },
  words: {
    kind: "pills",
    strong: { fill: sheen("oklch(62% 0.15 252)", R.blueDeep), text: "white" },
    weak: { fill: sheen("white", "oklch(90% 0.04 235)"), text: R.blueDeep },
    mine: { fill: sheen(R.goldLight, R.gold), text: "oklch(30% 0.06 70)" },
    cap: null,
  },
  podium: [
    { fill: sheen(R.goldLight, R.goldDeep), text: "oklch(30% 0.06 70)" },
    { fill: sheen("oklch(62% 0.15 252)", R.blueDeep), text: "white" },
    { fill: sheen("white", "oklch(86% 0.05 235)"), text: R.blueDeep },
  ],
  Hero,
  Topper,
  Particles,
}
