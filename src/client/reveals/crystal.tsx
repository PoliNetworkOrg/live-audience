import type { CSSProperties } from "react"
import { darker, FloorShadow, lighter, MotifAt, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import "./crystal.css"
import { type RevealProps, Sparkles } from "./shared.tsx"

/**
 * A crystal ball on an ornate stand: mist in the theme's colours swirls inside it, glows brighter
 * and brighter, then clears, and the value shows inside the glass, magnified, under its shine.
 * On a quiet day the mist turns slowly and the light stays soft: no flash, no sparkles.
 *
 * Drawn in a 240 × 256 rig: the ball's centre is at (120, 98), its radius 84.
 */
const BALL = { x: 120, y: 98, r: 84 }

/** Mist inside the ball: offset from the centre, size, colour (index into the theme's), spin. */
const MIST: { dx: number; dy: number; size: number; tint: number; spin: number; reverse?: boolean }[] = [
  { dx: -34, dy: -18, size: 120, tint: 0, spin: 3.4 },
  { dx: 30, dy: 26, size: 130, tint: 1, spin: 4.6, reverse: true },
  { dx: 22, dy: -36, size: 96, tint: 2, spin: 2.8 },
  { dx: -26, dy: 38, size: 104, tint: 3, spin: 3.9, reverse: true },
  { dx: 44, dy: -4, size: 80, tint: 0, spin: 2.4 },
  { dx: -48, dy: 8, size: 76, tint: 2, spin: 5.2, reverse: true },
]

/** The swirl's arms fade at the heart of the ball and at its rim. */
const SWIRL_MASK = "radial-gradient(circle, transparent 12%, black 38%, black 58%, transparent 72%)"

/** Little glints round the ball while it gathers light (not on quiet days). */
const GLINTS = [
  { x: 20, y: 34, size: 12, delay: 500 },
  { x: 222, y: 26, size: 15, delay: 900 },
  { x: 8, y: 132, size: 10, delay: 1300 },
  { x: 230, y: 118, size: 12, delay: 700 },
  { x: 40, y: 182, size: 9, delay: 1500 },
  { x: 204, y: 178, size: 10, delay: 1100 },
]

/** The value's size: the ball holds about 140 px of text. */
function textSize(value: string): CSSProperties {
  const n = value.length
  const fontSize = n <= 4 ? 46 : n <= 7 ? 34 : n <= 12 ? 24 : n <= 24 ? 19 : n <= 48 ? 14 : 11
  return { fontSize, lineHeight: n <= 12 ? 1 : 1.15 }
}

export default function Crystal({ look, value }: RevealProps) {
  const { light, main, deep, accent, ink } = look.colors
  const quiet = Boolean(look.quiet)
  const mist = [light, accent, "white", lighter(main, 25)]
  const size = BALL.r * 2
  return (
    <>
      <div className="crystal-rig absolute top-0 left-[calc(50%-120px)] h-64 w-60">
        <div className="crystal-hum absolute inset-0">
          {/* The light the ball throws round itself. */}
          <div
            className="crystal-aura absolute rounded-full"
            style={{
              left: BALL.x - 132,
              top: BALL.y - 132,
              width: 264,
              height: 264,
              opacity: quiet ? 0.55 : 1,
              background: `radial-gradient(circle, ${mix(light, "transparent", 70)} 0%, ${mix(quiet ? light : accent, "transparent", 34)} 42%, transparent 70%)`,
            }}
          />
          <StandBack look={look} />
          {/* The ball. */}
          <div
            className="absolute overflow-hidden rounded-full"
            style={{
              left: BALL.x - BALL.r,
              top: BALL.y - BALL.r,
              width: size,
              height: size,
              clipPath: "circle(50%)",
              background: `radial-gradient(circle at 46% 44%, ${mix(main, deep, 40)} 0%, ${darker(deep, 25)} 55%, ${darker(deep, 60)} 100%)`,
            }}
          >
            {/* Mist, turning faster and faster, then blown away. */}
            <div className="crystal-mist absolute inset-0">
              <div
                className={quiet ? "crystal-speed-calm absolute inset-0" : "crystal-speed absolute inset-0"}
              >
                {MIST.map((puff) => (
                  <div
                    key={`${puff.dx}:${puff.dy}`}
                    className="crystal-spin absolute inset-0"
                    style={{
                      animationDuration: `${puff.spin * (quiet ? 1.8 : 1)}s`,
                      animationDirection: puff.reverse ? "reverse" : "normal",
                    }}
                  >
                    <span
                      className="absolute rounded-full"
                      style={{
                        left: BALL.r + puff.dx - puff.size / 2,
                        top: BALL.r + puff.dy - puff.size / 2,
                        width: puff.size,
                        height: puff.size,
                        opacity: puff.tint === 2 ? 0.55 : 0.75,
                        background: `radial-gradient(circle, ${mist[puff.tint] ?? light} 0%, ${mix(mist[puff.tint] ?? light, "transparent", 45)} 32%, transparent 66%)`,
                      }}
                    />
                  </div>
                ))}
                {/* Arms of the swirl, a spiral of light turning with the mist. */}
                <div
                  className="crystal-spin absolute inset-0"
                  style={{
                    animationDuration: quiet ? "6s" : "3s",
                    background: `conic-gradient(from 20deg, transparent 0deg, ${mix(light, "transparent", 70)} 40deg, transparent 95deg, ${mix(accent, "transparent", 55)} 150deg, transparent 200deg, ${mix(lighter(light, 50), "transparent", 65)} 255deg, transparent 320deg)`,
                    maskImage: SWIRL_MASK,
                    WebkitMaskImage: SWIRL_MASK,
                  }}
                />
              </div>
            </div>
            {/* The light gathering in the heart of the ball. */}
            <div
              className={quiet ? "crystal-core-calm absolute inset-0" : "crystal-core absolute inset-0"}
              style={{
                background: `radial-gradient(circle, white 0%, ${lighter(light, 50)} 22%, ${mix(light, "transparent", 55)} 46%, transparent 70%)`,
              }}
            />
            {/* Cleared glass: pale and lit from within, the theme's colour at the rim. */}
            <div
              className="crystal-clear absolute inset-0"
              style={{
                background: `radial-gradient(circle at 44% 40%, white 0%, ${lighter(light, 82)} 38%, ${lighter(light, 58)} 72%, ${lighter(main, 28)} 100%)`,
              }}
            />
            {/* Wisps left at the rim, slowly turning. */}
            <div className="crystal-wisps absolute inset-0">
              <div className="crystal-spin absolute inset-0" style={{ animationDuration: "9s" }}>
                {[0, 1, 2].map((index) => {
                  const angle = (index / 3) * Math.PI * 2
                  return (
                    <span
                      key={index}
                      className="absolute rounded-full"
                      style={{
                        left: BALL.r + Math.cos(angle) * 70 - 40,
                        top: BALL.r + Math.sin(angle) * 70 - 26,
                        width: 80,
                        height: 52,
                        background: `radial-gradient(closest-side, ${mix(index === 1 ? accent : light, "transparent", 55)}, transparent)`,
                      }}
                    />
                  )
                })}
              </div>
            </div>
            <div
              className={quiet ? "crystal-flash-calm absolute inset-0" : "crystal-flash absolute inset-0"}
              style={{
                background: `radial-gradient(circle, white 0%, white 35%, ${lighter(light, 70)} 100%)`,
              }}
            />
            {/* The value, magnified by the glass. */}
            <div className="absolute inset-0 flex items-center justify-center px-3">
              <span
                className="crystal-value max-w-[140px] text-center font-display font-semibold tracking-tight [overflow-wrap:anywhere]"
                style={{
                  ...textSize(value),
                  color: ink,
                  textShadow: `0 0 2px white, 0 0 12px white, 0 0 24px ${mix(light, "transparent", 40)}`,
                }}
              >
                {value}
              </span>
            </div>
            {/* The glass: its shine top left, a bright point, light caught at the bottom, the rim. */}
            <span
              className="absolute rounded-[50%]"
              style={{
                left: 22,
                top: 14,
                width: 74,
                height: 44,
                transform: "rotate(-32deg)",
                background:
                  "radial-gradient(closest-side, rgb(255 255 255 / 0.85), rgb(255 255 255 / 0.25) 60%, transparent)",
              }}
            />
            <span className="absolute size-2.5 rounded-full bg-white" style={{ left: 44, top: 30 }} />
            <span
              className="absolute rounded-[50%]"
              style={{
                left: 46,
                bottom: 6,
                width: 76,
                height: 22,
                background: `radial-gradient(closest-side, ${mix(lighter(light, 40), "transparent", 75)}, transparent)`,
              }}
            />
            <span
              className="absolute inset-0 rounded-full"
              style={{
                boxShadow: `inset 0 0 0 1.5px rgb(255 255 255 / 0.6), inset -12px -16px 26px ${mix(darker(deep, 30), "transparent", 45)}, inset 10px 12px 22px rgb(255 255 255 / 0.3)`,
              }}
            />
          </div>
          <StandFront look={look} />
          {!quiet &&
            GLINTS.map((glint) => (
              <svg
                key={`${glint.x}:${glint.y}`}
                aria-hidden
                viewBox="-10 -10 20 20"
                className="crystal-glint absolute"
                style={{
                  left: glint.x - glint.size / 2,
                  top: glint.y - glint.size / 2,
                  width: glint.size,
                  height: glint.size,
                  animationDelay: `${glint.delay}ms`,
                }}
              >
                <path
                  d="M0 -10 C1 -2 2 -1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2 -1 -1 -2 0 -10 Z"
                  fill={lighter(accent, 30)}
                />
              </svg>
            ))}
        </div>
      </div>
      <Sparkles look={look} top={BALL.y} />
    </>
  )
}

/** The metal gradient of the stand, lit from the left. */
function Metal({ id, look }: { id: string; look: Look }) {
  const { accent, accentDeep } = look.colors
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.25">
      <stop offset="0" stopColor={darker(accentDeep, 15)} />
      <stop offset="0.22" stopColor={lighter(accent, 50)} />
      <stop offset="0.45" stopColor={accent} />
      <stop offset="0.8" stopColor={accentDeep} />
      <stop offset="1" stopColor={darker(accentDeep, 30)} />
    </linearGradient>
  )
}

