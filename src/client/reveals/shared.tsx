import type { CSSProperties, ReactNode } from "react"
import { Motif, mix } from "../themes/art.tsx"
import type { Look } from "../themes/types.ts"
import { cx } from "../ui.tsx"
import "./shared.css"

/**
 * What every reveal shares: its timing, its props, the value popping out and the sparkles flying
 * off. Each reveal is a file in this folder whose default export takes `RevealProps`; it is
 * mounted when the reveal starts, and every animation in it is CSS timed from that mount.
 */

/** How long a reveal runs: the build-up, the value coming out, a moment to read it. */
export const MAGIC_MS = 4800
/** When the value shows, in every reveal. */
export const VALUE_AT = 2700

export type RevealProps = {
  look: Look
  /** The drawn number (already formatted) or answer: up to 120 characters. */
  value: string
}

/** Shorter values take bigger digits; a long word wraps. */
export function valueSize(value: string) {
  return value.length <= 4 ? "text-5xl" : value.length <= 8 ? "text-4xl" : "text-2xl"
}

export function delay(ms: number): CSSProperties {
  return { animationDelay: `${ms}ms` }
}

/** The drawn value, popping out at `VALUE_AT` in the middle of the box, `className` placing it. */
export function Value({ look, value, className }: { look: Look; value: string; className?: string }) {
  return (
    <div className={cx("absolute inset-x-0 z-20 flex -translate-y-1/2 justify-center px-6", className)}>
      <span
        className={cx(
          "magic-value-pop max-w-full text-center font-display leading-none font-semibold tracking-tight break-words",
          valueSize(value),
        )}
        style={{
          color: look.colors.ink,
          textShadow: `0 0 2px white, 0 0 18px white, 0 0 30px ${mix(look.colors.accent, "transparent", 70)}`,
          ...delay(VALUE_AT),
        }}
      >
        {value}
      </span>
    </div>
  )
}

const SPARKS = Array.from({ length: 10 }, (_, index) => {
  const angle = (index / 10) * Math.PI * 2
  return { x: Math.cos(angle) * 92, y: Math.sin(angle) * 72, size: index % 2 ? 12 : 18 }
})

/** The theme's symbol flying off from `top` px when the value shows; nothing on quiet days. */
export function Sparkles({ look, top }: { look: Look; top: number }): ReactNode {
  if (look.quiet) return null
  const colors = [look.colors.accent, look.colors.light, "white", look.colors.main]
  return (
    <div className="pointer-events-none absolute left-1/2 z-30" style={{ top }}>
      {SPARKS.map((spark, index) => (
        <Motif
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed decoration
          key={index}
          look={look}
          color={colors[index % colors.length]}
          stroke={look.colors.accentDeep}
          className="magic-spark absolute"
          style={
            {
              width: spark.size,
              height: spark.size,
              "--x": `${spark.x}px`,
              "--y": `${spark.y}px`,
              animationDelay: `${VALUE_AT + 50}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
