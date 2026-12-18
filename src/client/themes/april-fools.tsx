import type { CSSProperties } from "react"
import { mix, useSvgId } from "./art.tsx"
import { PN, PnLogo, PnNetwork } from "./pn-logo.tsx"
import type { Look } from "./types.ts"
import "./april-fools.css"

/**
 * Pesce d'aprile, 1 April: the Italian prank of taping a paper fish to someone's back without them
 * noticing. Everything is cut from coloured paper, with soft paper shadows: a sunny sky with a paper
 * sun and clouds, a sea of layered paper waves with paper fish and a paper boat. Coral as the main
 * hue, sunny yellow as the accent, mint and aqua around. PoliNetwork's touches: the fish taped to the
 * student's back is cut from PoliNetwork-blue paper with the network drawn on in white pen; a
 * PoliNetwork flyer is pinned on the noticeboard; in the sea the blue fish now and then leaps out of
 * the waves.
 */

const F = {
  paper: "oklch(97.5% 0.018 92)",
  paperShade: "oklch(91% 0.03 86)",
  skyTop: "oklch(91% 0.05 62)",
  sky: "oklch(95.5% 0.035 85)",
  coralLight: "oklch(80% 0.11 35)",
  coral: "oklch(69% 0.16 33)",
  coralDeep: "oklch(53% 0.15 30)",
  sunLight: "oklch(95% 0.09 98)",
  sun: "oklch(88% 0.15 92)",
  sunDeep: "oklch(74% 0.15 78)",
  mintLight: "oklch(91% 0.06 168)",
  mint: "oklch(84% 0.09 170)",
  aqua: "oklch(78% 0.09 195)",
  teal: "oklch(66% 0.1 200)",
  tealDeep: "oklch(50% 0.09 212)",
  lilac: "oklch(78% 0.08 300)",
  lilacDeep: "oklch(60% 0.1 300)",
  cork: "oklch(73% 0.075 66)",
  corkDeep: "oklch(62% 0.08 58)",
  frame: "oklch(58% 0.07 55)",
  skin: "oklch(82% 0.06 55)",
  skinDeep: "oklch(70% 0.07 45)",
  hair: "oklch(34% 0.05 45)",
  hairLight: "oklch(46% 0.06 50)",
  hoodieLight: "oklch(88% 0.08 170)",
  hoodie: "oklch(78% 0.1 172)",
  hoodieDeep: "oklch(60% 0.09 180)",
  steel: "oklch(86% 0.01 250)",
  steelDeep: "oklch(64% 0.015 250)",
  tape: "oklch(95% 0.035 88)",
  ink: "oklch(36% 0.09 32)",
  shadow: "oklch(30% 0.04 40)",
  white: "oklch(99.5% 0.004 95)",
}

/** A fish facing left, in a 0 0 20 20 box: the theme's symbol. */
const FISH =
  "M0.6 10 C3.4 5.4 9.6 4.4 13.6 8.4 L19.4 4.6 C18.4 8 18.4 12 19.4 15.4 L13.6 11.6 C9.6 15.6 3.4 14.6 0.6 10 Z"

/** The paper fish's outline, facing left, centred on (0, 0), 40 long. */
const FISH_BODY =
  "M-20 0 C-14 -9.4 2 -11 10.4 -3.2 L19.6 -9.6 C17.8 -3.4 17.8 3.4 19.6 9.6 L10.4 3.2 C2 11 -14 9.4 -20 0 Z"
const FISH_FIN = "M-6 -7.6 C-3 -12 3 -12.4 5 -7.4 Z"

/** Deterministic pseudo-random numbers, so things look scattered but never jump on re-render. */
function scatter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

// ---- paper pieces ---------------------------------------------------------------------------------

/**
 * A fish cut out of coloured paper, facing left, centred on (0, 0) and 40 long: its paper shadow,
 * a fin, an eye and a few pen strokes for the gills and scales. `network` draws PoliNetwork's
 * network on it in white pen instead of the scales.
 */