/** Foot, stem and the back of the cup, behind the ball. */
function StandBack({ look }: { look: Look }) {
  const { main, deep, light, accentDeep } = look.colors
  const metal = useSvgId("crystal-metal")
  const gem = useSvgId("crystal-gem")
  return (
    <svg aria-hidden viewBox="0 0 240 256" className="absolute inset-0 h-full w-full" overflow="visible">
      <defs>
        <Metal id={metal} look={look} />
        <radialGradient id={gem} cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor={lighter(light, 55)} />
          <stop offset="0.45" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 35)} />
        </radialGradient>
      </defs>
      <FloorShadow x={120} y={250} width={190} />
      {/* The foot, a beaded rim round it. */}
      <path
        d="M42 243 C42 231 70 225 120 225 C170 225 198 231 198 243 C198 249 170 253 120 253 C70 253 42 249 42 243 Z"
        fill={`url(#${metal})`}
      />
      <path
        d="M46 241 C52 248 86 250 120 250 C154 250 188 248 194 241"
        stroke={darker(accentDeep, 25)}
        strokeWidth="1.4"
        fill="none"
        opacity="0.6"
      />
      {[58, 74, 90, 106, 120, 134, 150, 166, 182].map((x) => (
        <circle
          key={x}
          cx={x}
          cy={244.5 + Math.abs(x - 120) * -0.04}
          r="2.4"
          fill={lighter(look.colors.accent, 35)}
          stroke={accentDeep}
          strokeWidth="0.8"
        />
      ))}
      {/* The dome rising to the stem, with a jewel in the theme's colour. */}
      <path
        d="M62 231 C68 214 100 210 108 199 H132 C140 210 172 214 178 231 C160 236 80 236 62 231 Z"
        fill={`url(#${metal})`}
      />
      <path d="M70 226 C88 220 104 214 110 203" stroke="white" strokeWidth="2" fill="none" opacity="0.45" />
      {look.snowy && (
        <path
          d="M44 238 C40 228 58 226 64 229 C72 222 88 224 94 226 C104 221 136 221 146 226 C152 223 168 222 176 229 C184 226 200 228 196 238 C188 232 176 234 168 231 C150 234 90 234 72 231 C64 234 52 232 44 238 Z"
          fill="white"
          stroke={lighter(light, 60)}
          strokeWidth="1"
        />
      )}
      <circle
        cx="120"
        cy="219"
        r="10.5"
        fill={`url(#${metal})`}
        stroke={darker(accentDeep, 20)}
        strokeWidth="1"
      />
      <circle cx="120" cy="219" r="7.5" fill={`url(#${gem})`} />
      <MotifAt look={look} x={120} y={219} size={9} fill="white" />
      <ellipse cx="117" cy="215.5" rx="2.6" ry="1.6" fill="white" opacity="0.7" />
      {/* The stem and its knot. */}
      <path d="M108 199 C111 192 112 188 112 182 H128 C128 188 129 192 132 199 Z" fill={`url(#${metal})`} />
      <ellipse
        cx="120"
        cy="191"
        rx="15"
        ry="5.5"
        fill={`url(#${metal})`}
        stroke={darker(accentDeep, 15)}
        strokeWidth="0.8"
      />
      <ellipse cx="114" cy="189.5" rx="5" ry="1.4" fill="white" opacity="0.55" />
      {/* The back of the cup's lip, seen through the glass's bottom edge. */}
      <ellipse cx="120" cy="168" rx="49" ry="8" fill={darker(accentDeep, 35)} />
    </svg>
  )
}

