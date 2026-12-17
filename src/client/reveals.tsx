import type { CSSProperties, ReactNode } from "react"
import { REVEALS, type Reveal, type RevealKind } from "../activities/reveal.ts"
import { SPARKLE_PATH, XMAS } from "../activities/secret-santa/decorations.tsx"
import { useLook } from "./audience/look.ts"
import { useT } from "./i18n.tsx"
import { cx, Field, Select } from "./ui.tsx"

/**
 * The magic reveals of a drawn number or answer, on phones: a marble out of a bag, a magic card
 * out of a shuffled deck, or a potion whose cloud lets the value out. Each has a plain and a
 * Christmas version. Mount one only while the reveal runs (`useRevealing(drawnAt, MAGIC_MS)`):
 * everything is CSS animation, timed from the mount.
 */

/** How long a reveal runs: the build-up, the value coming out, a moment to read it. */
export const MAGIC_MS = 4800
/** When the value shows, in every reveal. */
const VALUE_AT = 2700

export function MagicReveal({ kind, value }: { kind: RevealKind; value: string }) {
  const christmas = useLook().style === "christmas"
  return (
    <div className="relative mx-auto h-64 w-full max-w-xs" aria-hidden>
      {kind === "bag" ? (
        <Bag christmas={christmas} value={value} />
      ) : kind === "cards" ? (
        <Cards christmas={christmas} value={value} />
      ) : (
        <Potion christmas={christmas} value={value} />
      )}
      {/* Where the value ends up in each reveal: the sparkles fly off from there. */}
      <Sparkles christmas={christmas} top={kind === "bag" ? 76 : kind === "cards" ? 96 : 70} />
    </div>
  )
}

/** Shorter values take bigger digits; a long word wraps. */
function valueSize(value: string) {
  return value.length <= 4 ? "text-5xl" : value.length <= 8 ? "text-4xl" : "text-2xl"
}

function delay(ms: number): CSSProperties {
  return { animationDelay: `${ms}ms` }
}

// ---- a marble out of a bag ---------------------------------------------------------------------

function Bag({ christmas, value }: { christmas: boolean; value: string }) {
  const body = christmas ? XMAS.red : "#1156ae"
  const shade = christmas ? XMAS.redDark : "#0b3f82"
  return (
    <>
      {/* The marble starts inside the bag, rises out of its mouth, then grows with the value. */}
      <div
        className="magic-marble absolute top-[118px] left-1/2 z-0 -ml-7 flex size-14 items-center justify-center rounded-full"
        style={{
          background: christmas
            ? `radial-gradient(circle at 32% 28%, white 0 8%, ${XMAS.gold} 9% 30%, ${XMAS.goldDark} 75%)`
            : "radial-gradient(circle at 32% 28%, white 0 8%, #74d4ff 9% 35%, #1156ae 80%)",
        }}
      >
        {christmas && (
          <span className="absolute -top-1.5 h-2 w-3 rounded-sm" style={{ background: XMAS.goldDark }} />
        )}
        <span
          className={cx(
            "magic-value-in font-display leading-none font-semibold text-white",
            value.length > 4 ? "text-[0.6rem]" : "text-lg",
          )}
          style={delay(VALUE_AT)}
        >
          {value}
        </span>
      </div>
      <svg
        aria-hidden
        viewBox="0 0 160 140"
        className="magic-bag absolute bottom-0 left-1/2 z-10 w-44 -translate-x-1/2"
      >
        <defs>
          <radialGradient id={`bag-${christmas}`} cx="40%" cy="40%" r="70%">
            <stop offset="0" stopColor={body} />
            <stop offset="1" stopColor={shade} />
          </radialGradient>
        </defs>
        {/* The pouch, gathered at the neck by its string. */}
        <path
          d="M52 38 C30 52 14 80 18 104 C22 128 50 136 80 136 C110 136 138 128 142 104 C146 80 130 52 108 38 Z"
          fill={`url(#bag-${christmas})`}
        />
        <path d="M52 38 C60 30 100 30 108 38 C100 44 60 44 52 38 Z" fill={shade} />
        {christmas ? (
          <>
            {/* Santa's sack: a white fur cuff and a gold rope. */}
            <path
              d="M44 34 C60 24 100 24 116 34 C118 42 42 42 44 34 Z"
              fill="white"
              stroke={XMAS.frost}
              strokeWidth="2"
            />
            <path
              d="M80 40 C70 54 64 60 58 66 M80 40 C90 54 96 60 102 66"
              stroke={XMAS.gold}
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            <path d={SPARKLE_PATH} transform="translate(70 84) scale(1)" fill={XMAS.gold} />
          </>
        ) : (
          <>
            <path
              d="M54 42 C64 48 96 48 106 42"
              stroke="#ffb900"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            <path d="M80 46 L70 62 M80 46 L90 62" stroke="#ffb900" strokeWidth="3.5" strokeLinecap="round" />
            <text x="80" y="102" textAnchor="middle" fontSize="26" fill="white" opacity="0.9">
              ?
            </text>
          </>
        )}
      </svg>
    </>
  )
}