function PaperFish({
  color,
  network = false,
  shadow = true,
}: {
  color: string
  network?: boolean
  shadow?: boolean
}) {
  const id = useSvgId("pesce-paper")
  const pen = network ? F.white : mix(color, "black", 60)
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor={mix(color, "white", 78)} />
          <stop offset="0.6" stopColor={color} />
          <stop offset="1" stopColor={mix(color, "black", 88)} />
        </linearGradient>
      </defs>
      {shadow && (
        <g transform="translate(1.4 2)" fill={F.shadow} opacity="0.2">
          <path d={FISH_BODY} />
          <path d={FISH_FIN} />
        </g>
      )}
      <path d={FISH_FIN} fill={mix(color, "black", 82)} />
      <path d={FISH_BODY} fill={`url(#${id})`} />
      <path
        d="M-8.6 -6.4 C-6 -2 -6 2 -8.6 6.4"
        stroke={pen}
        strokeWidth="0.9"
        fill="none"
        strokeLinecap="round"
        opacity="0.8"
      />
      {network ? (
        <PnNetwork color={F.white} nodeScale={1.1} transform="translate(2 0.4) scale(0.68)" />
      ) : (
        <g stroke={pen} strokeWidth="0.8" fill="none" strokeLinecap="round" opacity="0.55">
          <path d="M-3 -3 Q-1 -1 -3 1 M1 -4 Q3 -2 1 0 M1 1 Q3 3 1 5 M5 -2 Q7 0 5 2" />
        </g>
      )}
      <circle cx="-13.4" cy="-1.6" r="2.2" fill={F.white} />
      <circle cx="-13.8" cy="-1.6" r="1.1" fill={F.ink} />
      <path
        d="M12.6 -1.8 L17 -4.4 M12.6 1.8 L17 4.4"
        stroke={pen}
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.6"
      />
    </g>
  )
}

/** A strip of sticky tape centred on (0, 0), `w` long, its ends torn. */
function Tape({ w, angle = 0 }: { w: number; angle?: number }) {
  const h = 5.4
  const x0 = -w / 2
  const x1 = w / 2
  const teeth = (x: number, dir: number) =>
    [0, 1, 2, 3].map((k) => `L${x + dir * (k % 2 ? 0.9 : 0)} ${-h / 2 + (h * (k + 1)) / 4}`).join(" ")
  return (
    <g transform={`rotate(${angle})`}>
      <path
        d={`M${x0} ${-h / 2} H${x1} ${teeth(x1, -1)} H${x0} ${[3, 2, 1, 0].map((k) => `L${x0 + (k % 2 ? 0.9 : 0)} ${-h / 2 + (h * k) / 4}`).join(" ")} Z`}
        fill={F.tape}
        opacity="0.82"
      />
      <path d={`M${x0 + 1} ${-h / 2 + 0.8} H${x1 - 1}`} stroke="white" strokeWidth="0.8" opacity="0.7" />
    </g>
  )
}

/** A white paper boat, its keel at (0, 0), about 30 wide. */
function PaperBoat() {
  return (
    <g>
      <path d="M-15 -6 L15 -6 L10 1 H-10 Z" fill={F.shadow} opacity="0.15" transform="translate(1 1.6)" />
      <path d="M-2 -6 L0 -22 L10 -6 Z" fill={F.paperShade} />
      <path d="M-2 -6 L0 -22 L-8 -6 Z" fill={F.white} />
      <path d="M-15 -6 L15 -6 L10 1 H-10 Z" fill={F.white} />
      <path d="M-15 -6 L0 -6 L-10 1 Z" fill={F.paperShade} opacity="0.6" />
      <path d="M0 -6 V1" stroke={F.paperShade} strokeWidth="0.6" />
    </g>
  )
}