/** The cup in front of the ball, and the claws holding it. */
function StandFront({ look }: { look: Look }) {
  const { accent, accentDeep, light, main, deep } = look.colors
  const metal = useSvgId("crystal-front")
  const gem = useSvgId("crystal-gem2")
  const claw = "M82 169 C66 160 55 146 51 128 C49 119 55 113 60 117 C57 129 66 147 89 163 Z"
  return (
    <svg aria-hidden viewBox="0 0 240 256" className="absolute inset-0 h-full w-full" overflow="visible">
      <defs>
        <Metal id={metal} look={look} />
        <radialGradient id={gem} cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor={lighter(light, 55)} />
          <stop offset="0.45" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 35)} />
        </radialGradient>
      </defs>
      {/* The cup. */}
      <path
        d="M71 168 C73 182 94 189 120 189 C146 189 167 182 169 168 C160 175 140 177 120 177 C100 177 80 175 71 168 Z"
        fill={`url(#${metal})`}
      />
      <path
        d="M71 168 C80 175 100 177 120 177 C140 177 160 175 169 168"
        stroke={lighter(accent, 55)}
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M78 178 C90 184 104 186 120 186"
        stroke="white"
        strokeWidth="1.6"
        fill="none"
        opacity="0.5"
        strokeLinecap="round"
      />
      {/* Claws curling up round the glass. */}
      {[false, true].map((mirrored) => (
        <g key={String(mirrored)} transform={mirrored ? "matrix(-1 0 0 1 240 0)" : undefined}>
          <path d={claw} fill={`url(#${metal})`} stroke={darker(accentDeep, 20)} strokeWidth="0.8" />
          <circle
            cx="57"
            cy="116"
            r="3.6"
            fill={`url(#${metal})`}
            stroke={darker(accentDeep, 20)}
            strokeWidth="0.8"
          />
          <path
            d="M60 136 C64 148 72 156 82 163"
            stroke="white"
            strokeWidth="1.2"
            fill="none"
            opacity="0.5"
          />
        </g>
      ))}
      {/* A little leaf at the front, with a jewel. */}
      <path
        d="M120 182 C108 176 106 164 120 152 C134 164 132 176 120 182 Z"
        fill={`url(#${metal})`}
        stroke={darker(accentDeep, 20)}
        strokeWidth="0.8"
      />
      <circle cx="120" cy="170" r="4.6" fill={`url(#${gem})`} stroke={accentDeep} strokeWidth="0.7" />
      <circle cx="118.6" cy="168.6" r="1.3" fill="white" opacity="0.8" />
    </svg>
  )
}
