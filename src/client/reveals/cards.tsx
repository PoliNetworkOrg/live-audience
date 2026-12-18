import type { CSSProperties } from "react"
import { CardFace, cardBack, Motif, sphere } from "../themes/art.tsx"
import { cx } from "../ui.tsx"
import "./cards.css"
import { type RevealProps, Sparkles } from "./shared.tsx"

/** A magic card out of a shuffled deck. */
const DECK = [0, 1, 2, 3, 4]

export default function Cards({ look, value }: RevealProps) {
  const back = cardBack(look)
  return (
    <div className="absolute inset-x-0 top-6 flex justify-center">
      {/* The deck shuffles, then fans out and fades while the top card comes forward. */}
      {DECK.map((index) => (
        <div
          key={index}
          className="magic-deck-card absolute h-36 w-24 rounded-xl"
          style={
            {
              ...back,
              "--dx": `${index % 2 ? 70 : -70}px`,
              "--tilt": `${index % 2 ? 7 : -7}deg`,
              "--fan": `${(index - 2) * 16}deg`,
              "--stagger": `${index * 60}ms`,
              top: `${-index * 2}px`,
            } as CSSProperties
          }
        />
      ))}
      <div className="magic-card absolute z-10 h-36 w-24" style={{ perspective: "700px" }}>
        <div className="magic-card-turn relative size-full" style={{ transformStyle: "preserve-3d" }}>
          <div
            className="absolute inset-0 grid place-items-center rounded-xl [backface-visibility:hidden]"
            style={back}
          >
            {/* A medallion in the middle of the back. */}
            <span
              className="grid size-12 place-items-center rounded-full"
              style={{
                background: sphere(look.colors.accent),
                boxShadow: "0 0 0 2px white, 0 6px 12px -4px rgb(15 23 42 / 0.5)",
              }}
            >
              <Motif look={look} color="white" className="size-6" />
            </span>
          </div>
          <CardFace look={look}>
            <span
              className={cx(
                "font-display leading-none font-semibold break-words",
                value.length <= 3 ? "text-4xl" : value.length <= 6 ? "text-2xl" : "text-base",
              )}
            >
              {value}
            </span>
          </CardFace>
        </div>
      </div>
      <Sparkles look={look} top={72} />
    </div>
  )
}
