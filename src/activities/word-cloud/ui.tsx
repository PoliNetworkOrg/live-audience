import { type CSSProperties, useEffect, useState } from "react"
import { audienceField, Hint, Question, Saved, SubmitButton, Verdict } from "../../client/audience-ui.tsx"
import { plural, useT } from "../../client/i18n.tsx"
import { Motif, mix } from "../../client/themes/art.tsx"
import { type Paint, useLook } from "../../client/themes/index.ts"
import { cx, Field, Input, Textarea } from "../../client/ui.tsx"
import { defineActivityUI } from "../ui-types.ts"
import {
  normalizeWord,
  type WordCloudConfig,
  type WordCloudResponse,
  type WordCloudResults,
  wordCloud,
} from "./definition.ts"

function Editor({
  config,
  onChange,
}: {
  config: WordCloudConfig
  onChange: (config: WordCloudConfig) => void
}) {
  const t = useT()
  return (
    <div className="space-y-6">
      <Field
        label={t({ it: "Domanda", en: "Question" })}
        hint={t({
          it: "Quella a cui il pubblico risponde con parole o frasi brevi.",
          en: "What the audience answers with words or short phrases.",
        })}
      >
        <Textarea
          value={config.prompt}
          onChange={(e) => onChange({ ...config, prompt: e.target.value })}
          placeholder={t({ it: "Che gadget dovremmo fare?", en: "What gadgets should we make?" })}
        />
      </Field>
      <Field
        label={t({ it: "Parole o frasi per persona", en: "Words or phrases per person" })}
        hint={t({
          it: "Da 1 a 10. Ognuna fino a 60 caratteri; se una persona la ripete, conta una volta sola.",
          en: "From 1 to 10. Each up to 60 characters; repeated by one person, it counts once.",
        })}
      >
        <Input
          type="number"
          min={1}
          max={10}
          value={config.maxWords}
          onChange={(e) => onChange({ ...config, maxWords: Number(e.target.value) || 1 })}
          className="w-24"
        />
      </Field>
    </div>
  )
}

type CloudWord = { text: string; count: number }
type LiveCloudResults = { totalRespondents: number; words: CloudWord[] }

/** A pill's colours, for its CSS. */
function pillPaint(paint: Paint): CSSProperties {
  return { background: paint.fill, color: paint.text }
}

function hash(text: string) {
  let value = 0
  for (const char of text) value = (value * 31 + (char.codePointAt(0) ?? 0)) >>> 0
  return value
}

/** While answers are open the cloud sits above the box: only this many, so it stays small. */
const OPEN_CLOUD_WORDS = 12

/**
 * The words to draw: phones get only the most repeated ones, fewer still while answers are open,
 * so this person's own may be missing. They are added, smallest, so everyone always finds theirs.
 */
function withOwn(words: CloudWord[], mine: Set<string>, open: boolean): CloudWord[] {
  const top = open ? words.slice(0, OPEN_CLOUD_WORDS) : words
  const shown = new Set(top.map((word) => word.text))
  return [...top, ...[...mine].filter((text) => !shown.has(text)).map((text) => ({ text, count: 1 }))]
}

/** Most repeated first in, most repeated in the middle: the words alternate sides as they go. */
function centred<T>(items: T[]): T[] {
  const out: T[] = []
  for (const [index, item] of items.entries()) {
    if (index % 2) out.push(item)
    else out.unshift(item)
  }
  return out
}

/**
 * Everyone's words, as on the big screen, the most repeated ones largest and in the middle. Each
 * word floats gently and pops in again whenever someone else writes it too; this person's own
 * ones are highlighted. Themes may hang them as pills instead, like baubles, under falling snow.
 */