// ---- a magic card out of a deck ----------------------------------------------------------------

const DECK = [0, 1, 2, 3, 4]

function Cards({ christmas, value }: { christmas: boolean; value: string }) {
  const back: CSSProperties = christmas
    ? {
        background: `radial-gradient(circle, ${XMAS.gold} 0 2px, transparent 3px) 0 0 / 14px 14px, ${XMAS.red}`,
        border: `3px solid ${XMAS.pine}`,
      }
    : {
        background:
          "repeating-linear-gradient(45deg, rgb(255 255 255 / 0.14) 0 6px, transparent 6px 12px), linear-gradient(135deg, #51a2ff, #1156ae)",
        border: "3px solid white",
      }
  return (
    <div className="absolute inset-x-0 top-6 flex justify-center">
      {/* The deck shuffles, then fans out and fades while the top card comes forward. */}
      {DECK.map((index) => (
        <div
          key={index}
          className="magic-deck-card absolute h-36 w-24 rounded-xl shadow-[0_10px_20px_-10px_rgb(0_0_0/0.4)]"
          style={
            {
              ...back,
              "--dx": `${index % 2 ? 70 : -70}px`,
              "--fan": `${(index - 2) * 16}deg`,
              animationDelay: `${index * 60}ms`,
              top: `${-index * 2}px`,
            } as CSSProperties
          }
        />
      ))}
      <div className="magic-card absolute z-10 h-36 w-24" style={{ perspective: "700px" }}>
        <div className="magic-card-turn relative size-full" style={{ transformStyle: "preserve-3d" }}>
          <div className="absolute inset-0 rounded-xl [backface-visibility:hidden]" style={back} />
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]"
            style={
              christmas
                ? {
                    background: `linear-gradient(160deg, ${XMAS.gold}, ${XMAS.goldDark})`,
                    border: `3px solid ${XMAS.white}`,
                    color: XMAS.redDark,
                    boxShadow: `0 0 30px ${XMAS.gold}`,
                  }
                : {
                    background: "linear-gradient(160deg, white, #e0f2fe)",
                    border: "3px solid #ffb900",
                    color: "#1156ae",
                    boxShadow: "0 0 30px rgb(255 185 0 / 0.7)",
                  }
            }
          >
            <span className="text-xs">{christmas ? "❄ ✦ ❄" : "✦"}</span>
            <span
              className={cx(
                "font-display leading-none font-semibold break-words",
                value.length <= 3 ? "text-4xl" : value.length <= 6 ? "text-2xl" : "text-base",
              )}
            >
              {value}
            </span>
            <span className="text-xs">{christmas ? "❄ ✦ ❄" : "✦"}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---- a potion and its cloud --------------------------------------------------------------------

const BUBBLES = [
  { x: 64, size: 5, delay: 0 },
  { x: 76, size: 4, delay: 350 },
  { x: 86, size: 6, delay: 700 },
  { x: 70, size: 3, delay: 1050 },
  { x: 92, size: 4, delay: 500 },
]
const PUFFS = [
  { x: -46, y: 8, size: 70, delay: 0 },
  { x: 40, y: 10, size: 74, delay: 80 },
  { x: -10, y: -14, size: 96, delay: 40 },
  { x: -70, y: 30, size: 52, delay: 140 },
  { x: 66, y: 32, size: 56, delay: 120 },
  { x: 0, y: 30, size: 90, delay: 60 },
]

function Potion({ christmas, value }: { christmas: boolean; value: string }) {
  const liquid = christmas ? [XMAS.pineLight, XMAS.pine] : ["#a78bfa", "#1156ae"]
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 160 170"
        className="magic-potion absolute bottom-0 left-1/2 w-36 -translate-x-1/2"
      >
        <defs>
          <linearGradient id={`liquid-${christmas}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={liquid[0]} />
            <stop offset="1" stopColor={liquid[1]} />
          </linearGradient>
        </defs>
        {/* A round flask with a cork, half full of something glowing. */}
        <rect x="66" y="14" width="28" height="14" rx="3" fill={christmas ? XMAS.redDark : "#a16207"} />
        <path
          d="M68 28 h24 v30 c26 10 42 32 42 58 c0 30 -24 50 -54 50 c-30 0 -54 -20 -54 -50 c0 -26 16 -48 42 -58 Z"
          fill={christmas ? XMAS.ice : "rgb(224 242 254 / 0.7)"}
          stroke={christmas ? XMAS.sky : "#93c5fd"}
          strokeWidth="3"
        />
        <path
          d="M30 106 c14 -8 34 -8 50 0 c16 8 36 8 50 0 c4 34 -20 56 -50 56 c-30 0 -54 -22 -50 -56 Z"
          fill={`url(#liquid-${christmas})`}
          className="magic-liquid"
        />
        {BUBBLES.map((bubble) => (
          <circle
            key={bubble.x}
            cx={bubble.x}
            cy="150"
            r={bubble.size}
            fill="white"
            opacity="0.7"
            className="magic-bubble"
            style={delay(bubble.delay)}
          />
        ))}
        <ellipse cx="56" cy="96" rx="6" ry="14" fill="white" opacity="0.5" transform="rotate(25 56 96)" />
        {christmas && <path d="M66 30 l-14 -8 v16 Z M94 30 l14 -8 v16 Z" fill={XMAS.red} />}
      </svg>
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
              background: christmas ? "white" : "radial-gradient(circle at 40% 35%, white, #e0e7ff)",
              boxShadow: christmas ? `0 0 24px ${XMAS.sky}` : "0 0 24px rgb(167 139 250 / 0.6)",
              animationDelay: `${1800 + puff.delay}ms`,
            }}
          />
        ))}
        {christmas &&
          [-80, -40, 40, 82].map((x, index) => (
            <span
              key={x}
              className="magic-value-in absolute text-lg"
              style={{ left: x, top: index % 2 ? -40 : 34, color: XMAS.sky, ...delay(2200 + index * 90) }}
            >
              ❄
            </span>
          ))}
      </div>
      <Value christmas={christmas} value={value} className="top-[70px]" />
    </>
  )
}

