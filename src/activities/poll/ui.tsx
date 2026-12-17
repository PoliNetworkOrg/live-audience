import { useEffect, useState } from "react"
import {
  ChoiceButton,
  GrowingBar,
  Hint,
  Question,
  Saved,
  SubmitButton,
  useOneOf,
  Verdict,
} from "../../client/audience-ui.tsx"
import { plural, useT } from "../../client/i18n.tsx"
import { Icon } from "../../client/icons.tsx"
import { useSentEffect } from "../../client/sent.tsx"
import { Bar, Button, Field, Input, shortId, Textarea } from "../../client/ui.tsx"
import { defineActivityUI } from "../ui-types.ts"
import { type PollConfig, type PollResponse, type PollResults, poll } from "./definition.ts"

function Editor({ config, onChange }: { config: PollConfig; onChange: (config: PollConfig) => void }) {
  const t = useT()
  const setOption = (index: number, label: string) =>
    onChange({ ...config, options: config.options.map((o, i) => (i === index ? { ...o, label } : o)) })
  const move = (index: number, delta: number) => {
    const options = [...config.options]
    const [moved] = options.splice(index, 1)
    if (moved) options.splice(index + delta, 0, moved)
    onChange({ ...config, options })
  }
  const remove = (index: number) => {
    const options = config.options.filter((_, i) => i !== index)
    onChange({ ...config, options, maxChoices: Math.min(config.maxChoices, Math.max(1, options.length)) })
  }

  return (
    <div className="space-y-6">
      <Field
        label={t({ it: "Domanda", en: "Question" })}
        hint={t({
          it: "Quella che il pubblico legge sul telefono.",
          en: "What the audience reads on their phones.",
        })}
      >
        <Textarea
          value={config.question}
          onChange={(e) => onChange({ ...config, question: e.target.value })}
          placeholder={t({ it: "Cosa ordiniamo per cena?", en: "What should we order for dinner?" })}
        />
      </Field>
      <div className="space-y-3">
        <span className="label-caps block">{t({ it: "Risposte tra cui scegliere", en: "Options" })}</span>
        {config.options.map((option, index) => (
          <div key={option.id} className="flex items-center gap-1 sm:gap-2">
            <span className="w-6 shrink-0 text-right font-display text-sm text-slate-400 tabular-nums">
              {index + 1}
            </span>
            <Input
              value={option.label}
              onChange={(e) => setOption(index, e.target.value)}
              placeholder={t({ it: `Risposta ${index + 1}`, en: `Option ${index + 1}` })}
              aria-label={t({ it: `Risposta ${index + 1}`, en: `Option ${index + 1}` })}
            />
            <Button
              variant="ghost"
              icon
              disabled={index === 0}
              onClick={() => move(index, -1)}
              title={t({ it: "Sposta su", en: "Move up" })}
            >
              <Icon name="arrow-up" />
            </Button>
            <Button
              variant="ghost"
              icon
              disabled={index === config.options.length - 1}
              onClick={() => move(index, 1)}
              title={t({ it: "Sposta giù", en: "Move down" })}
            >
              <Icon name="arrow-down" />
            </Button>
            <Button
              variant="ghost"
              icon
              disabled={config.options.length <= 2}
              onClick={() => remove(index)}
              title={t({ it: "Togli", en: "Remove" })}
            >
              <Icon name="x" />
            </Button>
          </div>
        ))}
        <Button
          disabled={config.options.length >= 12}
          onClick={() => onChange({ ...config, options: [...config.options, { id: shortId(), label: "" }] })}
        >
          <Icon name="plus" /> {t({ it: "Aggiungi risposta", en: "Add option" })}
        </Button>
      </div>
      <Field
        label={t({ it: "Risposte per persona", en: "Choices per person" })}
        hint={t({
          it: "1 per un sondaggio classico, di più per lasciar scegliere più risposte.",
          en: "1 for a classic poll, more to let people pick several options.",
        })}
      >
        <Input
          type="number"
          min={1}
          max={config.options.length}
          value={config.maxChoices}
          onChange={(e) => onChange({ ...config, maxChoices: Number(e.target.value) || 1 })}
          className="w-24"
        />
      </Field>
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
  config: PollConfig
  response: PollResponse | null
  open: boolean
  submit: (response: PollResponse) => Promise<void>
  live: PollResults | null
}) {
  const single = config.maxChoices === 1
  const counted = useOneOf(["Voto registrato!", "Voto contato!", "La democrazia ti ringrazia!"])
  const [selected, setSelected] = useState<string[]>(response?.choices ?? [])
  const [saving, setSaving] = useState(false)
  const sent = useSentEffect()
  const saved = response?.choices ?? []
  const dirty = selected.length !== saved.length || selected.some((id) => !saved.includes(id))

  // A new saved answer (e.g. from another tab) wins over local edits.
  useEffect(() => setSelected(response?.choices ?? []), [response])

  const send = async (choices: string[]) => {
    setSaving(true)
    try {
      await submit({ choices })
      sent.play("ballot")
    } catch {
      setSelected(saved)
    } finally {
      setSaving(false)
    }
  }

  const toggle = (id: string) => {
    if (!open || saving) return
    if (single) {
      setSelected([id])
      void send([id])
      return
    }
    setSelected((current) =>
      current.includes(id)
        ? current.filter((c) => c !== id)
        : current.length < config.maxChoices
          ? [...current, id]
          : current,
    )
  }

  // Once voting closes, the votes grow on the phone too.
  if (!open && live) {
    return (
      <div className="space-y-3 tall:space-y-4">
        <Question>{config.question}</Question>
        <PollBars results={live} mine={saved} />
        {!saved.length && (
          <Hint className="text-center">Le votazioni sono chiuse: questa te la sei persa.</Hint>
        )}
      </div>
    )
  }

  return (
    <div className="relative space-y-3 tall:space-y-4">
      {sent.effect}
      <Question>{config.question}</Question>
      {!single && open && (
        <Hint>
          Scegline fino a {config.maxChoices}{" "}
          <span className="font-display font-medium text-sky-700 tabular-nums">
            ({selected.length}/{config.maxChoices})
          </span>
        </Hint>
      )}
      <div className="space-y-3.5">
        {config.options.map((option, index) => (
          <ChoiceButton
            key={option.id}
            selected={selected.includes(option.id)}
            shape={single ? "circle" : "square"}
            onClick={() => toggle(option.id)}
            disabled={!open}
            style={{ animationDelay: `${index * 40}ms` }}
            className="animate-pop-in"
          >
            {option.label}
          </ChoiceButton>
        ))}
      </div>
      {open && !single && (
        <SubmitButton
          disabled={!dirty || selected.length === 0 || saving}
          onClick={() => void send(selected)}
        >
          {saving ? "Invio in corso…" : saved.length ? "Aggiorna il voto" : "Vota"}
        </SubmitButton>
      )}
      {!open ? (
        saved.length ? (
          <Verdict tone="info" icon="eye" title={counted}>
            Guarda lo schermo per i risultati.
          </Verdict>
        ) : (
          <Verdict tone="info" icon="hourglass" title="Questa te la sei persa">
            Le votazioni sono chiuse. La prossima volta sii più veloce!
          </Verdict>
        )
      ) : saved.length && !dirty ? (
        <Saved id={saved}>Voto salvato. Puoi cambiarlo finché il sondaggio è aperto.</Saved>
      ) : (
        single && <Hint className="text-center">Tocca un'opzione per votare.</Hint>
      )}
    </div>
  )
}

