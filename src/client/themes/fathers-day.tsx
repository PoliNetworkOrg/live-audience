import type { CSSProperties } from "react"
import { SPARKLE_PATH } from "../../activities/secret-santa/decorations.tsx"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./fathers-day.css"

/**
 * Festa del papà, 19 March, San Giuseppe: a warm kitchen morning. Cream and caramel light, a
 * wooden table along the bottom with a plate of zeppole di San Giuseppe (piped choux, custard, an
 * amarena cherry in its syrup, icing sugar) and a mug of coffee steaming; icing sugar drifting down.
 * On the waiting screen two zeppole on a plate, a gift box tied with a necktie and dad's mug.
 * Caramel and toffee as the main colours, custard yellow and amarena red as accents.
 *
 * PoliNetwork's part: the necktie, in PoliNetwork blue with the network woven in white, hanging
 * below the header and tied round the gift; the logo glazed on dad's mug, in the scene and on the
 * waiting screen.
 */

const F = {
  // The kitchen: cream, linen, a morning glow…
  cream: "oklch(96.5% 0.022 78)",
  linen: "oklch(92.5% 0.034 68)",
  glow: "oklch(95% 0.055 80)",
  // …caramel and toffee, down to cocoa…
  caramelLight: "oklch(83% 0.09 70)",
  caramel: "oklch(70% 0.12 62)",
  toffee: "oklch(55% 0.11 50)",
  cocoa: "oklch(36% 0.065 45)",
  espresso: "oklch(27% 0.04 40)",
  // …choux pastry, custard and amarena…
  pastryLight: "oklch(88% 0.08 80)",
  pastry: "oklch(77% 0.12 70)",
  pastryDeep: "oklch(60% 0.12 55)",
  custardLight: "oklch(96% 0.09 100)",
  custard: "oklch(89% 0.14 92)",
  custardDeep: "oklch(78% 0.15 80)",
  amarenaLight: "oklch(60% 0.2 18)",
  amarena: "oklch(43% 0.17 16)",
  syrup: "oklch(32% 0.12 12)",
  // …the table and the china.
  wood: "oklch(62% 0.09 55)",
  woodDeep: "oklch(46% 0.08 48)",
  china: "oklch(98.5% 0.006 85)",
  chinaShade: "oklch(88% 0.02 75)",
  white: "oklch(100% 0 0)",
}

const r1 = (value: number) => Math.round(value * 10) / 10

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** A necktie in the 0 0 20 20 box: the knot and the blade. */
const TIE = "M7.2 0.6 H12.8 L11.6 4.4 H8.4 Z M8.4 5 H11.6 L14 15.6 L10 19.6 L6 15.6 Z"

/** A soft scalloped ball round (cx, cy): a custard rosette seen from above. */
function puff(cx: number, cy: number, rx: number, ry: number, bumps: number, turn = 0) {
  const at = (angle: number, k: number) =>
    `${r1(cx + Math.cos(angle) * rx * k)} ${r1(cy + Math.sin(angle) * ry * k)}`
  const step = (Math.PI * 2) / bumps
  let d = `M${at(turn, 0.86)}`
  for (let i = 0; i < bumps; i++) {
    const a = turn + i * step
    d += ` Q${at(a + step / 2, 1.12)} ${at(a + step, 0.86)}`
  }
  return `${d} Z`
}

// ---- a zeppola ---------------------------------------------------------------------------------

/**
 * The piped ridges of the choux ring: lines from the inside to the outside of the ring, twisted a
 * little, as the star nozzle leaves them. Seen from slightly above, so in an ellipse.
 */
