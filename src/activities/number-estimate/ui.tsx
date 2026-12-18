import { useEffect, useState } from "react"
import {
  audienceField,
  Hint,
  Question,
  Saved,
  ShownAs,
  SubmitButton,
  useOneOf,
  useRevealing,
  useSawUndecided,
  Verdict,
} from "../../client/audience-ui.tsx"
import { plural, useT } from "../../client/i18n.tsx"
import { MAGIC_MS, MagicReveal, RevealField, usePreloadReveals } from "../../client/reveals/index.tsx"
import { cx, Field, Input, Textarea } from "../../client/ui.tsx"
import type { Reveal } from "../reveal.ts"
import { defineActivityUI } from "../ui-types.ts"
import {
  type NumberEstimateConfig,
  type NumberEstimateDraw,
  type NumberEstimateResponse,
  type NumberEstimateResults,
  numberEstimate,
} from "./definition.ts"

function Editor({
  config,
  onChange,
}: {
  config: NumberEstimateConfig
  onChange: (config: NumberEstimateConfig) => void
}) {
  const t = useT()
  return (
    <div className="space-y-6">
      <Field
        label={t({ it: "Domanda", en: "Question" })}
        hint={t({
          it: "Si risponde con un numero da 0 a 1.000.000.",
          en: "Answered with a number from 0 to 1,000,000.",
        })}
      >
        <Textarea
          value={config.prompt}
          placeholder={t({
            it: "Quante caramelle ci sono nel barattolo?",
            en: "How many sweets are in the jar?",
          })}
          onChange={(event) => onChange({ ...config, prompt: event.target.value })}
        />
      </Field>
      <Field
        label={t({
          it: "Risposta giusta (il pubblico non la vede)",
          en: "Correct number (hidden from participants)",
        })}
      >
        <Input
          type="number"
          min={0}
          max={1_000_000}
          step={1}
          value={config.target}
          onChange={(event) => onChange({ ...config, target: Number(event.target.value) })}
          className="w-40"
        />
      </Field>
      <p className="text-sm text-slate-500">
        {t({
          it: "Vince chi si avvicina di più alla risposta giusta. Se più persone sono alla stessa distanza, il vincitore si estrae a sorte tra loro.",
          en: "Closest guess wins. If several people are equally close, one winner is drawn at random among them.",
        })}
      </p>
      <RevealField value={config.reveal} onChange={(reveal) => onChange({ ...config, reveal })} />
    </div>
  )
}

function Audience({
  config,
  me,
  outcome,
  response,
  open,
  submit,
}: {
  config: NumberEstimateConfig
  me: { name: string }
  outcome: { draw: NumberEstimateDraw; youWon: boolean; points: number | null } | null
  response: NumberEstimateResponse | null
  open: boolean
  submit: (response: NumberEstimateResponse) => Promise<void>
}) {
  const sawUndecided = useSawUndecided(outcome !== null)
  usePreloadReveals(config.reveal)
  const [number, setNumber] = useState(response ? String(response.number) : "")
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    setNumber(response ? String(response.number) : "")
  }, [response])
  const parsed = numberEstimate
    .responseSchema(config)
    .safeParse({ number: number.trim() ? Number(number) : NaN })
  const dirty = parsed.success && parsed.data.number !== response?.number
  const send = async () => {
    if (!open || saving || !parsed.success) return
    setSaving(true)
    try {
      await submit(parsed.data)
    } catch {
      /* Submission errors are shown by the audience page. Keep the draft. */
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="space-y-3 tall:space-y-4">
      <Question>{config.prompt}</Question>
      {open && <ShownAs name={me.name} />}
      <label className={cx("block space-y-2.5", !open && "hidden")}>
        <span className="block text-sm text-slate-500">La tua stima, da 0 a 1.000.000</span>
        <input
          type="number"
          min={0}
          max={1_000_000}
          step={1}
          inputMode="numeric"
          value={number}
          onChange={(event) => setNumber(event.target.value)}
          disabled={!open || saving}
          className={audienceField}
        />
      </label>
      {open && (
        <SubmitButton disabled={!dirty || saving} onClick={() => void send()}>
          {saving ? "Invio in corso…" : response ? "Cambia la stima" : "Invia la stima"}
        </SubmitButton>
      )}
      {open && (
        <Hint>
          Vince chi si avvicina di più. Se più persone sono alla stessa distanza, il vincitore si estrae a
          sorte tra loro.
        </Hint>
      )}
      {outcome ? (
        <EstimateReveal
          {...outcome}
          mine={response?.number}
          reveal={config.reveal}
          sawUndecided={sawUndecided}
        />
      ) : !open ? (
        response ? (
          <Verdict tone="info" icon="hourglass" title="Stime bloccate">
            La tua stima: <b>{format(response.number)}</b>. Tra poco si scopre il numero…
          </Verdict>
        ) : (
          <Verdict tone="info" icon="lock" title="Stime chiuse">
            Stavolta nessuna stima da parte tua.
          </Verdict>
        )
      ) : response && !dirty ? (
        <Saved id={response}>Stima salvata. Puoi cambiarla finché non si scopre il numero.</Saved>
      ) : (
        <Hint className="text-center">Una stima a persona.</Hint>
      )}
    </div>
  )
}

