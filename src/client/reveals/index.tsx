import { type ComponentType, lazy, Suspense, useEffect } from "react"
import { REVEAL_KINDS, REVEALS, type Reveal, type RevealKind } from "../../activities/reveal.ts"
import { type Text, useT } from "../i18n.tsx"
import { useLook } from "../themes/index.ts"
import { Field, Select } from "../ui.tsx"
import type { RevealProps } from "./shared.tsx"

export { MAGIC_MS } from "./shared.tsx"

/**
 * The magic reveals of a drawn number or answer, on phones, in the theme's colours. Mount one only
 * while the reveal runs (`useRevealing(drawnAt, MAGIC_MS)`): everything is CSS animation, timed
 * from the mount. Each reveal is its own file, loaded when a game that draws is on screen
 * (`usePreloadReveals`), so phones that never see a draw never download them.
 */

type RevealInfo = {
  /** In the admin's menu: what comes out of what. */
  label: Text
  /** In the preview's menu. */
  short: Text
  /** A party (a firework, a slot machine…): a quiet day of remembrance plays `QUIET_STANDIN`. */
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

/** What a festive reveal turns into on a quiet day: sober, and still a surprise. */
const QUIET_STANDIN: RevealKind = "envelope"

const loaded = new Map<RevealKind, ComponentType<RevealProps>>()
const loading = new Map<RevealKind, Promise<{ default: ComponentType<RevealProps> }>>()
const lazies = new Map<RevealKind, ComponentType<RevealProps>>()

function load(kind: RevealKind) {
  let promise = loading.get(kind)
  if (!promise) {
    promise = REVEAL_INFO[kind].load().then((module) => {
      loaded.set(kind, module.default)
      return module
    })
    // A failed download (offline) is tried again next time.
    promise.catch(() => loading.delete(kind))
    loading.set(kind, promise)
  }
  return promise
}

/** Downloads every reveal ahead of the draw, so the reveal starts the moment the draw arrives. */
export function preloadReveals() {
  for (const kind of REVEAL_KINDS) load(kind).catch(() => {})
}

/** In the audience view of a game that draws: fetch the reveals while people are still playing. */
export function usePreloadReveals() {
  useEffect(preloadReveals, [])
}

/** The reveal ready to render: at once if downloaded, else through Suspense. */
function revealComponent(kind: RevealKind): ComponentType<RevealProps> {
  const ready = loaded.get(kind)
  if (ready) return ready
  let waiting = lazies.get(kind)
  if (!waiting) {
    waiting = lazy(() => load(kind))
    lazies.set(kind, waiting)
  }
  return waiting
}

export function MagicReveal({ kind, value }: { kind: RevealKind; value: string }) {
  const look = useLook()
  const Shown = revealComponent(look.quiet && REVEAL_INFO[kind].festive ? QUIET_STANDIN : kind)
  return (
    <>
      {/* The animation says nothing to screen readers: this does, until the verdict replaces it. */}
      <p role="status" className="sr-only">
        Estrazione in corso…
      </p>
      <div className="relative mx-auto h-64 w-full max-w-xs" aria-hidden>
        <Suspense fallback={null}>
          <Shown look={look} value={value} />
        </Suspense>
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