const RIDGES = (() => {
  let shade = ""
  let light = ""
  const count = 26
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const b = a + 0.42
    const inner = { x: Math.cos(a) * 14, y: Math.sin(a) * 6.6 - 1 }
    const outer = { x: Math.cos(b) * 29, y: Math.sin(b) * 13.6 }
    const mid = { x: Math.cos(a + 0.26) * 23, y: Math.sin(a + 0.26) * 11.4 - 1.6 }
    const line = `M${r1(inner.x)} ${r1(inner.y)} Q${r1(mid.x)} ${r1(mid.y)} ${r1(outer.x)} ${r1(outer.y)} `
    shade += line
    // The lit edge of each ridge, a little to one side.
    light += `M${r1(inner.x - 0.6)} ${r1(inner.y - 0.8)} Q${r1(mid.x - 0.8)} ${r1(mid.y - 1.2)} ${r1(outer.x - 0.8)} ${r1(outer.y - 1)} `
  }
  return { shade, light }
})()

/** Icing sugar on the ring: specks where the ring is. */
const SUGAR = Array.from({ length: 34 }, (_, i) => {
  const a = scatter(i, 3) * Math.PI * 2
  const k = 0.55 + scatter(i, 4) * 0.4
  return {
    x: r1(Math.cos(a) * 28 * k),
    y: r1(Math.sin(a) * 13 * k - 1.5),
    r: r1(0.45 + scatter(i, 5) * 0.6),
  }
}).filter((speck) => (speck.x / 14) ** 2 + ((speck.y + 1) / 6.6) ** 2 > 1.1)

const CUSTARD = puff(0, -4, 12.5, 7.4, 9, 0.3)
const CUSTARD_SWIRL = "M-7 -3 C-6 -8 4 -9 7 -5 C9 -2 4 1 -1 0 C-5 -1 -4 -5 0 -5.4 C3 -5.6 4 -3 2 -2"

/** Gradients a zeppola needs; give each drawing its own `id`. */
function ZeppolaDefs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-top`} cx="0.38" cy="0.3" r="0.8">
        <stop offset="0" stopColor={F.pastryLight} />
        <stop offset="0.55" stopColor={F.pastry} />
        <stop offset="1" stopColor={F.pastryDeep} />
      </radialGradient>
      <linearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={F.pastryDeep} />
        <stop offset="1" stopColor={mix(F.pastryDeep, F.cocoa, 60)} />
      </linearGradient>
      <radialGradient id={`${id}-cream`} cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor={F.custardLight} />
        <stop offset="0.6" stopColor={F.custard} />
        <stop offset="1" stopColor={F.custardDeep} />
      </radialGradient>
      <radialGradient id={`${id}-cherry`} cx="0.34" cy="0.3" r="0.75">
        <stop offset="0" stopColor={F.amarenaLight} />
        <stop offset="0.6" stopColor={F.amarena} />
        <stop offset="1" stopColor={F.syrup} />
      </radialGradient>
    </defs>
  )
}

/** A zeppola di San Giuseppe centred on (0, 0), about 64 wide, seen from a little above. */
function Zeppola({ id }: { id: string }) {
  return (
    <g>
      <ellipse cx="0" cy="13" rx="31" ry="6" fill={F.cocoa} opacity="0.14" />
      {/* The ring: its side in shade, then its top, the piped ridges and the hollow. */}
      <ellipse cx="0" cy="6.5" rx="31.5" ry="15.8" fill={`url(#${id}-side)`} />
      <ellipse cx="0" cy="0" rx="31" ry="14.6" fill={`url(#${id}-top)`} />
      {/* The puffed crest of the ring catching the light, the hollow in shade. */}
      <ellipse
        cx="0"
        cy="-0.6"
        rx="21.6"
        ry="10"
        fill="none"
        stroke={F.pastryLight}
        strokeWidth="9"
        opacity="0.45"
      />
      <ellipse
        cx="-2"
        cy="-2"
        rx="21"
        ry="9.4"
        fill="none"
        stroke={F.white}
        strokeWidth="2.6"
        opacity="0.28"
        strokeDasharray="30 200"
        strokeDashoffset="-70"
      />
      <path
        d={RIDGES.shade}
        stroke={F.pastryDeep}
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d={RIDGES.light}
        stroke={F.pastryLight}
        strokeWidth="0.8"
        fill="none"
        strokeLinecap="round"
        opacity="0.75"
      />
      <ellipse cx="0" cy="-1" rx="13" ry="6" fill={F.pastryDeep} opacity="0.5" />
      {SUGAR.map((speck) => (
        <circle
          key={`${speck.x}-${speck.y}`}
          cx={speck.x}
          cy={speck.y}
          r={speck.r}
          fill={F.white}
          opacity="0.92"
        />
      ))}
      {/* The custard rosette, the amarena cherry and its syrup running down. */}
      <path d={CUSTARD} fill={`url(#${id}-cream)`} />
      <path
        d={CUSTARD_SWIRL}
        stroke={F.custardDeep}
        strokeWidth="0.9"
        fill="none"
        opacity="0.6"
        strokeLinecap="round"
      />
      {/* The custard swelling up in a dome under the cherry. */}
      <path d="M-10 -5 C-9 -14 9 -14 10 -5 C6 -2.6 -6 -2.6 -10 -5 Z" fill={`url(#${id}-cream)`} />
      <path
        d="M-7 -8 C-5 -11.4 0 -12 3 -11.4"
        stroke={F.custardLight}
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      {/* Syrup pooling round the cherry and running down the custard. */}
      <path
        d="M-6.4 -9 C-6 -12 6 -12 6.4 -9 C6 -7.2 4.2 -6.6 3.6 -4 C3.4 -1.6 3.2 0.8 2 1 C0.8 1.2 0.8 -1.4 0.6 -4 C0.2 -6.6 -5.8 -7 -6.4 -9 Z"
        fill={F.syrup}
        opacity="0.9"
      />
      <circle cx="0" cy="-12.6" r="6.4" fill={`url(#${id}-cherry)`} />
      <ellipse
        cx="-1.9"
        cy="-13"
        rx="1.7"
        ry="1.1"
        fill={F.white}
        opacity="0.75"
        transform="rotate(-30 -1.9 -13)"
      />
      <circle cx="2.4" cy="-8.6" r="0.6" fill={F.white} opacity="0.4" />
    </g>
  )
}