/** A paper sun: a disc with a ring of rays, in a -30..30 box; the rays turn slowly. */
function PaperSun() {
  const id = useSvgId("pesce-sun")
  const rays = Array.from({ length: 12 }, (_, i) => i * 30)
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.38" cy="0.34" r="0.75">
          <stop offset="0" stopColor={F.sunLight} />
          <stop offset="0.6" stopColor={F.sun} />
          <stop offset="1" stopColor={F.sunDeep} />
        </radialGradient>
      </defs>
      <g className="pesce-turn">
        {rays.map((angle, i) => (
          <path
            key={angle}
            d="M-4.4 -19 L0 -29 L4.4 -19 Z"
            fill={i % 2 ? F.sunDeep : F.sun}
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
      <circle cx="1.4" cy="2" r="19" fill={F.shadow} opacity="0.15" />
      <circle r="19" fill={`url(#${id})`} />
      <circle r="14" fill="none" stroke={F.sunLight} strokeWidth="1" strokeDasharray="2 2.6" opacity="0.8" />
    </g>
  )
}

/** A paper cloud in a 0 0 100 44 box, with its shadow. */
function PaperCloud() {
  const d =
    "M8 38 C2 38 2 28 10 27 C10 17 24 13 31 20 C35 8 56 6 61 19 C68 12 82 15 82 26 C92 25 96 38 88 38 Z"
  return (
    <g>
      <path d={d} fill={F.shadow} opacity="0.12" transform="translate(2 3)" />
      <path d={d} fill={F.white} />
      <path
        d="M14 33 C30 35 60 35 84 33"
        stroke={F.sky}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

// ---- the scene: a paper sea ---------------------------------------------------------------------------

/** The paper waves, back to front: colour, crest path (viewBox 0 0 400 100), height in the sea. */
const WAVES = [
  {
    color: F.mintLight,
    top: "0%",
    d: "M0 18 Q25 4 50 18 T100 18 T150 18 T200 18 T250 18 T300 18 T350 18 T400 18 T450 18 V100 H0 Z",
  },
  {
    color: F.mint,
    top: "22%",
    d: "M0 20 Q30 6 60 20 T120 20 T180 20 T240 20 T300 20 T360 20 T420 20 V100 H0 Z",
  },
  {
    color: F.aqua,
    top: "44%",
    d: "M0 18 Q22 6 44 18 T88 18 T132 18 T176 18 T220 18 T264 18 T308 18 T352 18 T396 18 T440 18 V100 H0 Z",
  },
  { color: F.teal, top: "62%", d: "M0 20 Q34 4 68 20 T136 20 T204 20 T272 20 T340 20 T408 20 V100 H0 Z" },
  {
    color: F.tealDeep,
    top: "84%",
    d: "M0 18 Q26 6 52 18 T104 18 T156 18 T208 18 T260 18 T312 18 T364 18 T416 18 V100 H0 Z",
  },
]

/** Fish swimming between the waves: behind which wave, where, which colour, which way. */
const SWIMMERS = [
  { layer: 1, left: "10%", color: F.coral, size: 2.2, flip: false, delay: 0 },
  { layer: 2, left: "68%", color: F.sun, size: 2.6, flip: true, delay: -1.6 },
  { layer: 3, left: "36%", color: F.lilac, size: 2, flip: false, delay: -0.8 },
  { layer: 3, left: "84%", color: F.coralLight, size: 1.8, flip: true, delay: -2.4 },
]

function Sea() {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[max(10.5rem,25svh)]">
      {WAVES.map((wave, i) => (
        <div key={wave.color} className="absolute inset-x-0 bottom-0" style={{ top: wave.top }}>
          {/* What swims behind this wave. */}
          {i === 2 && (
            <div className="absolute bottom-[58%] left-[8%] size-[2.75rem]">
              <div className="pesce-leap absolute inset-0">
                <svg
                  aria-hidden
                  viewBox="-22 -14 44 28"
                  className="block size-full -scale-x-100"
                  overflow="visible"
                >
                  <PaperFish color={PN.blue} network />
                </svg>
              </div>
            </div>
          )}
          {SWIMMERS.filter((fish) => fish.layer === i).map((fish) => (
            <svg
              aria-hidden
              key={fish.left}
              viewBox="-22 -14 44 28"
              className="pesce-swim absolute top-[-0.6rem]"
              style={{
                left: fish.left,
                width: `${fish.size}rem`,
                animationDelay: `${fish.delay}s`,
              }}
              overflow="visible"
            >
              <g transform={fish.flip ? "scale(-1 1)" : undefined}>
                <PaperFish color={fish.color} />
              </g>
            </svg>
          ))}
          {i === 2 && (
            <svg
              aria-hidden
              viewBox="-18 -24 36 26"
              className="pesce-bob absolute top-[-1.1rem] left-[54%] w-[2.6rem]"
              overflow="visible"
            >
              <PaperBoat />
            </svg>
          )}
          <svg
            aria-hidden
            viewBox="0 0 400 100"
            preserveAspectRatio="none"
            className={`absolute inset-y-0 left-[-6%] h-full w-[112%] ${i % 2 ? "pesce-wave" : "pesce-wave-back"}`}
            style={{ filter: "drop-shadow(0 -3px 3px oklch(30% 0.04 220 / 0.18))" }}
          >
            <path d={wave.d} fill={wave.color} />
            <path
              d={wave.d.split(" V")[0]}
              stroke="white"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
              fill="none"
              opacity="0.55"
            />
          </svg>
        </div>
      ))}
    </div>
  )
}

/** Little paper fish fluttering down: colour, size, timing. */
function confetti(count: number, salt: number, fall: string) {
  const colors = [F.coral, F.sun, F.mint, PN.blue, F.lilac, F.coralLight, F.aqua]
  return Array.from({ length: count }, (_, i) => ({
    left: scatter(i, salt) * 100,
    size: 14 + scatter(i, salt + 1) * 10,
    color: colors[Math.floor(scatter(i, salt + 2) * colors.length)] as string,
    duration: 14 + scatter(i, salt + 3) * 10,
    delay: -scatter(i, salt + 4) * 24,
    drift: (scatter(i, salt + 5) - 0.5) * 90,
    spin: (scatter(i, salt + 6) - 0.5) * 200,
    fall,
  }))
}

const SCENE_CONFETTI = confetti(9, 19, "calc(100svh + 2rem)")
const BOX_CONFETTI = confetti(10, 43, "17rem")

function Flutter({ items }: { items: ReturnType<typeof confetti> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((piece, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static decoration
          key={i}
          className="pesce-fall absolute -top-6 block"
          style={
            {
              left: `${piece.left}%`,
              animationDuration: `${piece.duration}s`,
              animationDelay: `${piece.delay}s`,
              "--drift": `${piece.drift}px`,
              "--spin": `${piece.spin}deg`,
              "--fall": piece.fall,
            } as CSSProperties
          }
        >
          <svg
            viewBox="-22 -14 44 28"
            width={piece.size}
            height={piece.size * 0.64}
            aria-hidden
            overflow="visible"
          >
            <PaperFish color={piece.color} network={piece.color === PN.blue} shadow={false} />
          </svg>
        </span>
      ))}
    </div>
  )
}

const CLOUDS = [
  { left: "-4%", top: "14%", w: 7, delay: 0 },
  { left: "62%", top: "34%", w: 6, delay: -4 },
  { left: "8%", top: "48%", w: 5, delay: -8 },
]

function Scene() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: F.teal }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[min(100%,100svh)] overflow-hidden"
        style={{
          background: `radial-gradient(circle at 1px 1px, ${mix(F.shadow, "transparent", 6)} 1px, transparent 1.5px) 0 0 / 9px 9px, linear-gradient(to bottom, ${F.skyTop}, ${F.sky} 45%, ${F.paper} 80%)`,
        }}
      >
        <svg
          aria-hidden
          viewBox="-32 -32 64 64"
          className="absolute top-[max(5rem,11svh)] right-[6%] w-[clamp(4.5rem,20vw,6.5rem)]"
          overflow="visible"
        >
          <PaperSun />
        </svg>
        {CLOUDS.map((cloud) => (
          <svg
            aria-hidden
            key={cloud.left}
            viewBox="0 0 100 44"
            className="pesce-drift absolute"
            style={{
              left: cloud.left,
              top: cloud.top,
              width: `${cloud.w}rem`,
              animationDelay: `${cloud.delay}s`,
            }}
          >
            <PaperCloud />
          </svg>
        ))}
        <Sea />
        <Flutter items={SCENE_CONFETTI} />
      </div>
    </div>
  )
}

