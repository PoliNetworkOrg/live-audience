import { type ComponentType, useEffect, useState } from "react"
import { REVEAL_KINDS, REVEALS, type Reveal, type RevealKind, revealFor } from "../../activities/reveal.ts"
import { type Text, useT } from "../i18n.tsx"
import { useLook } from "../themes/index.ts"
import { Field, Select } from "../ui.tsx"
import { type RevealProps, Sparkles, Value } from "./shared.tsx"

export { MAGIC_MS } from "./shared.tsx"

/**
 * The magic reveals of a drawn number or answer, on phones, in the theme's colours. Mount one only
 * while the reveal runs (`useRevealing(drawnAt, MAGIC_MS)`): everything is CSS animation, timed
 * from the mount. Each reveal is its own file, loaded when a game that draws is on screen
 * (`usePreloadReveals`), so phones that never see a draw never download them.
 * Festive reveals are never played on a quiet day: a surprise picks among the calm ones, and a
 * festive one picked by the admin turns into the envelope.
 */

type RevealInfo = {
  /** In the admin's menu: what comes out of what. */
  label: Text
  /** In the preview's menu. */
  short: Text
  /** A party (a firework, a slot machine…): never played on a quiet day of remembrance. */
  festive?: boolean
  load: () => Promise<{ default: ComponentType<RevealProps> }>
}

export const REVEAL_INFO: Record<RevealKind, RevealInfo> = {
  bag: {
    label: { it: "Sacchetto: esce una biglia", en: "Bag: a marble comes out" },
    short: { it: "Sacchetto", en: "Bag" },
    load: () => import("./bag.tsx"),
  },
  cards: {
    label: { it: "Mazzo di carte: sbuca la carta magica", en: "Deck of cards: the magic card shows up" },
    short: { it: "Mazzo di carte", en: "Deck of cards" },
    load: () => import("./cards.tsx"),
  },
  potion: {
    label: { it: "Pozione magica: esce da una nuvola", en: "Magic potion: it comes out of a cloud" },
    short: { it: "Pozione", en: "Potion" },
    load: () => import("./potion.tsx"),
  },
  envelope: {
    label: { it: "Busta sigillata: si rompe la ceralacca", en: "Sealed envelope: the wax seal breaks" },
    short: { it: "Busta sigillata", en: "Sealed envelope" },
    load: () => import("./envelope.tsx"),
  },
  chest: {
    label: {
      it: "Scrigno del tesoro: si apre tra i raggi d'oro",
      en: "Treasure chest: it opens in golden light",
    },
    short: { it: "Scrigno", en: "Treasure chest" },
    load: () => import("./chest.tsx"),
  },
  capsule: {
    label: { it: "Macchinetta delle capsule: ne scende una", en: "Capsule machine: one rolls out" },
    short: { it: "Capsule", en: "Capsule machine" },
    festive: true,
    load: () => import("./capsule.tsx"),
  },
  slot: {
    label: { it: "Slot machine: i rulli si fermano sul risultato", en: "Slot machine: the reels stop on it" },
    short: { it: "Slot machine", en: "Slot machine" },
    festive: true,
    load: () => import("./slot.tsx"),
  },
  scratch: {
    label: {
      it: "Gratta e vinci: la moneta gratta via l'argento",
      en: "Scratch card: a coin scratches it off",
    },
    short: { it: "Gratta e vinci", en: "Scratch card" },
    festive: true,
    load: () => import("./scratch.tsx"),
  },
  crystal: {
    label: { it: "Sfera di cristallo: la nebbia si dirada", en: "Crystal ball: the mist clears" },
    short: { it: "Sfera di cristallo", en: "Crystal ball" },
    load: () => import("./crystal.tsx"),
  },
  rocket: {
    label: { it: "Fuoco d'artificio: esplode in cielo", en: "Firework: it bursts in the sky" },
    short: { it: "Fuoco d'artificio", en: "Firework" },
    festive: true,
    load: () => import("./rocket.tsx"),
  },
  cookie: {
    label: {
      it: "Biscotto della fortuna: si spezza e c'è il bigliettino",
      en: "Fortune cookie: it cracks open",
    },
    short: { it: "Biscotto della fortuna", en: "Fortune cookie" },
    load: () => import("./cookie.tsx"),
  },
}

