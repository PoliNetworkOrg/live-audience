import type { CSSProperties } from "react"
import { darker, FloorShadow, lighter, Motif, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import "./cookie.css"
import { type RevealProps, Sparkles } from "./shared.tsx"

/**
 * A fortune cookie on a plate in the theme's colours: it wobbles, cracks along its fold, snaps in
 * two with crumbs (and a few of the theme's symbols) flying, the halves fall apart on the plate, and
 * a paper slip rises and unrolls with the value on it. On a quiet day it wobbles less, no crumbs
 * fly and the halves part gently.
 *
 * Drawn in a 280 × 256 rig; the slip's middle is `SLIP` px from the top.
 */
const SLIP = 92
/** The cookie's box in the rig (its drawing is 200 × 140, shown at 0.9). */
const COOKIE = { left: 50, top: 102, width: 180, height: 126 }

/** The crack along the fold, top to bottom, in the drawing's coordinates. */
const CRACK = [
  [100, 14],
  [97, 30],
  [103, 44],
  [96, 60],
  [102, 76],
  [97, 92],
  [102, 108],
  [99, 132],
]
const CRACK_LINE = CRACK.map(([x, y]) => `${x},${y}`).join(" ")
const LEFT_CLIP = `-20,-20 100,-20 ${CRACK_LINE} 99,160 -20,160`
const RIGHT_CLIP = `100,-20 220,-20 220,160 99,160 ${[...CRACK]
  .reverse()
  .map(([x, y]) => `${x},${y}`)
  .join(" ")}`

/** One smooth dome, its wings spreading down to points, pinched at the fold in the middle. */
const BODY =
  "M100 22 C138 22 168 42 182 72 C188 86 194 98 196 108 C180 112 160 108 146 104 C130 108 112 118 100 130 C88 118 70 108 54 104 C40 108 20 112 4 108 C6 98 12 86 18 72 C32 42 62 22 100 22 Z"
/** The hollow inside, seen under the curled lip of the right wing (mirrored for the left). */
const POCKET = "M196 108 C186 96 170 88 150 87 C148 95 147 100 146 104 C160 108 180 112 196 108 Z"
const LIP = "M196 108 C186 96 170 88 150 87"

/** Fixed specks of toasted dough. */
const SPECKS = [
  [62, 50],
  [80, 34],
  [120, 32],
  [146, 46],
  [52, 66],
  [88, 58],
  [132, 62],
  [160, 72],
  [40, 82],
  [112, 84],
  [70, 86],
  [150, 92],
]

function noise(index: number, salt: number) {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Crumbs flying from the crack: where to, how high, the turn, the size. */
const CRUMBS = Array.from({ length: 16 }, (_, index) => {
  const side = index % 2 ? 1 : -1
  return {
    x: side * (20 + noise(index, 1) * 90),
    up: -(30 + noise(index, 2) * 70),
    fall: 40 + noise(index, 3) * 50,
    turn: (noise(index, 4) - 0.5) * 540,
    size: 4 + Math.round(noise(index, 5) * 5),
    shape: `${40 + noise(index, 6) * 30}% ${30 + noise(index, 7) * 40}% ${45 + noise(index, 8) * 20}% ${35 + noise(index, 9) * 30}%`,
    delay: Math.round(noise(index, 10) * 60),
  }
})
const CONFETTI = Array.from({ length: 7 }, (_, index) => {
  const side = index % 2 ? 1 : -1
  return {
    x: side * (40 + noise(index, 11) * 80),
    up: -(60 + noise(index, 12) * 60),
    fall: 50 + noise(index, 13) * 40,
    turn: (noise(index, 14) - 0.5) * 400,
    size: 10 + Math.round(noise(index, 15) * 5),
  }
})

/** The value's size: the slip holds about 200 px of text. */
function textSize(value: string): CSSProperties {
  const n = value.length
  const fontSize = n <= 4 ? 40 : n <= 7 ? 34 : n <= 12 ? 25 : n <= 24 ? 19 : n <= 48 ? 14 : 12
  return { fontSize, lineHeight: n <= 12 ? 1 : 1.2 }
}

export default function Cookie({ look, value }: RevealProps) {
  const { light, main, accent, accentDeep, ink } = look.colors
  const quiet = Boolean(look.quiet)
  const calm = quiet ? "-calm" : ""
  const confetti = [accent, main, light]
  return (
    <>
      <div className="cookie-rig absolute top-0 left-[calc(50%-140px)] h-64 w-[280px]">
        {/* A warm light behind, growing as the slip comes out. */}
        <div
          className="cookie-glow absolute rounded-full"
          style={{
            left: 140 - 150,
            top: SLIP - 110,
            width: 300,
            height: 240,
            background: `radial-gradient(closest-side, ${mix(lighter(light, 40), "transparent", 75)}, ${mix(accent, "transparent", 22)} 55%, transparent)`,
          }}
        />
        <Plate look={look} />
        {/* The cookie whole, wobbling, then its two halves falling apart. */}
        <div className={`cookie-wobble${calm} absolute`} style={{ ...COOKIE, transformOrigin: "50% 92%" }}>
          <div className={`cookie-half cookie-left${calm} absolute inset-0`}>
            <CookieArt look={look} half="left" />
          </div>
          <div className={`cookie-half cookie-right${calm} absolute inset-0`}>
            <CookieArt look={look} half="right" />
          </div>
          {/* The crack running down the fold before it snaps. */}
          <svg
            aria-hidden
            viewBox="0 0 200 140"
            className="cookie-crackwrap absolute inset-0 h-full w-full"
            overflow="visible"
          >
            <polyline
              points={CRACK_LINE}
              pathLength={100}
              className="cookie-crack"
              fill="none"
              stroke="#6b3a12"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        </div>
        {/* Crumbs and a few of the theme's symbols flying off as it snaps. */}
        {!quiet && (
          <div className="absolute" style={{ left: 140, top: COOKIE.top + 62 }}>
            {CRUMBS.map((crumb, index) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed decoration
                key={index}
                className="cookie-crumb absolute"
                style={
                  {
                    left: -crumb.size / 2,
                    top: -crumb.size / 2,
                    width: crumb.size,
                    height: crumb.size * 0.8,
                    borderRadius: crumb.shape,
                    background: index % 3 ? "#d99a45" : "#b86d24",
                    "--x": `${crumb.x}px`,
                    "--up": `${crumb.up}px`,
                    "--fall": `${crumb.fall}px`,
                    "--turn": `${crumb.turn}deg`,
                    animationDelay: `${2150 + crumb.delay}ms`,
                  } as CSSProperties
                }
              />
            ))}
            {CONFETTI.map((piece, index) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed decoration
                key={index}
                className="cookie-crumb absolute"
                style={
                  {
                    left: -piece.size / 2,
                    top: -piece.size / 2,
                    "--x": `${piece.x}px`,
                    "--up": `${piece.up}px`,
                    "--fall": `${piece.fall}px`,
                    "--turn": `${piece.turn}deg`,
                    animationDelay: `${2170 + index * 20}ms`,
                  } as CSSProperties
                }
              >
                <Motif
                  look={look}
                  color={confetti[index % confetti.length]}
                  stroke={index % 3 === 0 ? accentDeep : "white"}
                  style={{ width: piece.size, height: piece.size }}
                />
              </span>
            ))}
          </div>
        )}
        {/* The slip: it rises out of the cookie and unrolls. */}
        <div className="absolute inset-x-0 flex h-0 items-center justify-center" style={{ top: SLIP }}>
          <div className={`cookie-rise${calm} relative`}>
            <div
              className="cookie-paper relative flex min-h-[58px] w-[244px] items-center justify-center px-9 py-3"
              style={{
                background: "linear-gradient(175deg, #fffef9 0%, #fff8e8 60%, #f6ead0 100%)",
                boxShadow: `inset 0 3px 0 -1px ${mix(main, "transparent", 55)}, inset 0 -3px 0 -1px ${mix(main, "transparent", 55)}, 0 10px 18px -10px rgb(60 30 0 / 0.45)`,
              }}
            >
              <Motif
                look={look}
                stroke={accentDeep}
                className="absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2"
              />
              <Motif
                look={look}
                stroke={accentDeep}
                className="absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2"
              />
              <span
                className="text-center font-display font-semibold tracking-tight [overflow-wrap:anywhere]"
                style={{ ...textSize(value), color: ink }}
              >
                {value}
              </span>
            </div>
            {/* The paper's rolled ends, running out to its edges. */}
            {[-1, 1].map((side) => (
              <span
                key={side}
                className="cookie-roll absolute -top-[3px] -bottom-[3px] w-[11px] rounded-full"
                style={
                  {
                    marginLeft: -5.5,
                    "--to": `${side * 122}px`,
                    background:
                      "linear-gradient(to right, #e9d9b6 0%, #fffdf6 35%, #fff6e2 60%, #d8c49c 100%)",
                    boxShadow: "0 2px 4px -1px rgb(60 30 0 / 0.35)",
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>
      </div>
      <Sparkles look={look} top={SLIP} />
    </>
  )
}

/** The plate the cookie sits on: porcelain with a rim in the theme's colour and a gold line. */
function Plate({ look }: { look: Look }) {
  const { main, deep, light, accent } = look.colors
  const rim = useSvgId("cookie-rim")
  const well = useSvgId("cookie-well")
  return (
    <svg
      aria-hidden
      viewBox="0 0 280 60"
      className="cookie-plate absolute left-0"
      style={{ top: 196, width: 280, height: 60 }}
      overflow="visible"
    >
      <defs>
        <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={lighter(light, 30)} />
          <stop offset="0.5" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 15)} />
        </linearGradient>
        <radialGradient id={well} cx="42%" cy="35%" r="70%">
          <stop offset="0" stopColor="white" />
          <stop offset="0.7" stopColor="#f6f4f0" />
          <stop offset="1" stopColor={mix(light, "#e8e4dc", 18)} />
        </radialGradient>
      </defs>
      <FloorShadow x={140} y={52} width={250} />
      <ellipse cx="140" cy="31" rx="124" ry="23" fill={darker(deep, 20)} />
      <ellipse cx="140" cy="27" rx="124" ry="23" fill={`url(#${rim})`} />
      <ellipse cx="140" cy="27" rx="106" ry="18" fill="none" stroke={accent} strokeWidth="1.6" />
      <ellipse cx="140" cy="27.5" rx="96" ry="15.5" fill={`url(#${well})`} />
      <path
        d="M40 20 C60 9 100 5 140 5"
        stroke="white"
        strokeWidth="2.4"
        fill="none"
        opacity="0.55"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** The cookie, golden and toasted at the edges, clipped to one half. */
function CookieArt({ look, half }: { look: Look; half: "left" | "right" }) {
  const dough = useSvgId("cookie-dough")
  const pocket = useSvgId("cookie-pocket")
  const clip = useSvgId("cookie-clip")
  return (
    <svg aria-hidden viewBox="0 0 200 140" className="absolute inset-0 h-full w-full" overflow="visible">
      <defs>
        <radialGradient id={dough} cx="38%" cy="28%" r="78%">
          <stop offset="0" stopColor="#ffeab4" />
          <stop offset="0.4" stopColor="#f3bd62" />
          <stop offset="0.78" stopColor="#dc8f30" />
          <stop offset="1" stopColor="#a95d1b" />
        </radialGradient>
        <linearGradient id={pocket} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#7a3f10" />
          <stop offset="1" stopColor="#c27426" />
        </linearGradient>
        <clipPath id={clip}>
          <polygon points={half === "left" ? LEFT_CLIP : RIGHT_CLIP} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <path d={BODY} fill={`url(#${dough})`} />
        {/* The hollow pockets at the wings, and the slip peeking out of the right one. */}
        {[false, true].map((mirrored) => (
          <g key={String(mirrored)} transform={mirrored ? "matrix(-1 0 0 1 200 0)" : undefined}>
            <path d={POCKET} fill={`url(#${pocket})`} />
            <path
              d={LIP}
              stroke="#ffe0a0"
              strokeWidth="2.4"
              fill="none"
              strokeLinecap="round"
              opacity="0.8"
            />
          </g>
        ))}
        <path
          d="M158 99 L186 93 L188 100 L160 106 Z"
          fill="#fffaf0"
          stroke="#d8c49c"
          strokeWidth="0.8"
          className="cookie-peek"
        />
        {/* The valley of the fold, shaded, and the creases running from the pinch to the wings. */}
        <path d="M100 128 C97 108 97 84 100 58" stroke="#a65a17" strokeWidth="5" fill="none" opacity="0.18" />
        <path
          d="M100 128 C97.5 108 97.5 84 100 60"
          stroke="#8f4a12"
          strokeWidth="1.4"
          fill="none"
          opacity="0.5"
        />
        <path
          d="M103 124 C101.5 106 101.5 86 103 66"
          stroke="#ffe7b0"
          strokeWidth="1.4"
          fill="none"
          opacity="0.5"
        />
        <path
          d="M100 129 C90 110 72 94 50 87 M100 129 C110 110 128 94 150 87"
          stroke="#a65a17"
          strokeWidth="1.8"
          fill="none"
          opacity="0.42"
        />
        {SPECKS.map(([x, y]) => (
          <ellipse key={`${x}:${y}`} cx={x} cy={y} rx="1.4" ry="0.9" fill="#b0631e" opacity="0.45" />
        ))}
        {/* Light from the top left, and the toasted edge. */}
        <ellipse cx="62" cy="42" rx="28" ry="10" fill="white" opacity="0.4" transform="rotate(-26 62 42)" />
        <ellipse cx="50" cy="44" rx="6" ry="2.6" fill="white" opacity="0.75" transform="rotate(-30 50 44)" />
        <path d={BODY} fill="none" stroke="#9c5216" strokeWidth="1.6" opacity="0.45" />
        {look.snowy && (
          // Icing sugar dusted on top.
          <path
            d="M42 44 C58 30 80 23.5 100 23.5 C120 23.5 142 30 158 44 C153 42 149 47 143 44 C137 48 131 42 124 45 C118 41 111 47 104 43 C97 47 90 41 83 45 C76 41 70 47 63 43 C56 47 50 42 46 46 C44 45 43 45 42 44 Z"
            fill="white"
            opacity="0.92"
          />
        )}
      </g>
    </svg>
  )
}