// ---- a necktie with the network --------------------------------------------------------------

/** The tie's fabric: PoliNetwork blue, the network woven in white, in diagonal rows. */
function TieDefs({ id }: { id: string }) {
  return (
    <defs>
      <pattern
        id={`${id}-weave`}
        width="9"
        height="9"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-28)"
      >
        <rect width="9" height="9" fill={PN.blue} />
        <path d="M0 0 H9" stroke={PN.navy} strokeWidth="1.4" />
        <PnNetwork
          transform="translate(4.5 5.2) scale(0.26)"
          color={PN.white}
          dotted={false}
          opacity="0.85"
        />
      </pattern>
      <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="white" stopOpacity="0.32" />
        <stop offset="0.45" stopColor="white" stopOpacity="0" />
        <stop offset="1" stopColor="black" stopOpacity="0.22" />
      </linearGradient>
    </defs>
  )
}

/** A necktie hanging from its knot at (0, 0), `len` long. */
function Tie({ id, len = 60 }: { id: string; len?: number }) {
  const blade = `M-3.6 8 L-8.4 ${len - 8} L0 ${len} L8.4 ${len - 8} L3.6 8 Z`
  return (
    <g>
      <path d={blade} fill={`url(#${id}-weave)`} />
      <path d={blade} fill={`url(#${id}-shine)`} />
      <path
        d={`M-8.4 ${len - 8} L0 ${len} L8.4 ${len - 8}`}
        stroke={PN.navy}
        strokeWidth="0.8"
        fill="none"
        strokeLinejoin="round"
      />
      {/* The knot, a little shinier than the blade. */}
      <path d="M-5.6 -0.6 H5.6 L3.8 8.6 H-3.8 Z" fill={PN.blue} />
      <path d="M-5.6 -0.6 H5.6 L3.8 8.6 H-3.8 Z" fill={`url(#${id}-shine)`} />
      <path d="M-3.6 8.4 C-1 9.6 1 9.6 3.6 8.4" stroke={PN.navy} strokeWidth="0.9" fill="none" />
    </g>
  )
}

// ---- dad's mug --------------------------------------------------------------------------------