// ---- the waiting picture: the prank -----------------------------------------------------------------

/** Notes pinned on the noticeboard behind the student: where, size, tilt, colour. */
const NOTES = [
  { x: 52, y: 28, w: 30, h: 36, tilt: -6, color: F.sunLight, pin: F.coral },
  { x: 92, y: 14, w: 34, h: 26, tilt: 3, color: F.white, pin: F.teal },
  { x: 170, y: 18, w: 28, h: 30, tilt: 5, color: F.mintLight, pin: F.coral },
  { x: 140, y: 52, w: 24, h: 22, tilt: -4, color: F.coralLight, pin: F.sun },
]

function Hero() {
  const cork = useSvgId("hero-cork")
  const specks = useSvgId("hero-specks")
  const hoodie = useSvgId("hero-hoodie")
  const hair = useSvgId("hero-hair")
  const base = useSvgId("hero-base")
  const shadow = useSvgId("hero-shadow")
  const disk = useSvgId("hero-disk")
  return (
    <div aria-hidden className="relative mx-auto mb-6 w-64 max-w-full">
      <svg aria-hidden viewBox="0 0 260 214" className="block w-full" overflow="visible">
        <defs>
          <radialGradient id={cork} cx="0.35" cy="0.3" r="0.9">
            <stop offset="0" stopColor={mix(F.cork, "white", 80)} />
            <stop offset="0.6" stopColor={F.cork} />
            <stop offset="1" stopColor={F.corkDeep} />
          </radialGradient>
          <pattern id={specks} width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="2" r="0.6" fill={F.corkDeep} opacity="0.6" />
            <circle cx="5" cy="5.4" r="0.5" fill={F.frame} opacity="0.5" />
          </pattern>
          <linearGradient id={hoodie} x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0" stopColor={F.hoodieLight} />
            <stop offset="0.5" stopColor={F.hoodie} />
            <stop offset="1" stopColor={F.hoodieDeep} />
          </linearGradient>
          <radialGradient id={hair} cx="0.35" cy="0.25" r="0.8">
            <stop offset="0" stopColor={F.hairLight} />
            <stop offset="1" stopColor={F.hair} />
          </radialGradient>
          <linearGradient id={base} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={F.white} />
            <stop offset="1" stopColor={F.paperShade} />
          </linearGradient>
          <radialGradient id={shadow}>
            <stop offset="0" stopColor={F.shadow} stopOpacity="0.25" />
            <stop offset="1" stopColor={F.shadow} stopOpacity="0" />
          </radialGradient>
          <clipPath id={disk}>
            <circle cx="130" cy="100" r="92" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="204" rx="120" ry="9" fill={`url(#${shadow})`} />

        {/* A round view: the noticeboard in the corridor, a student reading it, back to us. */}
        <g clipPath={`url(#${disk})`}>
          <rect x="30" y="0" width="200" height="200" fill={`url(#${cork})`} />
          <rect x="30" y="0" width="200" height="200" fill={`url(#${specks})`} />
          {NOTES.map((note) => (
            <g key={note.x} transform={`rotate(${note.tilt} ${note.x + note.w / 2} ${note.y})`}>
              <rect
                x={note.x + 1.4}
                y={note.y + 2}
                width={note.w}
                height={note.h}
                fill={F.shadow}
                opacity="0.2"
              />
              <rect x={note.x} y={note.y} width={note.w} height={note.h} fill={note.color} />
              <path
                d={`M${note.x + 4} ${note.y + 9} h${note.w - 8} M${note.x + 4} ${note.y + 14} h${note.w - 12} M${note.x + 4} ${note.y + 19} h${note.w - 10}`}
                stroke={F.ink}
                strokeWidth="1"
                opacity="0.35"
              />
              <circle cx={note.x + note.w / 2} cy={note.y + 2.4} r="2.2" fill={note.pin} />
              <circle cx={note.x + note.w / 2 - 0.6} cy={note.y + 1.8} r="0.7" fill="white" opacity="0.8" />
            </g>
          ))}
          {/* PoliNetwork's flyer, pinned up high on the right. */}
          <g transform="rotate(-5 206 60)">
            <rect x="193.4" y="44" width="28" height="36" fill={F.shadow} opacity="0.2" />
            <rect x="192" y="42" width="28" height="36" fill={F.white} />
            <PnLogo x={206} y={56} size={17} />
            <path d="M197 70 h18 M199 74 h14" stroke={PN.blue} strokeWidth="1.2" opacity="0.7" />
            <circle cx="206" cy="44.4" r="2.2" fill={F.sun} />
          </g>
          {/* The student, from behind: mint hoodie, hood down, dark hair. */}
          <path
            d="M58 204 C60 154 78 126 104 118 C120 113 140 113 156 118 C182 126 200 154 202 204 Z"
            fill={`url(#${hoodie})`}
          />
          <path
            d="M84 134 C90 160 90 186 88 204 M176 134 C170 160 170 186 172 204"
            stroke={F.hoodieDeep}
            strokeWidth="1"
            opacity="0.5"
            fill="none"
          />
          <g className="pesce-look">
            <ellipse cx="105.5" cy="88" rx="4.4" ry="6.4" fill={F.skinDeep} />
            <ellipse cx="154.5" cy="88" rx="4.4" ry="6.4" fill={F.skinDeep} />
            <path d="M112 100 C112 110 148 110 148 100 V112 C140 118 120 118 112 112 Z" fill={F.skin} />
            <circle cx="130" cy="82" r="25" fill={`url(#${hair})`} />
            <path
              d="M107 92 C106 102 112 108 116 108 C124 112 136 112 144 108 C148 108 154 102 153 92 C146 100 114 100 107 92 Z"
              fill={F.hair}
            />
            <path
              d="M114 66 C120 60 132 58 140 62 M110 78 C114 70 120 66 126 64 M146 70 C150 76 152 82 152 88 M120 96 C126 99 134 99 140 96"
              stroke={F.hairLight}
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
              opacity="0.6"
            />
          </g>
          {/* The hood lying on the shoulders. */}
          <path
            d="M98 120 C100 106 160 106 162 120 C162 136 148 144 130 144 C112 144 98 136 98 120 Z"
            fill={F.hoodieDeep}
          />
          <path
            d="M104 120 C106 112 154 112 156 120 C156 132 146 138 130 138 C114 138 104 132 104 120 Z"
            fill={F.hoodie}
          />
          <path
            d="M108 118 C112 112 130 110 140 112"
            stroke={F.hoodieLight}
            strokeWidth="1.6"
            fill="none"
            opacity="0.7"
            strokeLinecap="round"
          />
          {/* The blue paper fish already taped to the back, swaying as they breathe. */}
          <g transform="translate(136 152) rotate(-10)">
            <g className="pesce-wiggle">
              <g transform="scale(1.3)">
                <PaperFish color={PN.blue} network />
              </g>
              <Tape w={24} angle={78} />
            </g>
          </g>
          {/* A hand sneaking in from the right with another fish… pulling back when they move. */}
          <g className="pesce-sneak">
            <g transform="translate(180 160)">
              <path d="M24 -8 C34 -10 60 -12 80 -10 L80 14 C60 14 36 12 24 10 Z" fill={F.coral} />
              <path d="M24 -8 C22 -2 22 4 24 10" stroke={F.coralDeep} strokeWidth="2" fill="none" />
              <path
                d="M24 -6 C18 -8 10 -6 6 -3 C3 -1 4 2 7 2 L12 1 C9 4 8 8 12 8 C16 9 20 8 24 8 Z"
                fill={F.skin}
              />
              <path d="M7 2 L12 1" stroke={F.skinDeep} strokeWidth="0.8" />
              <g transform="translate(-8 -8) rotate(-14) scale(0.82)">
                <PaperFish color={F.coralLight} />
                <Tape w={16} angle={80} />
              </g>
            </g>
          </g>
        </g>
        <circle cx="130" cy="100" r="92" fill="none" stroke={F.white} strokeWidth="5" />
        <circle cx="130" cy="100" r="94.6" fill="none" stroke={F.coral} strokeWidth="1.4" />

        {/* A paper base with the tools of the prank: scissors, tape, offcuts, a spare fish. */}
        <path
          d="M10 188 C16 176 70 172 130 172 C190 172 244 176 250 188 C250 198 206 204 130 204 C54 204 10 198 10 188 Z"
          fill={F.shadow}
          opacity="0.12"
          transform="translate(2 3)"
        />
        <path
          d="M10 188 C16 176 70 172 130 172 C190 172 244 176 250 188 C250 198 206 204 130 204 C54 204 10 198 10 188 Z"
          fill={`url(#${base})`}
        />
        <path
          d="M20 184 C40 176 90 174 130 174"
          stroke={F.white}
          strokeWidth="1.6"
          fill="none"
          opacity="0.9"
          strokeLinecap="round"
        />
        {/* Scissors, open. */}
        <g transform="translate(52 186) rotate(-18)">
          <path d="M0 0 L30 -6 M0 0 L28 5" stroke={F.steelDeep} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M0 0 L30 -6 M0 0 L28 5" stroke={F.steel} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="-8" cy="-5" rx="7" ry="4.6" fill="none" stroke={F.coral} strokeWidth="3" />
          <ellipse cx="-7" cy="6" rx="7" ry="4.6" fill="none" stroke={F.coralDeep} strokeWidth="3" />
          <circle cx="0" cy="0" r="1.4" fill={F.steelDeep} />
        </g>
        {/* A roll of tape. */}
        <g transform="translate(214 186)">
          <ellipse cx="1" cy="3" rx="14" ry="5" fill={F.shadow} opacity="0.15" />
          <ellipse cx="0" cy="0" rx="13" ry="7" fill={F.sunDeep} opacity="0.55" />
          <ellipse cx="0" cy="-3" rx="13" ry="7" fill={F.tape} />
          <ellipse cx="0" cy="-3" rx="7" ry="3.6" fill={F.paperShade} />
          <ellipse cx="0" cy="-3" rx="5.4" ry="2.6" fill={F.white} />
          <path d="M13 -3 L20 1 L19 4 L12 0 Z" fill={F.tape} opacity="0.8" />
        </g>
        {/* Offcuts and a spare fish. */}
        <path d="M96 192 l8 -3 l3 5 l-7 3 Z" fill={F.sun} />
        <path d="M176 194 l6 -4 l5 4 l-6 3 Z" fill={F.mint} />
        <path d="M150 196 q6 -6 12 0" stroke={F.coral} strokeWidth="1.6" fill="none" />
        <g transform="translate(124 191) rotate(8) scale(0.5)">
          <PaperFish color={F.sun} />
        </g>
      </svg>
    </div>
  )
}

