import { type ReactNode, useEffect, useState } from "react"
import { XMAS } from "../activities/secret-santa/decorations.tsx"
import { useLook } from "./audience/look.ts"
import { useReducedMotion } from "./audience-ui.tsx"

/**
 * A short scene when an answer is sent, over the activity: a ballot into the box (at Christmas a
 * letter into a red postbox) or a coin into the piggy bank (at Christmas into a stocking). It never
 * takes taps and leaves after `SENT_MS`; nothing plays under reduced motion.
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
  const christmas = useLook().style === "christmas"
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
      <div className="sent-card flex w-40 flex-col items-center rounded-[28px] border-[1.5px] border-white bg-white/90 px-4 pt-3 pb-3.5 shadow-[0_24px_50px_-24px_rgb(17_86_174/0.6)] backdrop-blur-sm">
        <svg aria-hidden viewBox="0 -24 120 124" className="w-28 overflow-visible">
          {kind === "ballot" ? christmas ? <Postbox /> : <BallotBox /> : christmas ? <Stocking /> : <Piggy />}
        </svg>
        {label && (
          <p className="sent-label mt-1 font-display text-lg font-medium text-pn tabular-nums">{label}</p>
        )}
      </div>
    </div>
  )
}

/** Clips what falls in: everything above `y` shows, the rest is inside the box. */
function Above({ id, y, children }: { id: string; y: number; children: ReactNode }) {
  return (
    <>
      <clipPath id={id}>
        <rect x="-20" y="-60" width="160" height={y + 60} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </>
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

function BallotBox() {
  return (
    <>
      <Above id="sent-ballot" y={50}>
        <g className="sent-drop">
          <rect x="46" y="8" width="28" height="36" rx="3" fill="white" stroke="#51a2ff" strokeWidth="2" />
          <path d="M52 18 h16 M52 24 h10" stroke="#b8e6fe" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M53 32 l4 4 l8 -8" stroke="#1156ae" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      </Above>
      <g className="sent-bump" style={{ transformOrigin: "60px 92px" }}>
        <ellipse cx="60" cy="94" rx="38" ry="4" fill="#0f172a" opacity="0.1" />
        <rect x="24" y="48" width="72" height="44" rx="7" fill="#1156ae" />
        <rect x="24" y="48" width="72" height="44" rx="7" fill="url(#sent-shine)" />
        <rect x="38" y="46" width="44" height="6" rx="3" fill="#0b3b7a" />
        <rect x="44" y="64" width="32" height="14" rx="4" fill="white" opacity="0.9" />
        <path d="M51 71 h18" stroke="#51a2ff" strokeWidth="2.4" strokeLinecap="round" />
        <defs>
          <linearGradient id="sent-shine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="white" stopOpacity="0.25" />
            <stop offset="0.5" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
      </g>
      <Check x={94} y={50} color="#00a63e" />
    </>
  )
}

function Postbox() {
  return (
    <>
      <Above id="sent-letter" y={47}>
        <g className="sent-drop">
          <rect
            x="42"
            y="14"
            width="36"
            height="24"
            rx="3"
            fill={XMAS.white}
            stroke={XMAS.sky}
            strokeWidth="1.8"
          />
          <path d="M42 15 L60 29 L78 15" stroke={XMAS.sky} strokeWidth="1.8" fill="none" />
          <circle cx="60" cy="29" r="4.5" fill={XMAS.red} />
        </g>
      </Above>
      <g className="sent-bump" style={{ transformOrigin: "60px 94px" }}>
        <ellipse cx="60" cy="95" rx="34" ry="4" fill={XMAS.navy} opacity="0.12" />
        <rect x="52" y="80" width="16" height="14" fill={XMAS.redDark} />
        <path d="M30 50 Q30 30 60 30 Q90 30 90 50 V82 H30 Z" fill={XMAS.red} />
        {/* Snow on the rounded top. */}
        <path
          d="M28 46 Q30 28 60 28 Q90 28 92 46 Q86 42 80 45 Q72 40 64 44 Q56 39 48 44 Q40 40 34 45 Q31 43 28 46 Z"
          fill={XMAS.ice}
          stroke={XMAS.sky}
          strokeWidth="1.5"
        />
        <rect x="40" y="46" width="40" height="5" rx="2.5" fill={XMAS.navy} />
        <path
          d="M10 0 C11 6 14 9 20 10 C14 11 11 14 10 20 C9 14 6 11 0 10 C6 9 9 6 10 0 Z"
          transform="translate(52 58) scale(0.8)"
          fill={XMAS.gold}
        />
      </g>
      <Check x={92} y={48} color={XMAS.pine} />
    </>
  )
}

function Coin({ delay }: { delay: number }) {
  return (
    <g className="sent-coin" style={{ animationDelay: `${delay}ms` }}>
      <circle cx="60" cy="18" r="11" fill="#ffb900" stroke="#e17100" strokeWidth="2" />
      <text x="60" y="23" textAnchor="middle" fontSize="13" fontWeight="700" fill="#7b3306">
        €
      </text>
    </g>
  )
}

function Piggy() {
  return (
    <>
      <Above id="sent-piggy" y={47}>
        <Coin delay={0} />
        <Coin delay={260} />
      </Above>
      <g className="sent-bump" style={{ transformOrigin: "60px 92px" }}>
        <ellipse cx="60" cy="94" rx="36" ry="4" fill="#0f172a" opacity="0.1" />
        <rect x="36" y="78" width="9" height="14" rx="3" fill="#0069a8" />
        <rect x="74" y="78" width="9" height="14" rx="3" fill="#0069a8" />
        <path d="M34 50 L40 36 L48 47 Z" fill="#0069a8" />
        <ellipse cx="60" cy="66" rx="34" ry="22" fill="#51a2ff" />
        <ellipse cx="54" cy="58" rx="18" ry="8" fill="white" opacity="0.25" />
        <ellipse cx="93" cy="66" rx="7" ry="8" fill="#74d4ff" />
        <circle cx="91.5" cy="64" r="1.4" fill="#0b3b7a" />
        <circle cx="91.5" cy="68" r="1.4" fill="#0b3b7a" />
        <circle cx="78" cy="58" r="2.4" fill="#0b3b7a" />
        <path
          d="M26 64 q-6 -2 -4 -8 q3 -3 5 1"
          stroke="#51a2ff"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="48" y="44" width="24" height="5" rx="2.5" fill="#0b3b7a" />
      </g>
      <Check x={96} y={44} color="#00a63e" />
    </>
  )
}

function Stocking() {
  return (
    <>
      <Above id="sent-stocking" y={34}>
        <Coin delay={0} />
        <Coin delay={260} />
      </Above>
      <g className="sent-bump" style={{ transformOrigin: "60px 30px" }}>
        {/* Hung from a little ribbon loop. */}
        <path d="M46 32 q-8 -14 4 -14" stroke={XMAS.gold} strokeWidth="2.5" fill="none" />
        <path
          d="M44 44 H74 V68 Q74 74 80 75 H86 Q98 77 97 87 Q96 97 84 97 H64 Q44 97 44 78 Z"
          fill={XMAS.red}
        />
        {/* Heel and toe patches. */}
        <path d="M44 78 Q44 97 62 97 Q56 86 44 80 Z" fill={XMAS.ice} stroke={XMAS.sky} strokeWidth="1.5" />
        <path
          d="M86 75 Q98 77 97 87 Q96 97 86 97 Q92 86 86 75 Z"
          fill={XMAS.ice}
          stroke={XMAS.sky}
          strokeWidth="1.5"
        />
        <rect
          x="39"
          y="30"
          width="42"
          height="15"
          rx="6"
          fill={XMAS.ice}
          stroke={XMAS.sky}
          strokeWidth="1.5"
        />
        <circle cx="47" cy="37.5" r="2" fill={XMAS.sky} />
        <circle cx="60" cy="36.5" r="2" fill={XMAS.sky} />
        <circle cx="73" cy="38" r="2" fill={XMAS.sky} />
      </g>
      <Check x={88} y={34} color={XMAS.pine} />
    </>
  )
}
