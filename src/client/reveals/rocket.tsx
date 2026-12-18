import type { CSSProperties } from "react"
import { darker, lighter, Motif, MotifAt, mix, useSvgId } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import "./rocket.css"
import type { RevealProps } from "./shared.tsx"

/**
 * A firework: night falls round it, the rocket's fuse fizzes, it launches with a sparkling trail,
 * slows at the top and bursts into a chrysanthemum of sparks in the theme's colours (some shaped
 * like its symbol); glitter crackles and falls, and the value glows in the middle of the burst.
 * Festive: on a quiet day the envelope plays instead (index.tsx).
 *
 * Everything is placed from the burst's centre, `BURST` px from the top of the box.
 */
const BURST = 104
/** How far the big sparks fly. */
const REACH = 100
/** The rocket climbs from below the box to the burst, from `LAUNCH` to `APEX` ms. */
const LAUNCH = 450
const APEX = 2200
const RISE = 196

/** Random-looking but fixed: the same on every phone. */
function noise(index: number, salt: number) {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

const RAYS = Array.from({ length: 26 }, (_, index) => ({
  angle: (index / 26) * 360 + noise(index, 1) * 6,
  reach: REACH * (0.86 + noise(index, 2) * 0.18),
  tint: index % 4,
}))
const INNER = Array.from({ length: 14 }, (_, index) => ({
  angle: (index / 14) * 360 + 12,
  reach: 50 + noise(index, 3) * 10,
}))
const MOTIFS = Array.from({ length: 8 }, (_, index) => ({
  angle: (index / 8) * 360 + 22,
  reach: 74 + noise(index, 4) * 14,
  size: 13 + Math.round(noise(index, 5) * 5),
}))
/** Glitter crackling as the burst dies, then drifting down. */
const GLITTER = Array.from({ length: 28 }, (_, index) => {
  const angle = noise(index, 6) * Math.PI * 2
  const distance = 30 + noise(index, 7) * 80
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance * 0.9,
    delay: 3000 + noise(index, 8) * 900,
    fall: 22 + noise(index, 9) * 26,
    white: index % 3 === 0,
  }
})
/** Stars in the patch of night. */
const STARS = Array.from({ length: 16 }, (_, index) => {
  const angle = noise(index, 10) * Math.PI * 2
  const distance = 40 + noise(index, 11) * 95
  return {
    x: Math.cos(angle) * distance * 1.05,
    y: Math.sin(angle) * distance * 0.95 + 10,
    size: noise(index, 12) > 0.75 ? 3 : 2,
    delay: noise(index, 13) * 1500,
  }
})
/**
 * Sparks the rocket sheds on its way up, at fixed heights: each lights when the rocket's tail
 * passes it (the climb eases out like `1 - (1 - t)²`).
 */
const SHED = Array.from({ length: 11 }, (_, index) => {
  const y = 250 - index * 11
  const progress = 1 - (y - BURST - 60) / RISE
  const time = 1 - Math.sqrt(Math.max(0, 1 - progress))
  return { x: (noise(index, 14) - 0.5) * 12, y, delay: LAUNCH + time * (APEX - LAUNCH) }
})

/** The fuse's sparks, sprayed up before the launch. */
const FOUNTAIN = Array.from({ length: 9 }, (_, index) => ({
  x: (noise(index, 16) - 0.5) * 40,
  y: -14 - noise(index, 17) * 22,
  delay: index * 55,
}))

/** The value's size: up to about 230 px across. */
function textSize(value: string): CSSProperties {
  const n = value.length
  const fontSize = n <= 4 ? 52 : n <= 7 ? 40 : n <= 12 ? 28 : n <= 24 ? 22 : n <= 48 ? 16 : 13
  return { fontSize, lineHeight: n <= 12 ? 1 : 1.15 }
}

