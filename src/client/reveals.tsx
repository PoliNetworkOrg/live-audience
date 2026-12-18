import type { CSSProperties, ReactNode } from "react"
import { REVEALS, type Reveal, type RevealKind } from "../activities/reveal.ts"
import { useT } from "./i18n.tsx"
import { CardFace, cardBack, Flask, Motif, mix, Pouch, sphere } from "./themes/art.tsx"
import { type Look, useLook } from "./themes/index.ts"
import { cx, Field, Select } from "./ui.tsx"

/**
 * The magic reveals of a drawn number or answer, on phones: a marble out of a bag, a magic card
 * out of a shuffled deck, or a potion whose cloud lets the value out, in the theme's colours. Mount one only while the reveal runs (`useRevealing(drawnAt, MAGIC_MS)`):
 * everything is CSS animation, timed from the mount.
 */

/** How long a reveal runs: the build-up, the value coming out, a moment to read it. */
export const MAGIC_MS = 4800
/** When the value shows, in every reveal. */
const VALUE_AT = 2700

export function MagicReveal({ kind, value }: { kind: RevealKind; value: string }) {
  const look = useLook()
  return (
    <>
      {/* The animation says nothing to screen readers: this does, until the verdict replaces it. */}
      <p role="status" className="sr-only">
        Estrazione in corso…
      </p>
      <div className="relative mx-auto h-64 w-full max-w-xs" aria-hidden>
        {kind === "bag" ? (
          <Bag look={look} value={value} />
        ) : kind === "cards" ? (
          <Cards look={look} value={value} />
        ) : (
          <Potion look={look} value={value} />
        )}
        {/* Where the value ends up in each reveal: the sparkles fly off from there. */}
        <Sparkles look={look} top={kind === "bag" ? 76 : kind === "cards" ? 96 : 70} />
      </div>
    </>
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

function Bag({ look, value }: { look: Look; value: string }) {
  return (
    <>
      {/* The marble starts inside the bag, rises out of its mouth, then grows with the value. */}
      <div
        className="magic-marble absolute top-[118px] left-1/2 z-0 -ml-7 flex size-14 items-center justify-center rounded-full shadow-[0_8px_18px_-6px_rgb(15_23_42/0.5)]"
        style={{ background: sphere(look.colors.accent) }}
      >
        <span
          className={cx(
            "magic-value-in font-display leading-none font-semibold",
            value.length > 4 ? "text-[0.6rem]" : "text-lg",
          )}
          style={{ ...delay(VALUE_AT), color: look.colors.accentInk }}
        >
          {value}
        </span>
      </div>
      <Pouch look={look} className="magic-bag absolute bottom-0 left-1/2 z-10 w-44 -translate-x-1/2" />
    </>
  )
}

// ---- a magic card out of a deck ----------------------------------------------------------------

const DECK = [0, 1, 2, 3, 4]

function Cards({ look, value }: { look: Look; value: string }) {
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
    </div>
  )
}

// ---- a potion and its cloud --------------------------------------------------------------------

const PUFFS = [
  { x: -46, y: 8, size: 70, delay: 0 },
  { x: 40, y: 10, size: 74, delay: 80 },
  { x: -10, y: -14, size: 96, delay: 40 },
  { x: -70, y: 30, size: 52, delay: 140 },
  { x: 66, y: 32, size: 56, delay: 120 },
  { x: 0, y: 30, size: 90, delay: 60 },
]

function Potion({ look, value }: { look: Look; value: string }) {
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
    </>
  )
}

/** The drawn value, popping out in the middle (the potion's; the others carry it themselves). */
function Value({ look, value, className }: { look: Look; value: string; className?: string }) {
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

// ---- sparkles flying off when the value shows --------------------------------------------------

const SPARKS = Array.from({ length: 10 }, (_, index) => {
  const angle = (index / 10) * Math.PI * 2
  return { x: Math.cos(angle) * 92, y: Math.sin(angle) * 72, size: index % 2 ? 12 : 18 }
})

function Sparkles({ look, top }: { look: Look; top: number }): ReactNode {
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
        it: "Come i telefoni svelano il risultato dell'estrazione. Si può cambiare quando vuoi; ogni tema ha i suoi colori.",
        en: "How phones reveal the draw. Change it any time; every theme has its own colours.",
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