/** The final votes, bars growing from nothing; this person's choices are the blue ones. */
function PollBars({ results, mine }: { results: PollResults; mine: string[] }) {
  return (
    <div className="glass space-y-3.5 px-5 py-4">
      {results.options.map((option, index) => (
        <div
          key={option.id}
          className="animate-pop-in space-y-1.5"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 font-headline break-words text-slate-800">
              {option.label}
              {mine.includes(option.id) && <span className="ml-1.5 text-xs text-pn">· il tuo voto</span>}
            </span>
            <b className="font-display font-medium text-pn tabular-nums">
              {option.percent.toLocaleString("it")}%
            </b>
          </div>
          <GrowingBar percent={option.percent} highlight={mine.includes(option.id)} />
        </div>
      ))}
      <p className="text-center text-xs text-slate-500">
        {results.totalVoters === 1 ? "Ha votato 1 persona" : `Hanno votato ${results.totalVoters} persone`}
      </p>
    </div>
  )
}

function Results({ results }: { config: PollConfig; results: PollResults }) {
  const t = useT()
  const max = Math.max(1, ...results.options.map((o) => o.votes))
  return (
    <div className="space-y-4">
      {results.options.map((o) => (
        <div key={o.id} className="space-y-2">
          <div className="flex justify-between gap-3 text-sm">
            <span className="font-headline text-slate-800">{o.label}</span>
            <span className="text-slate-500 tabular-nums">
              {o.votes} · <b className="font-display font-medium text-pn">{o.percent}%</b>
            </span>
          </div>
          <Bar value={o.votes} max={max} />
        </div>
      ))}
      <p className="text-xs text-slate-500">
        {t(plural(results.totalVoters, { it: "votante", en: "voter" }, { it: "votanti", en: "voters" }))}
      </p>
    </div>
  )
}

export const pollUI = defineActivityUI({ definition: poll, Editor, Audience, Results })