const STEAM = [
  "M-6 -30 C-10 -38 -2 -42 -6 -50 C-9 -56 -4 -60 -6 -66",
  "M3 -30 C-1 -38 7 -44 3 -52 C0 -58 5 -62 3 -68",
  "M11 -30 C8 -36 14 -40 11 -46",
]

/** A cream ceramic mug of coffee standing on (0, 26), about 56 wide with the handle, the logo glazed on. */
function Mug({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-china`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={F.white} />
          <stop offset="0.45" stopColor={F.china} />
          <stop offset="1" stopColor={F.chinaShade} />
        </linearGradient>
        <radialGradient id={`${id}-coffee`} cx="0.4" cy="0.4" r="0.7">
          <stop offset="0" stopColor={F.toffee} />
          <stop offset="1" stopColor={F.espresso} />
        </radialGradient>
      </defs>
      <ellipse cx="2" cy="26" rx="27" ry="4.5" fill={F.cocoa} opacity="0.16" />
      <path
        d="M18 -14 C34 -16 34 12 17 10"
        stroke={F.chinaShade}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M18 -14 C32 -15 32 10 17 9"
        stroke={F.china}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M-20 -24 V16 C-20 22 -14 26 -8 26 H8 C14 26 20 22 20 16 V-24 Z" fill={`url(#${id}-china)`} />
      <ellipse cx="0" cy="-24" rx="20" ry="4.6" fill={F.chinaShade} />
      <ellipse cx="0" cy="-23.4" rx="17.6" ry="3.6" fill={`url(#${id}-coffee)`} />
      <path d="M-15 -20 V14" stroke="white" strokeWidth="2.4" opacity="0.7" strokeLinecap="round" />
      <PnLogo x={0.5} y={1} size={21} />
    </g>
  )
}

function Steam({ scale = 1 }: { scale?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeWidth={2.2 / scale}>
      {STEAM.map((d, i) => (
        <path
          key={d}
          d={d}
          stroke={F.white}
          className="papa-steam"
          style={{ animationDelay: `${i * -1.3}s` }}
        />
      ))}
    </g>
  )
}

// ---- the scene ---------------------------------------------------------------------------------

/** Icing sugar drifting down: soft white specks with a warm edge so they read on cream. */
function sugar(count: number, salt: number, fall: string) {
  return Array.from({ length: count }, (_, i) => {
    const layer = i % 3
    return {
      left: r1(scatter(i, salt) * 100),
      size: ([4, 6, 8][layer] as number) + Math.round(scatter(i, salt + 1) * 2),
      opacity: [0.6, 0.8, 1][layer] as number,
      duration: r1(([24, 19, 15][layer] as number) + scatter(i, salt + 2) * 6),
      delay: r1(-scatter(i, salt + 3) * 28),
      drift: Math.round((scatter(i, salt + 4) - 0.5) * 60),
      fall,
    }
  })
}

const SCENE_SUGAR = sugar(22, 5, "calc(100svh + 2rem)")
const BOX_SUGAR = sugar(14, 23, "17rem")

function SugarFall({ items }: { items: ReturnType<typeof sugar> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((speck, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          className="papa-fall absolute -top-3 block rounded-full"
          style={
            {
              left: `${speck.left}%`,
              width: speck.size,
              height: speck.size,
              opacity: speck.opacity,
              background: `radial-gradient(circle at 40% 35%, ${F.white} 45%, ${F.linen} 75%, ${mix(F.caramelLight, "transparent", 60)})`,
              animationDuration: `${speck.duration}s`,
              animationDelay: `${speck.delay}s`,
              "--drift": `${speck.drift}px`,
              "--fall": speck.fall,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

/** The wooden table along the bottom, a plate of zeppole and dad's mug on it. */
function Table() {
  const id = useSvgId("papa-table")
  const z = useSvgId("papa-zeppola")
  const mug = useSvgId("papa-mug")
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 120"
      preserveAspectRatio="xMidYMax meet"
      className="absolute bottom-0 left-1/2 aspect-[400/120] h-[min(150px,19svh)] -translate-x-1/2"
      overflow="visible"
    >
      <defs>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(F.wood, "white", 80)} />
          <stop offset="1" stopColor={F.wood} />
        </linearGradient>
        <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={F.woodDeep} />
          <stop offset="1" stopColor={mix(F.woodDeep, F.espresso, 50)} />
        </linearGradient>
        <radialGradient id={`${id}-plate`} cx="0.45" cy="0.35" r="0.7">
          <stop offset="0" stopColor={F.white} />
          <stop offset="0.7" stopColor={F.china} />
          <stop offset="1" stopColor={F.chinaShade} />
        </radialGradient>
      </defs>
      {/* The table top, its grain, and its edge. */}
      <path d="M-400 70 H800 V104 H-400 Z" fill={`url(#${id}-top)`} />
      <path
        d="M-400 80 C-200 78 0 84 200 80 S600 82 800 79 M-400 92 C-100 90 100 95 300 91 S700 93 800 91"
        stroke={F.woodDeep}
        strokeWidth="1"
        fill="none"
        opacity="0.25"
      />
      <path d="M-400 70 H800" stroke="white" strokeWidth="1.4" opacity="0.5" />
      <path d="M-400 104 H800 V130 H-400 Z" fill={`url(#${id}-edge)`} />
      {/* The plate of zeppole, on the left. */}
      <g transform="translate(100 82)">
        <ellipse cx="0" cy="6" rx="66" ry="14" fill={F.cocoa} opacity="0.14" />
        <ellipse cx="0" cy="0" rx="64" ry="15" fill={`url(#${id}-plate)`} />
        <ellipse cx="0" cy="-1" rx="46" ry="10" fill="none" stroke={F.chinaShade} strokeWidth="1.2" />
        <ZeppolaDefs id={z} />
        <g transform="translate(-22 -12) scale(0.78)">
          <Zeppola id={z} />
        </g>
        <g transform="translate(24 -10) scale(0.82)">
          <Zeppola id={z} />
        </g>
      </g>
      {/* Dad's mug, steaming, on the right. */}
      <g transform="translate(302 52) scale(0.95)">
        <Steam />
        <Mug id={mug} />
      </g>
    </svg>
  )
}

const GLINTS = [
  { left: "20%", top: "24%", size: 9, delay: 0 },
  { left: "86%", top: "56%", size: 11, delay: 1500 },
  { left: "8%", top: "64%", size: 8, delay: 2600 },
  { left: "62%", top: "16%", size: 7, delay: 900 },
]

/** The PoliNetwork tie, hanging from a little wooden peg below the header on the right. */
function HangingTie() {
  const id = useSvgId("papa-tie")
  return (
    <svg aria-hidden viewBox="-24 -20 48 74" className="block w-full" overflow="visible">
      <TieDefs id={id} />
      {/* A wooden coat hanger: its brass hook, the shoulders and the bar. */}
      <path
        d="M0 -6 V-12 C0 -16 4 -17 5 -14"
        stroke={F.toffee}
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M0 -6 L-21 6 C-22.6 7 -22 8.6 -20 8.6 H20 C22 8.6 22.6 7 21 6 Z" fill={F.wood} />
      <path d="M0 -4.4 L-18 6 H18 Z" fill={F.cream} />
      <path d="M-20 7.6 L0 -5.4 L20 7.6" stroke={mix(F.wood, "white", 60)} strokeWidth="0.8" fill="none" />
      {/* The tie folded over the bar. */}
      <path d="M-4.6 8.6 H4.6 V3 C4.6 1.6 -4.6 1.6 -4.6 3 Z" fill={PN.navy} />
      <g transform="translate(0 6)">
        <Tie id={id} len={46} />
      </g>
    </svg>
  )
}

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: F.cream }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(38rem 24rem at 12% 6%, ${mix(F.glow, "transparent", 90)}, transparent 70%), radial-gradient(42rem 26rem at 92% 70%, ${mix(F.caramelLight, "transparent", 35)}, transparent 70%), linear-gradient(165deg, ${F.cream} 0%, ${F.linen} 70%, oklch(89% 0.045 62) 100%)`,
        }}
      >
        {/* A faint shirt stripe across the wall. */}
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            background: `repeating-linear-gradient(90deg, transparent 0 34px, ${mix(F.caramelLight, "transparent", 45)} 34px 36px, transparent 36px 44px, ${mix(F.caramelLight, "transparent", 25)} 44px 45px)`,
          }}
        />
        <div
          className="papa-swing absolute w-[min(17vw,70px)]"
          style={{ right: "6%", top: "max(4.4rem, 8.5svh)", transformOrigin: "50% 0" }}
        >
          <HangingTie />
        </div>
        {GLINTS.map((glint) => (
          <svg
            aria-hidden
            key={glint.left}
            viewBox="0 0 20 20"
            className="absolute"
            style={{ left: glint.left, top: glint.top, width: glint.size }}
          >
            <path
              d={SPARKLE_PATH}
              fill={F.caramel}
              className="papa-twinkle"
              style={{ animationDelay: `${glint.delay}ms` }}
            />
          </svg>
        ))}
        <Table />
        <SugarFall items={SCENE_SUGAR} />
      </div>
    </div>
  )
}

// ---- the waiting picture -----------------------------------------------------------------------

function Hero() {
  const id = useSvgId("papa-hero")
  const z = useSvgId("papa-hero-z")
  const tie = useSvgId("papa-hero-tie")
  const mug = useSvgId("papa-hero-mug")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="14 50 232 152" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={`${id}-halo`} cx="0.5" cy="0.45" r="0.5">
            <stop offset="0" stopColor={F.white} />
            <stop offset="0.5" stopColor={F.glow} />
            <stop offset="1" stopColor={F.linen} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-plate`} cx="0.45" cy="0.35" r="0.7">
            <stop offset="0" stopColor={F.white} />
            <stop offset="0.7" stopColor={F.china} />
            <stop offset="1" stopColor={F.chinaShade} />
          </radialGradient>
          <linearGradient id={`${id}-box`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={F.caramelLight} />
            <stop offset="1" stopColor={F.caramel} />
          </linearGradient>
          <linearGradient id={`${id}-lid`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix(F.caramelLight, "white", 60)} />
            <stop offset="1" stopColor={F.caramelLight} />
          </linearGradient>
          <radialGradient id={`${id}-floor`}>
            <stop offset="0" stopColor={F.cocoa} stopOpacity="0.22" />
            <stop offset="1" stopColor={F.cocoa} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="130" cy="98" r="106" fill={`url(#${id}-halo)`} />
        <ellipse cx="130" cy="192" rx="112" ry="10" fill={`url(#${id}-floor)`} />
        {/* The gift box at the back on the left, tied with the PoliNetwork tie. */}
        <g transform="translate(62 124)">
          <TieDefs id={tie} />
          <path
            d="M-34 -16 H34 V50 C34 53 32 55 29 55 H-29 C-32 55 -34 53 -34 50 Z"
            fill={`url(#${id}-box)`}
          />
          <path d="M-34 -16 H34 V50" fill="none" stroke={F.toffee} strokeWidth="0.8" opacity="0.4" />
          {/* The tie goes round the box like a ribbon: up the front, the knot on the lid's edge. */}
          <rect x="-4.6" y="-24" width="9.2" height="79" fill={`url(#${tie}-weave)`} />
          <rect x="-4.6" y="-24" width="9.2" height="79" fill={`url(#${tie}-shine)`} />
          <path d="M-38 -30 H38 V-14 H-38 Z" fill={`url(#${id}-lid)`} />
          <path d="M-38 -14 H38" stroke={F.toffee} strokeWidth="1" opacity="0.4" />
          <path d="M-36 -28.6 H36" stroke="white" strokeWidth="1.2" opacity="0.7" />
          <rect x="-4.6" y="-30" width="9.2" height="16" fill={`url(#${tie}-weave)`} />
          <g transform="translate(3 -20) rotate(-14)">
            <Tie id={tie} len={50} />
          </g>
        </g>
        {/* Dad's mug at the back on the right, steaming. */}
        <g transform="translate(200 128) scale(1.15)">
          <Steam scale={1.15} />
          <Mug id={mug} />
        </g>
        {/* The plate of zeppole in front. */}
        <g transform="translate(132 170)">
          <ellipse cx="0" cy="5" rx="76" ry="17" fill={F.cocoa} opacity="0.15" />
          <ellipse cx="0" cy="0" rx="74" ry="18" fill={`url(#${id}-plate)`} />
          <ellipse cx="0" cy="-1" rx="54" ry="12" fill="none" stroke={F.chinaShade} strokeWidth="1.3" />
          <path
            d="M-64 -6 C-40 -15 30 -16 56 -9"
            stroke="white"
            strokeWidth="1.6"
            fill="none"
            opacity="0.8"
          />
          <ZeppolaDefs id={z} />
          <g transform="translate(-26 -16) scale(0.92)">
            <Zeppola id={z} />
          </g>
          <g transform="translate(24 -8) scale(1.02)">
            <Zeppola id={z} />
          </g>
        </g>
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A coppola, dad's flat cap, in caramel tweed: for the piggy bank and friends. */
function Topper() {
  const id = useSvgId("papa-cap")
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={F.caramelLight} />
          <stop offset="0.6" stopColor={F.caramel} />
          <stop offset="1" stopColor={F.toffee} />
        </radialGradient>
      </defs>
      {/* The peak, then the crown sloping forward over it. */}
      <path d="M2 2 C8 0 16 1 18 4 C14 6.6 6 6 1 4.6 Z" fill={F.toffee} />
      <path d="M-14 3 C-15 -5 -6 -10 4 -8.6 C11 -7.6 16 -3 15 2 C8 4.4 -6 5 -14 3 Z" fill={`url(#${id})`} />
      <path
        d="M-11 -2 L-9 -4 M-6 -4 L-4 -6 M-1 -5 L1 -7 M4 -5 L6 -7 M9 -3 L11 -5 M-8 1 L-6 -1 M-2 0 L0 -2 M4 0 L6 -2 M10 0 L12 -2"
        stroke={F.toffee}
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path d="M-14 3 C-6 5 8 4.4 15 2" stroke={F.cocoa} strokeWidth="1" fill="none" opacity="0.5" />
      <circle cx="0" cy="-8.4" r="1.2" fill={F.toffee} />
    </g>
  )
}

function Particles() {
  return <SugarFall items={BOX_SUGAR} />
}

const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const fathersDayLook: Look = {
  id: "fathers-day",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: TIE,
  colors: {
    light: F.caramelLight,
    main: F.caramel,
    deep: F.toffee,
    accent: F.custard,
    accentDeep: F.custardDeep,
    accentInk: F.cocoa,
    ink: "oklch(40% 0.08 48)",
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: F.toffee, text: F.white },
      { fill: F.custard, text: F.cocoa },
      { fill: PN.navy, text: F.white },
      { fill: F.pastryLight, text: F.cocoa },
      { fill: F.amarena, text: F.white },
      { fill: F.caramelLight, text: F.cocoa },
    ],
    mine: { fill: F.custardLight, text: F.cocoa },
    rim: F.cocoa,
    seam: F.cream,
    bulbs: [F.custard, F.white, F.custardLight, F.caramelLight],
  },
  confetti: [F.caramel, F.custard, F.amarena, PN.blue, F.white, F.pastry, F.toffee],
  bars: {
    mine: sheen(F.caramel, F.toffee),
    other: sheen(F.custardLight, F.custard),
    moving: false,
  },
  words: {
    kind: "free",
    inks: [F.toffee, F.amarena, PN.navy, F.cocoa, "oklch(52% 0.12 60)", PN.blue],
    highlight: mix(F.custard, "transparent", 70),
  },
  podium: [
    { fill: sheen(F.custardLight, F.custardDeep), text: F.cocoa },
    { fill: sheen(F.pastryLight, F.pastry), text: F.cocoa },
    { fill: sheen(F.caramel, F.toffee), text: F.white },
  ],
  Hero,
  Topper,
  Particles,
}
