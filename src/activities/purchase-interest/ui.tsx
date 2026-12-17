import { useEffect, useState } from "react"
import {
  audienceField,
  ChoiceButton,
  GrowingBar,
  Hint,
  Question,
  Saved,
  SubmitButton,
  Verdict,
} from "../../client/audience-ui.tsx"
import { useT } from "../../client/i18n.tsx"
import { useSentEffect } from "../../client/sent.tsx"
import { Field, Textarea } from "../../client/ui.tsx"
import { defineActivityUI } from "../ui-types.ts"
import {
  type PurchaseConfig,
  type PurchaseResponse,
  type PurchaseResults,
  purchaseInterest,
} from "./definition.ts"

function Editor({
  config,
  onChange,
}: {
  config: PurchaseConfig
  onChange: (config: PurchaseConfig) => void
}) {
  const t = useT()
  return (
    <div className="space-y-6">
      <Field label={t({ it: "Domanda", en: "Question" })}>
        <Textarea
          value={config.question}
          placeholder={t({
            it: "Compreresti una felpa PoliNetwork?",
            en: "Would you buy a PoliNetwork hoodie?",
          })}
          onChange={(event) => onChange({ question: event.target.value })}
        />
      </Field>
      <p className="text-sm text-slate-500">
        {t({
          it: "Chi risponde sì indica il prezzo massimo, in euro interi. I risultati sono a fasce di 10 €: 0–10, 11–20, 21–30… I no formano una barra a parte.",
          en: "Yes requires a price in whole euros. Results use €10 bands: 0–10, 11–20, 21–30… No responses form one separate bar.",
        })}
      </p>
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
  config: PurchaseConfig
  response: PurchaseResponse | null
  open: boolean
  submit: (response: PurchaseResponse) => Promise<void>
  live: PurchaseResults | null
}) {
  const [buy, setBuy] = useState<boolean | null>(response?.buy ?? null)
  const [price, setPrice] = useState(response?.buy ? String(response.price) : "")
  const [saving, setSaving] = useState(false)
  const sent = useSentEffect()
  useEffect(() => {
    setBuy(response?.buy ?? null)
    setPrice(response?.buy ? String(response.price) : "")
  }, [response])
  const parsed = purchaseInterest
    .responseSchema(config)
    .safeParse(buy === true ? { buy, price: price.trim() ? Number(price) : NaN } : { buy })
  const dirty = parsed.success && JSON.stringify(parsed.data) !== JSON.stringify(response)
  const send = async () => {
    if (!open || saving || !parsed.success) return
    setSaving(true)
    try {
      await submit(parsed.data)
      if (parsed.data.buy) sent.play("coin", `${parsed.data.price.toLocaleString("it")} €`)
      else sent.play("ballot")
    } catch {
      /* The audience page displays errors; preserve the draft. */
    } finally {
      setSaving(false)
    }
  }
  // Once answers close, everyone's answers grow on the phone too.
  if (!open && live) {
    return (
      <div className="space-y-3 tall:space-y-4">
        <Question>{config.question}</Question>
        <PurchaseBars results={live} mine={response} />
      </div>
    )
  }
  return (
    <div className="relative space-y-3 tall:space-y-4">
      {sent.effect}
      <Question>{config.question}</Question>
      <div className="grid grid-cols-2 gap-3.5">
        {[true, false].map((value) => (
          <ChoiceButton
            key={String(value)}
            selected={buy === value}
            disabled={!open || saving}
            onClick={() => {
              setBuy(value)
              if (!value) setPrice("")
            }}
            className="justify-center text-xl"
          >
            {value ? "Sì" : "No"}
          </ChoiceButton>
        ))}
      </div>
      {buy && (
        <label className="block space-y-2.5">
          <Hint>Il prezzo massimo che pagheresti, in euro interi</Hint>
          <input
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            disabled={!open || saving}
            className={audienceField}
          />
        </label>
      )}
      {open && (
        <SubmitButton disabled={!dirty || saving} onClick={() => void send()}>
          {saving ? "Invio in corso…" : response ? "Aggiorna la risposta" : "Invia la risposta"}
        </SubmitButton>
      )}
      {!open ? (
        response?.buy ? (
          <Verdict tone="info" icon="cart" title="Segnato!">
            Pagheresti fino a {response.price} €. Vediamo cosa hanno risposto gli altri.
          </Verdict>
        ) : response ? (
          <Verdict tone="info" icon="circle-check" title="Segnato!">
            Non fa per te: anche questa è un'informazione utile.
          </Verdict>
        ) : (
          <Verdict tone="info" icon="lock" title="Risposte chiuse">
            Stavolta nessuna risposta da parte tua.
          </Verdict>
        )
      ) : response && !dirty ? (
        <Saved id={response}>Risposta salvata. Puoi cambiarla finché le risposte sono aperte.</Saved>
      ) : (
        <Hint className="text-center">{buy ? "Scrivi il prezzo prima di inviare." : "Scegli sì o no."}</Hint>
      )}
    </div>
  )
}