const format = (number: number) => number.toLocaleString("it")

/** The drum roll first, if the reveal just happened; then the verdict. */
function EstimateReveal({
  reveal,
  sawUndecided,
  ...props
}: Parameters<typeof EstimateVerdict>[0] & { reveal?: Reveal; sawUndecided: boolean }) {
  const revealing = useRevealing(props.draw.drawnAt, MAGIC_MS, sawUndecided)
  return revealing ? (
    <MagicReveal
      key={props.draw.drawnAt}
      reveal={reveal}
      drawnAt={props.draw.drawnAt}
      value={format(props.draw.number)}
    />
  ) : (
    <EstimateVerdict {...props} />
  )
}

function EstimateVerdict({
  draw,
  youWon,
  points,
  mine,
}: {
  draw: NumberEstimateDraw
  youWon: boolean
  points: number | null
  mine: number | undefined
}) {
  const cheer = useOneOf(["Hai vinto!", "La stima migliore della sala!", "Calcolatrice umana!"])
  const real = <b>{format(draw.number)}</b>
  const winner = draw.winner
  if (youWon) {
    return draw.distance === 0 ? (
      <Verdict solution points={points} tone="win" icon="target" title="Centro pieno!">
        Il numero vero era esattamente {real}. Hai vinto!
      </Verdict>
    ) : (
      <Verdict solution points={points} tone="win" icon="trophy" title={cheer}>
        Il numero vero era {real}: la tua stima di {format(mine ?? 0)} era la più vicina.
      </Verdict>
    )
  }
  const winnerLine = winner
    ? `Vince ${winner.name} con ${format(winner.number)}.`
    : "Stavolta nessuno ha giocato."
  if (mine === undefined) {
    return (
      <Verdict
        solution
        points={points}
        tone="info"
        icon="target"
        title={`Il numero vero era ${format(draw.number)}`}
      >
        {winnerLine}
      </Verdict>
    )
  }
  const off = Math.abs(mine - draw.number)
  if (off === draw.distance) {
    return (
      <Verdict solution points={points} tone="lose" icon="shuffle" title="Per un pelo!">
        Eri tra i più vicini insieme a{" "}
        {draw.tied - 1 === 1 ? "un'altra persona" : `altre ${draw.tied - 1} persone`}, ma il sorteggio ha
        scelto {winner?.name}.
      </Verdict>
    )
  }
  const ratio = off / Math.max(draw.number, 1)
  const [icon, title] =
    ratio <= 0.1
      ? (["target", "Argh, quasi!"] as const)
      : ratio <= 0.5
        ? (["target", "Niente male!"] as const)
        : (["circle-x", "Fuori strada!"] as const)
  return (
    <Verdict solution points={points} tone="lose" icon={icon} title={title}>
      Il numero vero era {real}, la tua stima era {format(mine)}. {winnerLine}
    </Verdict>
  )
}

function Results({ results }: { config: NumberEstimateConfig; results: NumberEstimateResults }) {
  const t = useT()
  const winner = results.draw?.winner
  return (
    <div className="space-y-4 text-sm text-slate-700">
      <p className="text-slate-500">
        {t(
          plural(
            results.totalParticipants,
            { it: "partecipante", en: "participant" },
            { it: "partecipanti", en: "participants" },
          ),
        )}
      </p>
      {results.draw && (
        <>
          <p className="font-display text-5xl font-medium tracking-tight text-pn tabular-nums">
            {results.draw.number}
          </p>
          <p>
            {winner
              ? t({
                  it: `Vincitore: ${winner.name} (${winner.number}), distanza ${results.draw.distance}`,
                  en: `Winner: ${winner.name} (${winner.number}), distance ${results.draw.distance}`,
                })
              : t({ it: "Nessun partecipante: nessun vincitore.", en: "No participants: no winner." })}
          </p>
          {results.draw.tied > 1 && (
            <p>
              {t({
                it: `Vincitore estratto a sorte tra ${results.draw.tied} numeri alla stessa distanza.`,
                en: `Winner drawn randomly among ${results.draw.tied} equally close guesses.`,
              })}
            </p>
          )}
        </>
      )}
    </div>
  )
}

export const numberEstimateUI = defineActivityUI({ definition: numberEstimate, Editor, Audience, Results })