/** The drawn value, popping out in the middle (the potion's; the others carry it themselves). */
function Value({ christmas, value, className }: { christmas: boolean; value: string; className?: string }) {
  return (
    <div className={cx("absolute inset-x-0 z-20 flex -translate-y-1/2 justify-center px-6", className)}>
      <span
        className={cx(
          "magic-value-pop max-w-full text-center font-display leading-none font-semibold tracking-tight break-words",
          valueSize(value),
        )}
        style={{
          color: christmas ? XMAS.redDark : "#1156ae",
          textShadow: christmas
            ? `0 0 18px ${XMAS.gold}`
            : "0 0 18px rgb(255 255 255), 0 0 30px rgb(167 139 250 / 0.8)",
          ...delay(VALUE_AT),
        }}
      >
        {value}
      </span>
    </div>
  )
}

// ---- sparkles flying off when the value shows --------------------------------------------------

const SPARKS = Array.from({ length: 8 }, (_, index) => {
  const angle = (index / 8) * Math.PI * 2
  return { x: Math.cos(angle) * 90, y: Math.sin(angle) * 70, size: index % 2 ? 12 : 18 }
})

function Sparkles({ christmas, top }: { christmas: boolean; top: number }): ReactNode {
  const colors = christmas
    ? [XMAS.gold, XMAS.red, XMAS.white, XMAS.pineLight]
    : ["#ffb900", "#51a2ff", "white", "#a78bfa"]
  return (
    <div className="pointer-events-none absolute left-1/2 z-30" style={{ top }}>
      {SPARKS.map((spark, index) => (
        <svg
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed decoration
          key={index}
          aria-hidden
          viewBox="0 0 20 20"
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
        >
          <path
            d={SPARKLE_PATH}
            fill={colors[index % colors.length]}
            stroke={christmas ? XMAS.goldDark : "#1156ae"}
            strokeWidth="0.6"
          />
        </svg>
      ))}
    </div>
  )
}

// ---- the admin's choice ------------------------------------------------------------------------

/** Picks how phones reveal the draw, in the editors of the types that have one. */
export function RevealField({
  value,
  onChange,
}: {
  value: Reveal | undefined
  onChange: (reveal: Reveal) => void
}) {
  const t = useT()
  const labels: Record<Reveal, string> = {
    random: t({ it: "A sorpresa, ogni volta diversa", en: "A surprise, different every time" }),
    bag: t({ it: "Sacchetto: esce una biglia", en: "Bag: a marble comes out" }),
    cards: t({ it: "Mazzo di carte: sbuca la carta magica", en: "Deck of cards: the magic card shows up" }),
    potion: t({ it: "Pozione magica: esce da una nuvola", en: "Magic potion: it comes out of a cloud" }),
  }
  return (
    <Field
      label={t({ it: "Animazione sui telefoni", en: "Animation on phones" })}
      hint={t({
        it: "Come i telefoni svelano il risultato dell'estrazione. Si può cambiare quando vuoi, a Natale ha la sua versione.",
        en: "How phones reveal the draw. Change it any time; it has a Christmas version.",
      })}
    >
      <Select
        className="w-auto"
        value={value ?? "random"}
        onChange={(reveal) => onChange(reveal as Reveal)}
        options={REVEALS.map((reveal) => ({ value: reveal, label: labels[reveal] }))}
      />
    </Field>
  )
}