/** Yes and no, then how much the yeses would pay; this person's answers are highlighted. */
function PurchaseBars({ results, mine }: { results: PurchaseResults; mine: PurchaseResponse | null }) {
  const total = results.totalRespondents
  const yesPercent = total ? Math.round((results.yes / total) * 1000) / 10 : 0
  const rows = [
    { key: "yes", label: "Sì", percent: yesPercent, mine: mine?.buy === true },
    { key: "no", label: "No", percent: results.noPercent, mine: mine?.buy === false },
    ...results.bands.map((band) => ({
      key: band.label,
      label: `Sì, ${band.label}`,
      percent: band.percent,
      mine: mine?.buy === true && mine.price >= band.min && mine.price <= band.max,
    })),
  ]
  return (
    <div className="glass space-y-3 px-5 py-4">
      {rows.map((row, index) => (
        <div
          key={row.key}
          className="animate-pop-in space-y-1.5"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          {index === 2 && <p className="kicker pt-1">Quanto pagherebbero</p>}
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-headline text-slate-800">
              {row.label}
              {row.mine && <span className="ml-1.5 text-xs text-pn">· tu</span>}
            </span>
            <b className="font-display font-medium text-pn tabular-nums">
              {row.percent.toLocaleString("it")}%
            </b>
          </div>
          <GrowingBar percent={row.percent} highlight={row.mine} />
        </div>
      ))}
      <p className="text-center text-xs text-slate-500">
        {total === 1 ? "Ha risposto 1 persona" : `Hanno risposto ${total} persone`}
      </p>
    </div>
  )
}

function Results({ results }: { config: PurchaseConfig; results: PurchaseResults }) {
  const t = useT()
  const bars = [
    { label: "No", count: results.no, percent: results.noPercent },
    ...results.bands.map((band) => ({
      label: `${t({ it: "Sì", en: "Yes" })}, ${band.label}`,
      count: band.count,
      percent: band.percent,
    })),
  ]
  const max = bars.reduce((best, bar) => Math.max(best, bar.count), 1)
  return (
    <div className="space-y-4">
      <div className="max-h-96 space-y-4 overflow-auto">
        {bars.map((bar, index) => (
          <div key={bar.label} className="space-y-2">
            <div className="flex justify-between gap-2 text-sm">
              <span className="font-headline text-slate-800">{bar.label}</span>
              <span className="text-slate-500 tabular-nums">
                {bar.count} · <b className="font-display font-medium text-pn">{bar.percent}%</b>
              </span>
            </div>
            <div className="bar-track h-2.5">
              <div
                className="bar-fill"
                style={{
                  width: `${(bar.count / max) * 100}%`,
                  // "No" stands apart from the price bands.
                  background: index === 0 ? "var(--color-rose-400)" : undefined,
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        {t({
          it: `${results.totalRespondents} ${results.totalRespondents === 1 ? "risposta" : "risposte"}: ${results.yes} sì, ${results.no} no`,
          en: `${results.totalRespondents} ${results.totalRespondents === 1 ? "respondent" : "respondents"}: ${results.yes} yes, ${results.no} no`,
        })}
      </p>
    </div>
  )
}

export const purchaseInterestUI = defineActivityUI({
  definition: purchaseInterest,
  Editor,
  Audience,
  Results,
})
