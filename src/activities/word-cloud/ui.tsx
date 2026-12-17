import { type CSSProperties, useEffect, useState } from "react"
import { useLook } from "../../client/audience/look.ts"
import { audienceField, Hint, Question, Saved, SubmitButton, Verdict } from "../../client/audience-ui.tsx"
import { plural, useT } from "../../client/i18n.tsx"
import { cx, Field, Input, Textarea } from "../../client/ui.tsx"
import { Snowfall } from "../secret-santa/decorations.tsx"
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

/**
 * Everyone's words, as on the big screen: each new word bubbles in, and bubbles again whenever
 * someone else writes it too. This person's own words are filled in blue.
 */
function LiveCloud({ words, mine, big }: { words: CloudWord[]; mine: Set<string>; big: boolean }) {
  const max = words.reduce((value, word) => Math.max(value, word.count), 1)
  const look = useLook()
  const christmas = look.style === "christmas"
  return (
    <section
      aria-label="Le parole di tutti"
      className={cx(
        "relative flex flex-wrap content-center items-center justify-center overflow-hidden p-3",
        // At Christmas the words hang like baubles, with room for their caps, under falling snow.
        christmas
          ? "gap-x-1.5 gap-y-2.5 rounded-[24px] border-[1.5px] border-white bg-white/85"
          : "glass gap-1.5",
        big ? "min-h-40 tall:min-h-52" : "h-28 tall:h-36",
      )}
    >
      {christmas && <Snowfall fixed={false} fullPage={false} />}
      {words.length === 0 ? (
        <p className="relative text-sm text-slate-500">
          {christmas
            ? "Le parole compariranno qui, come palline sull'albero."
            : "Le parole compariranno qui, una bolla alla volta."}
        </p>
      ) : (
        words.map(({ text, count }, index) => (
          <span
            // A new count remounts the bubble, so it pops again.
            key={`${text}:${count}`}
            title={count === 1 ? "1 persona" : `${count} persone`}
            style={{
              fontSize: `${(big ? 13 : 11) + (big ? 17 : 11) * (count / max)}px`,
              animationDelay: `${Math.min(index, 12) * 35}ms`,
            }}
            className={cx(
              "animate-bubble-in relative max-w-full rounded-full px-2.5 py-0.5 font-display leading-tight font-medium break-words",
              mine.has(text) ? look.words.mine : count / max > 0.5 ? look.words.strong : look.words.weak,
            )}
          >
            {text}
          </span>
        ))
      )}
    </section>
  )
}

/** The words just sent, floating up out of the button as bubbles before they join the cloud. */
function RisingBubbles({ batch }: { batch: { id: number; words: string[] } | null }) {
  const { style } = useLook()
  if (!batch) return null
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-0">
      {batch.words.map((word, index) => (
        <span
          key={`${batch.id}:${word}`}
          className={cx(
            "animate-bubble-rise absolute bottom-2 rounded-full px-3 py-1 font-display text-sm font-medium whitespace-nowrap",
            style === "christmas"
              ? index % 2
                ? "xmas-word-green"
                : "xmas-word-red"
              : "border-[1.5px] border-white bg-sky-100/90 text-pn shadow-[0_10px_24px_-12px_rgb(17_86_174/0.8)]",
          )}
          style={
            {
              left: `${12 + ((index * 67) % 70)}%`,
              animationDelay: `${index * 120}ms`,
              "--sway": `${index % 2 ? 14 : -14}px`,
            } as CSSProperties
          }
        >
          {style === "christmas" && "✦ "}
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
  const shownWords = new Set(live?.words.map((word) => word.text))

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
      {live && <LiveCloud words={live.words} mine={mine} big={!open} />}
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
            {!live ? (
              "Riesci a trovarle sullo schermo?"
            ) : response.words.every((word) => shownWords.has(normalizeWord(word))) ? (
              "Sono quelle in blu."
            ) : (
              // The phone shows only the most repeated words: theirs may not be among them.
              <>
                Le tue: <b>{response.words.join(", ")}</b>. Cercale sullo schermo grande!
              </>
            )}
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
