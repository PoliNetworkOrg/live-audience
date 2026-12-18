import { Flask, mix } from "../themes/art.tsx"
import "./potion.css"
import { type RevealProps, Sparkles, Value } from "./shared.tsx"

/** A potion whose cloud lets the value out. */
const PUFFS = [
  { x: -46, y: 8, size: 70, delay: 0 },
  { x: 40, y: 10, size: 74, delay: 80 },
  { x: -10, y: -14, size: 96, delay: 40 },
  { x: -70, y: 30, size: 52, delay: 140 },
  { x: 66, y: 32, size: 56, delay: 120 },
  { x: 0, y: 30, size: 90, delay: 60 },
]

export default function Potion({ look, value }: RevealProps) {
  return (
    <>
      <Flask look={look} className="magic-potion absolute bottom-0 left-1/2 w-36 -translate-x-1/2" />
      {/* The cloud bursts out of the flask; the value comes out of the cloud. */}
      <div className="absolute top-14 left-1/2">
        {PUFFS.map((puff) => (
          <span
            key={`${puff.x}:${puff.y}`}
            className="magic-puff absolute rounded-full"
            style={{
              left: puff.x - puff.size / 2,
              top: puff.y - puff.size / 2,
              width: puff.size,
              height: puff.size,
              background: `radial-gradient(circle at 38% 30%, white 30%, ${mix(look.colors.light, "white", 22)} 100%)`,
              boxShadow: `0 0 26px ${mix(look.colors.light, "transparent", 55)}, inset -6px -8px 14px ${mix(look.colors.light, "transparent", 30)}`,
              animationDelay: `${1800 + puff.delay}ms`,
            }}
          />
        ))}
      </div>
      <Value look={look} value={value} className="top-[70px]" />
      <Sparkles look={look} top={70} />
    </>
  )
}