function LiveCloud({ words, mine, big }: { words: CloudWord[]; mine: Set<string>; big: boolean }) {
  const max = words.reduce((value, word) => Math.max(value, word.count), 1)
  const places = new Map(centred(words).map((word, index) => [word.text, index]))
  const ranks = new Map(words.map((word, index) => [word.text, index]))
  const look = useLook()
  const { words: style, Particles } = look
  const pills = style.kind === "pills"
  const empty = "Le parole compariranno qui, man mano che arrivano."
  return (
    <section
      aria-label="Le parole di tutti"
      className={cx(
        "relative flex flex-wrap content-center items-center justify-center overflow-hidden",
        pills
          ? "gap-x-1.5 gap-y-2.5 rounded-[24px] border-[1.5px] border-white bg-white/85 p-3"
          : "gap-x-3 gap-y-1 px-2 py-3",
        // Grows rather than clips: every word drawn, the person's own included, stays visible.
        big ? "min-h-40 tall:min-h-52" : "min-h-28 tall:min-h-36",
      )}
    >
      {Particles ? (
        <Particles />
      ) : (
        // A soft white cloud behind the words, no box.
        <span aria-hidden className="absolute inset-x-2 inset-y-1 rounded-[50%] bg-white/70 blur-2xl" />
      )}
      {words.length === 0 ? (
        <p className="relative text-sm text-slate-500">{empty}</p>
      ) : style.kind === "pills" ? (
        // Alphabetical in the page, ranked with `order`, as below.
        [...words]
          .sort((x, y) => (x.text < y.text ? -1 : 1))
          .map(({ text, count }) => (
            <span
              // A new count remounts the bauble, so it pops again.
              key={`${text}:${count}`}
              title={count === 1 ? "1 persona" : `${count} persone`}
              style={{
                order: ranks.get(text),
                ...pillPaint(mine.has(text) ? style.mine : count / max > 0.5 ? style.strong : style.weak),
                ...(style.cap ? ({ "--cap": style.cap } as CSSProperties) : {}),
                fontSize: `${(big ? 13 : 11) + (big ? 17 : 11) * (count / max)}px`,
                animationDelay: `${Math.min(ranks.get(text) ?? 0, 12) * 35}ms`,
              }}
              className={cx(
                "word-pill animate-bubble-in relative flex max-w-full items-center gap-1 rounded-full px-2.5 py-0.5 font-display leading-tight font-medium break-words",
                mine.has(text) && "word-pill-mine",
                style.cap && "word-pill-cap",
              )}
            >
              {/* This person's own words carry the theme's symbol. */}
              {mine.has(text) && <Motif look={look} color="currentColor" className="size-[0.8em] shrink-0" />}
              <span className="min-w-0">{text}</span>
            </span>
          ))
      ) : (
        // In the page alphabetically and placed with `order`: moving a node restarts its animations,
        // so a reshuffle in the ranking would make the words blink out and pop in again.
        [...words]
          .sort((x, y) => (x.text < y.text ? -1 : 1))
          .map(({ text, count }) => {
            const ratio = Math.sqrt(count / max)
            const seed = hash(text)
            return (
              <span
                key={text}
                title={count === 1 ? "1 persona" : `${count} persone`}
                className="animate-word-float relative max-w-full"
                style={{
                  order: places.get(text),
                  animationDuration: `${4 + (seed % 30) / 10}s`,
                  animationDelay: `-${seed % 4000}ms`,
                }}
              >
                <span
                  // A new count remounts the word, so it pops in again.
                  key={count}
                  style={{
                    fontSize: `${(big ? 14 : 12) + (big ? 30 : 20) * ratio}px`,
                    color: style.inks[seed % style.inks.length],
                    // A highlighter stroke under this person's own words.
                    background: mine.has(text)
                      ? `linear-gradient(transparent 58%, ${style.highlight} 58%)`
                      : undefined,
                  }}
                  className={cx(
                    "animate-word-in inline-block font-display leading-none tracking-tight break-words",
                    ratio > 0.7 ? "font-semibold" : "font-medium",
                    ratio < 0.45 && !mine.has(text) && "opacity-75",
                    mine.has(text) && "px-0.5",
                  )}
                >
                  {text}
                </span>
              </span>
            )
          })
      )}
    </section>
  )
}

/** The words just sent, floating up out of the button as bubbles before they join the cloud. */
function RisingBubbles({ batch }: { batch: { id: number; words: string[] } | null }) {
  const look = useLook()
  if (!batch) return null
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-0">
      {batch.words.map((word, index) => (
        <span
          key={`${batch.id}:${word}`}
          className="animate-bubble-rise absolute bottom-2 flex items-center gap-1 rounded-full border-[1.5px] border-white px-3 py-1 font-display text-sm font-medium whitespace-nowrap shadow-[0_10px_24px_-12px_rgb(15_23_42/0.6)]"
          style={
            {
              left: `${12 + ((index * 67) % 70)}%`,
              animationDelay: `${index * 120}ms`,
              "--sway": `${index % 2 ? 14 : -14}px`,
              background: `radial-gradient(circle at 30% 25%, white, ${mix(look.colors.light, "white", 40)})`,
              color: look.colors.ink,
            } as CSSProperties
          }
        >
          <Motif look={look} className="size-3 shrink-0" stroke={look.colors.accentDeep} />
          {word}
        </span>
      ))}
    </div>
  )
}