/** What a festive reveal picked by the admin turns into on a quiet day: sober, still a surprise. */
const QUIET_STANDIN: RevealKind = "envelope"
/** The surprises of a quiet day: never a party. */
const CALM_KINDS = REVEAL_KINDS.filter((kind) => !REVEAL_INFO[kind].festive)

/** The reveal a draw plays in this look. */
function shownKind(reveal: Reveal | undefined, drawnAt: number, quiet: boolean): RevealKind {
  const kind = revealFor(reveal, drawnAt, quiet ? CALM_KINDS : REVEAL_KINDS)
  return quiet && REVEAL_INFO[kind].festive ? QUIET_STANDIN : kind
}

const loaded = new Map<RevealKind, ComponentType<RevealProps>>()
const loading = new Map<RevealKind, Promise<void>>()

/** Downloads a reveal once; a failed download (offline, an old page after a release) is tried again next time. */
function load(kind: RevealKind) {
  let promise = loading.get(kind)
  if (!promise) {
    promise = REVEAL_INFO[kind].load().then((module) => {
      loaded.set(kind, module.default)
    })
    promise.catch(() => loading.delete(kind))
    loading.set(kind, promise)
  }
  return promise
}

/** Every reveal, for the admin's animation preview: each plays in full the first time. */
export function preloadAllReveals() {
  for (const kind of REVEAL_KINDS) load(kind).catch(() => {})
}

/**
 * In the audience view of a game that draws: fetch the reveals it may play while people are still
 * answering, so the reveal starts the moment the draw arrives. Only the one picked, or every
 * surprise of this look's day.
 */
export function usePreloadReveals(reveal: Reveal | undefined) {
  const { quiet = false } = useLook()
  useEffect(() => {
    const kinds =
      reveal && reveal !== "random" ? [shownKind(reveal, 0, quiet)] : quiet ? CALM_KINDS : REVEAL_KINDS
    for (const kind of kinds) load(kind).catch(() => {})
  }, [reveal, quiet])
}

/**
 * The reveal of the draw made at `drawnAt`, keyed by it. A reveal not downloaded by the time the
 * draw arrives is not waited for (its animation would start late, or restart): the value simply
 * pops out this time, and the reveal is fetched for the next draw.
 */
export function MagicReveal({
  reveal,
  drawnAt,
  value,
}: {
  reveal: Reveal | undefined
  drawnAt: number
  value: string
}) {
  const look = useLook()
  const kind = shownKind(reveal, drawnAt, look.quiet ?? false)
  // Picked once per reveal: a download landing mid-reveal must not swap it and restart it.
  const [Shown] = useState(() => loaded.get(kind) ?? null)
  useEffect(() => {
    if (!Shown) load(kind).catch(() => {})
  }, [Shown, kind])
  return (
    <>
      {/* The animation says nothing to screen readers: this does, until the verdict replaces it. */}
      <p role="status" className="sr-only">
        Estrazione in corso…
      </p>
      <div className="relative mx-auto h-64 w-full max-w-xs" aria-hidden>
        {Shown ? (
          <Shown look={look} value={value} />
        ) : (
          <>
            <Value look={look} value={value} className="top-1/2" />
            <Sparkles look={look} top={128} />
          </>
        )}
      </div>
    </>
  )
}

/** Picks how phones reveal the draw, in the editors of the types that have one. */
export function RevealField({
  value,
  onChange,
}: {
  value: Reveal | undefined
  onChange: (reveal: Reveal) => void
}) {
  const t = useT()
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
        options={REVEALS.map((reveal) => ({
          value: reveal,
          label:
            reveal === "random"
              ? t({ it: "A sorpresa, ogni volta diversa", en: "A surprise, different every time" })
              : t(REVEAL_INFO[reveal].label),
        }))}
      />
    </Field>
  )
}