export default function Rocket({ look, value }: RevealProps) {
  const { light, main, deep, accent } = look.colors
  const night = mix("#0a1030", darker(deep, 30), 80)
  const tints = [accent, lighter(light, 25), lighter(main, 30), lighter(accent, 55)]
  return (
    <div className="absolute inset-0">
      {/* A patch of night sky, so the burst shines on light pages too. */}
      <div
        className="rocket-night absolute left-1/2"
        style={{
          top: BURST - 150,
          width: 310,
          height: 330,
          marginLeft: -155,
          background: `radial-gradient(closest-side, ${night} 0%, ${night} 46%, ${mix(night, "transparent", 70)} 66%, ${mix(mix(night, main, 70), "transparent", 25)} 86%, transparent 100%)`,
        }}
      />
      <div className="absolute left-1/2" style={{ top: BURST }}>
        {STARS.map((star) => (
          <span
            key={`${star.x}:${star.y}`}
            className="rocket-star absolute rounded-full bg-white"
            style={{
              left: star.x,
              top: star.y,
              width: star.size,
              height: star.size,
              animationDelay: `${300 + star.delay}ms`,
            }}
          />
        ))}
        {/* The night lights up when it bursts, and keeps a little of it. */}
        <span
          className="rocket-glow absolute rounded-full"
          style={{
            left: -150,
            top: -150,
            width: 300,
            height: 300,
            background: `radial-gradient(closest-side, ${mix(lighter(light, 30), "transparent", 40)}, ${mix(light, "transparent", 15)} 55%, transparent 80%)`,
          }}
        />
      </div>

      {/* The launch, faded out at the bottom of the box. */}
      <div className="rocket-launchpad absolute inset-x-0 -top-10 bottom-0">
        <div className="absolute left-1/2" style={{ top: BURST + 40 }}>
          {SHED.map((spark) => (
            <span
              key={spark.y}
              className="rocket-shed absolute size-[3px] rounded-full"
              style={{
                left: spark.x,
                top: spark.y - BURST,
                background: lighter(accent, 50),
                boxShadow: `0 0 4px 1px ${mix(accent, "transparent", 30)}`,
                animationDelay: `${Math.round(spark.delay)}ms`,
              }}
            />
          ))}
          <div className="rocket-climb absolute" style={{ top: 0 }}>
            <div className="rocket-sway">
              {/* The sparkling trail and the flame, then the rocket on its stick. */}
              <span
                className="rocket-trail absolute"
                style={{
                  left: -3,
                  top: 54,
                  width: 6,
                  height: 120,
                  borderRadius: 3,
                  background: `linear-gradient(to bottom, white, ${lighter(accent, 30)} 12%, ${mix(accent, "transparent", 45)} 45%, transparent)`,
                }}
              />
              {[0, 1, 2, 3, 4, 5, 6].map((index) => (
                <span
                  key={index}
                  className="rocket-fizz absolute size-[3px] rounded-full bg-white"
                  style={{
                    left: -1.5 + (noise(index, 15) - 0.5) * 10,
                    top: 64 + index * 12,
                    boxShadow: `0 0 4px ${accent}`,
                    animationDelay: `${index * 70}ms`,
                  }}
                />
              ))}
              <span
                className="rocket-flame absolute rounded-full"
                style={{
                  left: -10,
                  top: 46,
                  width: 20,
                  height: 28,
                  background: `radial-gradient(closest-side, white 0%, ${lighter(accent, 40)} 40%, ${mix(accent, "transparent", 40)} 70%, transparent)`,
                }}
              />
              <RocketBody look={look} />
            </div>
          </div>
        </div>
      </div>

      {/* The fuse fizzing at the bottom before the launch: a glow and a fountain of sparks. */}
      <div className="absolute left-1/2" style={{ top: 244 }}>
        <span
          className="rocket-fuse absolute rounded-full"
          style={{
            left: -22,
            top: -22,
            width: 44,
            height: 44,
            background: `radial-gradient(closest-side, white, ${mix(accent, "transparent", 45)} 45%, transparent)`,
          }}
        />
        {FOUNTAIN.map((spark) => (
          <span
            key={spark.delay}
            className="rocket-spray absolute size-[3px] rounded-full"
            style={
              {
                left: -1.5,
                top: -1.5,
                background: lighter(accent, 50),
                boxShadow: `0 0 4px 1px ${mix(accent, "transparent", 30)}`,
                "--x": `${spark.x}px`,
                "--y": `${spark.y}px`,
                animationDelay: `${spark.delay}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* The burst. */}
      <div className="absolute left-1/2" style={{ top: BURST }}>
        <span
          className="rocket-flash absolute rounded-full"
          style={{
            left: -80,
            top: -80,
            width: 160,
            height: 160,
            background: `radial-gradient(closest-side, white 0%, white 25%, ${mix(lighter(accent, 40), "transparent", 60)} 55%, transparent)`,
          }}
        />
        <div className="rocket-droop absolute">
          {INNER.map((ray) => (
            <Ray
              key={`i${ray.angle}`}
              angle={ray.angle}
              reach={ray.reach}
              color="white"
              glow={accent}
              inner
            />
          ))}
          {RAYS.map((ray) => (
            <Ray
              key={ray.angle}
              angle={ray.angle}
              reach={ray.reach}
              color={tints[ray.tint] ?? accent}
              glow={tints[ray.tint] ?? accent}
            />
          ))}
          {MOTIFS.map((spark, index) => {
            const rad = (spark.angle * Math.PI) / 180
            return (
              <span
                key={spark.angle}
                className="rocket-motif absolute"
                style={
                  {
                    left: -spark.size / 2,
                    top: -spark.size / 2,
                    "--x": `${Math.cos(rad) * spark.reach}px`,
                    "--y": `${Math.sin(rad) * spark.reach}px`,
                  } as CSSProperties
                }
              >
                <Motif
                  look={look}
                  color={index % 2 ? lighter(accent, 25) : lighter(light, 30)}
                  stroke="white"
                  style={{
                    width: spark.size,
                    height: spark.size,
                    filter: `drop-shadow(0 0 4px ${index % 2 ? accent : light})`,
                  }}
                />
              </span>
            )
          })}
        </div>
        {GLITTER.map((bit) => (
          <span
            key={`${bit.x}:${bit.y}`}
            className="rocket-glitter absolute size-[3px] rounded-full"
            style={
              {
                left: bit.x,
                top: bit.y,
                background: bit.white ? "white" : lighter(accent, 45),
                boxShadow: `0 0 5px 1px ${mix(bit.white ? light : accent, "transparent", 25)}`,
                "--fall": `${bit.fall}px`,
                animationDelay: `${Math.round(bit.delay)}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* The value, glowing in the middle of it. */}
      <div
        className="absolute inset-x-0 z-20 flex items-center justify-center px-8"
        style={{ top: BURST - 70, height: 140 }}
      >
        <span
          className="rocket-value max-w-[236px] text-center font-display font-semibold tracking-tight text-white [overflow-wrap:anywhere]"
          style={{
            ...textSize(value),
            textShadow: `0 1px 2px ${mix(night, "transparent", 40)}, 0 0 10px ${mix(accent, "transparent", 10)}, 0 0 26px ${light}, 0 0 44px ${mix(accent, "transparent", 40)}`,
          }}
        >
          {value}
        </span>
      </div>
    </div>
  )
}

/** One spark of the burst: a head flying out from the centre, a fading streak behind it. */
function Ray({
  angle,
  reach,
  color,
  glow,
  inner,
}: {
  angle: number
  reach: number
  color: string
  glow: string
  inner?: boolean
}) {
  const length = inner ? 26 : 44
  return (
    <div className="absolute" style={{ transform: `rotate(${angle}deg)` }}>
      <span
        className={inner ? "rocket-streak rocket-inner absolute" : "rocket-streak absolute"}
        style={
          {
            left: 0,
            top: -1,
            width: length,
            height: 2,
            borderRadius: 1,
            background: `linear-gradient(to right, transparent, ${mix(color, "transparent", 70)})`,
            "--from": `${-length}px`,
            "--to": `${reach - length}px`,
          } as CSSProperties
        }
      />
      <span
        className={
          inner ? "rocket-head rocket-inner absolute rounded-full" : "rocket-head absolute rounded-full"
        }
        style={
          {
            left: -2.5,
            top: -2.5,
            width: inner ? 4 : 5,
            height: inner ? 4 : 5,
            background: inner ? "white" : lighter(color, 30),
            boxShadow: `0 0 6px 2px ${mix(glow, "transparent", 35)}`,
            "--to": `${reach}px`,
          } as CSSProperties
        }
      />
    </div>
  )
}

/** The rocket, nose at (0, 0), about 22 wide and 80 tall with its stick. */
function RocketBody({ look }: { look: Look }) {
  const { main, deep, light, accent, accentDeep } = look.colors
  const tube = useSvgId("rocket-tube")
  const cone = useSvgId("rocket-cone")
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 80"
      className="absolute"
      style={{ left: -14, top: 0, width: 28, height: 93 }}
      overflow="visible"
    >
      <defs>
        <linearGradient id={tube} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={darker(main, 15)} />
          <stop offset="0.3" stopColor={lighter(light, 35)} />
          <stop offset="0.55" stopColor={main} />
          <stop offset="1" stopColor={darker(deep, 25)} />
        </linearGradient>
        <linearGradient id={cone} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={accentDeep} />
          <stop offset="0.35" stopColor={lighter(accent, 50)} />
          <stop offset="0.6" stopColor={accent} />
          <stop offset="1" stopColor={darker(accentDeep, 25)} />
        </linearGradient>
      </defs>
      {/* The stick, the fins, the tube, its bands, the cone. */}
      <rect x="11.2" y="44" width="1.6" height="36" rx="0.8" fill="#9a6a3a" />
      <path d="M5 34 L0.5 44 L5 42 Z M19 34 L23.5 44 L19 42 Z" fill={`url(#${cone})`} />
      <rect x="5" y="13" width="14" height="31" rx="1.5" fill={`url(#${tube})`} />
      <rect x="5" y="15" width="14" height="3" fill={`url(#${cone})`} />
      <rect x="5" y="39" width="14" height="3" fill={`url(#${cone})`} />
      <MotifAt look={look} x={12} y={28.5} size={8} fill="white" />
      <path d="M5 14 C5 7 9 2 12 0 C15 2 19 7 19 14 Z" fill={`url(#${cone})`} />
      <path
        d="M8.5 11 C9 7 10.5 4.5 12 3"
        stroke="white"
        strokeWidth="1"
        fill="none"
        opacity="0.7"
        strokeLinecap="round"
      />
      <rect x="6.5" y="44" width="11" height="2.4" rx="1" fill={darker(deep, 40)} />
    </svg>
  )
}