function Audience({
  config,
  response,
  open,
  submit,
  live,
}: {
  config: WordCloudConfig
  response: WordCloudResponse | null
  open: boolean
  submit: (response: WordCloudResponse) => Promise<void>
  live: LiveCloudResults | null
}) {
  const [text, setText] = useState(response?.words.join("\n") ?? "")
  const [saving, setSaving] = useState(false)
  const [sent, setSent] = useState<{ id: number; words: string[] } | null>(null)
  const pills = useLook().words.kind === "pills"
  useEffect(() => setText(response?.words.join("\n") ?? ""), [response])
  // The bubbles pop after a while: drop them, so a later send rises afresh.
  useEffect(() => {
    if (!sent) return
    const timer = setTimeout(() => setSent(null), 1800 + sent.words.length * 120)
    return () => clearTimeout(timer)
  }, [sent])
  const entries = text.split(/\r?\n/u).filter((line) => line.trim())
  const parsed = wordCloud.responseSchema(config).safeParse({ words: entries })
  const dirty =
    JSON.stringify(parsed.success ? parsed.data.words : entries.map(normalizeWord)) !==
    JSON.stringify(response?.words ?? [])
  const mine = new Set((response?.words ?? []).map(normalizeWord))

  const send = async () => {
    if (!open || saving || !parsed.success) return
    setSaving(true)
    try {
      await submit(parsed.data)
      setSent({ id: Date.now(), words: parsed.data.words })
    } catch {
      // The audience page displays the error; keep the draft so it can be retried.
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-3 tall:space-y-4">
      <Question>{config.prompt}</Question>
      {live && <LiveCloud words={withOwn(live.words, mine, open)} mine={mine} big={!open} />}
      {open && (
        <label className="block space-y-2.5">
          <Hint>
            Fino a {config.maxWords} parole o frasi brevi, una per riga (al massimo 60 caratteri ciascuna).
          </Hint>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={saving}
            rows={Math.min(config.maxWords + 1, live ? 3 : 6)}
            maxLength={2010}
            className={audienceField}
          />
        </label>
      )}
      {open && (
        <div className="relative">
          <RisingBubbles batch={sent} />
          <SubmitButton disabled={!parsed.success || !dirty || saving} onClick={() => void send()}>
            {saving ? "Invio in corso…" : response ? "Aggiorna la risposta" : "Invia"}
          </SubmitButton>
        </div>
      )}
      {open && entries.length > 0 && !parsed.success && (
        <p className="text-sm text-amber-700">
          Usa al massimo {config.maxWords} righe, di non più di 60 caratteri ciascuna.
        </p>
      )}
      {!open ? (
        response ? (
          <Verdict tone="info" icon="cloud" title="Le tue parole sono nella nuvola">
            {!live
              ? "Riesci a trovarle sullo schermo?"
              : pills
                ? "Sono quelle col simbolo davanti."
                : "Sono quelle evidenziate."}
          </Verdict>
        ) : (
          <Verdict tone="info" icon="lock" title="Risposte chiuse">
            Stavolta niente parole da parte tua.
          </Verdict>
        )
      ) : response && !dirty ? (
        <Saved id={response}>Risposta salvata. Puoi cambiarla finché le risposte sono aperte.</Saved>
      ) : (
        <Hint className="text-center">Più persone ripetono una parola, più diventa grande.</Hint>
      )}
    </div>
  )
}

function Results({ results }: { config: WordCloudConfig; results: WordCloudResults }) {
  const t = useT()
  const people = (count: number) =>
    t(plural(count, { it: "persona", en: "respondent" }, { it: "persone", en: "respondents" }))
  const max = results.words.reduce((value, word) => Math.max(value, word.count), 1)
  return (
    <div className="space-y-4">
      <section
        className="flex min-h-32 flex-wrap items-center justify-center gap-x-3 gap-y-2"
        aria-label={t({ it: "Nuvola di parole", en: "Word cloud" })}
      >
        {results.words.length === 0 ? (
          <p className="text-sm text-slate-500">
            {t({ it: "In attesa di risposte…", en: "Waiting for answers…" })}
          </p>
        ) : (
          results.words.map(({ text, count }) => (
            <span
              key={text}
              title={people(count)}
              className={cx(
                "max-w-full font-display font-medium tracking-tight break-words transition-all",
                count / max > 0.66 ? "text-pn" : count / max > 0.33 ? "text-sky-700" : "text-blue-400",
              )}
              style={{ fontSize: `${14 + 34 * (count / max)}px`, lineHeight: 1.2 }}
            >
              {text}
              <span className="sr-only">: {people(count)}</span>
            </span>
          ))
        )}
      </section>
      <p className="text-xs text-slate-500">{people(results.totalRespondents)}</p>
    </div>
  )
}

export const wordCloudUI = defineActivityUI({ definition: wordCloud, Editor, Audience, Results })
