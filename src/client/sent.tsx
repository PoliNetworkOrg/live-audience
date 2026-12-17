import { useEffect, useState } from "react"
import { useReducedMotion } from "./audience-ui.tsx"
import { Ballot, BallotBox, Coin, Piggy } from "./themes/art.tsx"
import { useLook } from "./themes/index.ts"

/**
 * A short scene when an answer is sent, over the activity: a ballot into the box or coins into the
 * piggy bank, both in the theme's colours (the piggy wears the theme's hat). It never takes taps
 * and leaves after `SENT_MS`; nothing plays under reduced motion.
 */

export const SENT_MS = 1700
export type SentKind = "ballot" | "coin"

/** Call `play` after a successful send; render `effect` inside a `relative` element. */
export function useSentEffect() {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState<{ id: number; kind: SentKind; label?: string } | null>(null)
  useEffect(() => {
    if (!shown) return
    const timer = setTimeout(() => setShown(null), SENT_MS)
    return () => clearTimeout(timer)
  }, [shown])
  const play = (kind: SentKind, label?: string) => {
    if (!reduced) setShown({ id: Date.now(), kind, label })
  }
  const effect = shown && <SentEffect key={shown.id} kind={shown.kind} label={shown.label} />
  return { play, effect }
}

function SentEffect({ kind, label }: { kind: SentKind; label?: string }) {
  const look = useLook()
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
      <div className="sent-card flex w-40 flex-col items-center rounded-[28px] border-[1.5px] border-white bg-white/90 px-4 pt-3 pb-3.5 shadow-[0_24px_50px_-24px_rgb(17_86_174/0.6)] backdrop-blur-sm">
        <svg aria-hidden viewBox="0 -24 120 124" className="w-28 overflow-visible">
          {kind === "ballot" ? (
            <BallotBox look={look}>
              <Ballot look={look} />
            </BallotBox>
          ) : (
            <Piggy look={look}>
              <Coin delay={0} />
              <Coin delay={260} />
            </Piggy>
          )}
          <Check x={94} y={kind === "ballot" ? 44 : 40} color="#00a63e" />
        </svg>
        {label && (
          <p
            className="sent-label mt-1 font-display text-lg font-medium tabular-nums"
            style={{ color: look.colors.ink }}
          >
            {label}
          </p>
        )}
      </div>
    </div>
  )
}

function Check({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g className="sent-check" style={{ transformOrigin: `${x}px ${y}px` }}>
      <circle cx={x} cy={y} r="11" fill={color} stroke="white" strokeWidth="2.5" />
      <path
        d={`M${x - 5} ${y + 0.5} l3.5 3.5 l6.5 -7`}
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  )
}
