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
import { cx, Field, Textarea } from "../../client/ui.tsx"
import type { Reveal } from "../reveal.ts"
import { defineActivityUI } from "../ui-types.ts"
import {
  type NumberLotteryConfig,
  type NumberLotteryDraw,
  type NumberLotteryResponse,
  type NumberLotteryResults,
  numberLottery,
} from "./definition.ts"

function Editor({
  config,
  onChange,
}: {
  config: NumberLotteryConfig
  onChange: (config: NumberLotteryConfig) => void
}) {
  const t = useT()
  return (
    <div className="space-y-6">
      <Field
        label={t({ it: "Domanda", en: "Question" })}
        hint={t({ it: "Ognuno sceglie un numero da 0 a 100.", en: "Everyone picks a number from 0 to 100." })}
      >
        <Textarea
          value={config.prompt}
          placeholder={t({
            it: "Scegli un numero: vince chi si avvicina di più a quello estratto!",
            en: "Pick a number: whoever gets closest to the one drawn wins!",
          })}
          onChange={(event) => onChange({ ...config, prompt: event.target.value })}
        />
      </Field>
      <p className="text-sm text-slate-500">
        {t({
          it: 'Il numero si estrae a sorte con "Estrai il numero", accanto ai risultati, e vince chi ci è andato più vicino. Se più persone sono alla stessa distanza, il vincitore si estrae tra loro.',
          en: 'The number is drawn at random with "Draw the number", next to the results, and the closest guess wins. If several people are equally close, one winner is drawn among them.',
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
  config: NumberLotteryConfig
  me: { name: string }
  outcome: { draw: NumberLotteryDraw; youWon: boolean; points: number | null } | null
  response: NumberLotteryResponse | null
  open: boolean
  submit: (response: NumberLotteryResponse) => Promise<void>
}) {
  const sawUndecided = useSawUndecided(outcome !== null)
  usePreloadReveals(config.reveal)
  const [number, setNumber] = useState(response ? String(response.number) : "")
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    setNumber(response ? String(response.number) : "")
  }, [response])
  const parsed = numberLottery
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
        <span className="block text-sm text-slate-500">Il tuo numero, da 0 a 100</span>
        <input
          type="number"
          min={0}
          max={100}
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
          {saving ? "Invio in corso…" : response ? "Cambia il numero" : "Invia il numero"}
        </SubmitButton>
      )}
      {open && (
        <Hint>
          Vince chi si avvicina di più. Se più persone sono alla stessa distanza, il vincitore si estrae a
          sorte tra loro.
        </Hint>
      )}
      {outcome ? (
        <LotteryReveal
          {...outcome}
          mine={response?.number}
          reveal={config.reveal}
          sawUndecided={sawUndecided}
        />
      ) : !open ? (
        response ? (
          <Verdict tone="info" icon="hourglass" title="Numeri bloccati">
            Il tuo numero è <b>{response.number}</b>. Rullo di tamburi per l'estrazione…
          </Verdict>
        ) : (
          <Verdict tone="info" icon="lock" title="Giocate chiuse">
            Stavolta non hai scelto un numero.
          </Verdict>
        )
      ) : response && !dirty ? (
        <Saved id={response}>Numero salvato. Puoi cambiarlo fino all'estrazione.</Saved>
      ) : (
        <Hint className="text-center">Un numero a persona.</Hint>
      )}
    </div>
  )
}

/** The drum roll first, if the draw just happened; then the verdict. */
function LotteryReveal({
  reveal,
  sawUndecided,
  ...props
}: Parameters<typeof LotteryVerdict>[0] & { reveal?: Reveal; sawUndecided: boolean }) {
  const revealing = useRevealing(props.draw.drawnAt, MAGIC_MS, sawUndecided)
  return revealing ? (
    <MagicReveal
      key={props.draw.drawnAt}
      reveal={reveal}
      drawnAt={props.draw.drawnAt}
      value={String(props.draw.number)}
    />
  ) : (
    <LotteryVerdict {...props} />
  )
}

function LotteryVerdict({
  draw,
  youWon,
  points,
  mine,
}: {
  draw: NumberLotteryDraw
  youWon: boolean
  points: number | null
  mine: number | undefined
}) {
  const cheer = useOneOf(["Hai vinto!", "Vittoria!", "Jackpot!"])
  const winner = draw.winners[0]
  if (youWon) {
    return (
      <Verdict solution points={points} tone="win" icon="trophy" title={cheer}>
        Il numero era <b>{draw.number}</b>
        {draw.distance === 0 ? ": l'hai preso in pieno!" : `, e il tuo ${mine} era il più vicino.`}
      </Verdict>
    )
  }
  if (mine === undefined) {
    return (
      <Verdict solution points={points} tone="info" icon="target" title={`Il numero era ${draw.number}`}>
        Vince {winner?.name} con {winner?.number}. La prossima volta gioca anche tu!
      </Verdict>
    )
  }
  const distance = Math.abs(mine - draw.number)
  if (distance === draw.distance) {
    return (
      <Verdict solution points={points} tone="lose" icon="shuffle" title="Per un pelo!">
        Eri tra i più vicini, ma il sorteggio ha scelto {winner?.name}.
      </Verdict>
    )
  }
  return (
    <Verdict
      solution
      tone="lose"
      icon={distance <= 5 ? "target" : "circle-x"}
      title={distance <= 5 ? "Argh, quasi!" : "Non stavolta"}
    >
      Il numero era <b>{draw.number}</b> e tu eri a {distance} di distanza. Ha vinto {winner?.name} con{" "}
      {winner?.number}.
    </Verdict>
  )
}

function Results({ results }: { config: NumberLotteryConfig; results: NumberLotteryResults }) {
  const t = useT()
  const winner = results.draw?.winners[0]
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
        <div className="space-y-3">
          <p className="font-display text-5xl font-medium tracking-tight text-pn tabular-nums">
            {results.draw.number}
          </p>
          {results.draw.closest.length > 1 && (
            <p>
              {t({
                it: `${results.draw.closest.length} numeri alla stessa distanza: vincitore estratto a sorte tra loro.`,
                en: `${results.draw.closest.length} equally close guesses: winner drawn at random among them.`,
              })}
            </p>
          )}
          <p className="font-medium">
            {t({
              it: `Vincitore: ${winner?.name} (${winner?.number}), distanza ${results.draw.distance}`,
              en: `Winner: ${winner?.name} (${winner?.number}), distance ${results.draw.distance}`,
            })}
          </p>
        </div>
      )}
      <ol className="max-h-80 list-decimal space-y-1.5 overflow-auto pl-6 marker:font-display marker:text-slate-400">
        {results.entries.map((entry, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: equal names are separate participants
          <li key={index} className="break-words">
            {entry.name}: {entry.number}
          </li>
        ))}
      </ol>
    </div>
  )
}

export const numberLotteryUI = defineActivityUI({ definition: numberLottery, Editor, Audience, Results })