// ---- small pieces ------------------------------------------------------------------------------

/** A folded paper hat, a little coral fish drawn on its side. */
function Topper() {
  return (
    <g>
      <path d="M-16 1 L0 -21 L16 1 Z" fill={F.shadow} opacity="0.18" transform="translate(1.2 1.6)" />
      <path d="M-15 -2 L0 -21 L15 -2 Z" fill={F.white} />
      <path d="M0 -21 L15 -2 H5 Z" fill={F.paperShade} />
      <path d="M-17 -4 H17 L15.6 2 H-15.6 Z" fill={F.paper} />
      <path d="M-17 -4 H17" stroke={F.paperShade} strokeWidth="0.8" />
      <path d="M-15.6 2 H15.6" stroke={F.paperShade} strokeWidth="1" />
      <g transform="translate(-2 -10) scale(0.26)">
        <PaperFish color={F.coral} shadow={false} />
      </g>
      <path d="M-8 -10 L-4 -17" stroke="white" strokeWidth="1" opacity="0.8" strokeLinecap="round" />
    </g>
  )
}

function Particles() {
  return <Flutter items={BOX_CONFETTI} />
}

const stripes = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 9px, ${b} 9px 18px)`
const sheen = (light: string, deep: string) => `linear-gradient(165deg, ${light}, ${deep})`

export const aprilFoolsLook: Look = {
  id: "april-fools",
  Scene,
  strip: false,
  night: false,
  cards: true,
  motif: FISH,
  colors: {
    light: F.coralLight,
    main: F.coral,
    deep: F.coralDeep,
    accent: F.sun,
    accentDeep: F.sunDeep,
    accentInk: F.ink,
    ink: F.ink,
  },
  snowy: false,
  wheel: {
    segments: [
      { fill: F.coral, text: F.white },
      { fill: F.sun, text: F.ink },
      { fill: F.teal, text: F.white },
      { fill: F.mint, text: F.ink },
      { fill: PN.blue, text: F.white },
      { fill: F.lilac, text: F.ink },
    ],
    mine: { fill: F.white, text: F.coralDeep },
    rim: F.coralDeep,
    seam: F.white,
    bulbs: [F.sun, F.white, F.mint, F.coralLight],
  },
  confetti: [F.coral, F.sun, F.mint, F.teal, PN.blue, F.lilac, F.white, F.coralLight],
  bars: {
    mine: stripes(F.coral, F.coralLight),
    other: stripes(F.mintLight, F.mint),
    moving: true,
  },
  words: {
    kind: "free",
    inks: [F.coralDeep, F.tealDeep, PN.blue, F.lilacDeep, "oklch(58% 0.14 60)", F.coral],
    highlight: mix(F.sun, "transparent", 65),
  },
  podium: [
    { fill: sheen(F.sunLight, F.sunDeep), text: F.ink },
    { fill: sheen(F.coralLight, F.coralDeep), text: F.white },
    { fill: sheen(F.mintLight, F.teal), text: F.ink },
  ],
  Hero,
  Topper,
  Particles,
}
