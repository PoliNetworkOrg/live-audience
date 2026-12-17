import { useState } from "react"
import { Hint, Question, Saved, ShownAs, SubmitButton, Verdict } from "../../client/audience-ui.tsx"
import { useT } from "../../client/i18n.tsx"
import { Field, Textarea } from "../../client/ui.tsx"
import { defineActivityUI } from "../ui-types.ts"
import { type WheelConfig, type WheelResponse, type WheelResults, wheel } from "./definition.ts"

function Editor({ config, onChange }: { config: WheelConfig; onChange: (config: WheelConfig) => void }) {
  const t = useT()
  return (
    <Field
      label={t({ it: "Testo per il pubblico", en: "Text for the audience" })}
      hint={t({
        it: "Cosa si vince o perché partecipare: si legge sul telefono, sopra il pulsante per entrare nella ruota.",
        en: "What's to win or why to join: shown on phones, above the button to join the wheel.",
      })}
    >
      <Textarea
        value={config.prompt}
        placeholder={t({
          it: "Gira la ruota e vinci una felpa PoliNetwork!",
          en: "Spin the wheel and win a PoliNetwork hoodie!",
        })}
        onChange={(event) => onChange({ prompt: event.target.value })}
      />
    </Field>
  )
}

function Audience({
  config,
  me,
  response,
  open,
  submit,
}: {
  config: WheelConfig
  me: { name: string }
  response: WheelResponse | null
  open: boolean
  submit: (response: WheelResponse) => Promise<void>
}) {
  const [saving, setSaving] = useState(false)
  const join = async () => {
    if (!open || saving || response) return
    setSaving(true)
    try {
      await submit({})
    } catch {
      /* The audience page displays submission errors. */
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="space-y-3 tall:space-y-4">
      <Question>{config.prompt}</Question>
      <ShownAs name={me.name} />
      {open && !response && (
        <SubmitButton disabled={saving} onClick={() => void join()}>
          {saving ? "Un attimo…" : "Entra nella ruota"}
        </SubmitButton>
      )}
      {!open ? (
        response ? (
          <Verdict tone="info" icon="eye" title="Sei sulla ruota">
            Dita incrociate 🤞 Guarda lo schermo mentre gira.
          </Verdict>
        ) : (
          <Verdict tone="info" icon="hourglass" title="Troppo tardi!">
            Le iscrizioni sono chiuse: stavolta la ruota gira senza di te.
          </Verdict>
        )
      ) : response ? (
        <Saved id={response}>Ci sei. In bocca al lupo!</Saved>
      ) : (
        <Hint className="text-center">Una sola iscrizione a persona.</Hint>
      )}
    </div>
  )
}

function Results({ results }: { config: WheelConfig; results: WheelResults }) {
  const t = useT()
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        <b className="font-display text-lg font-medium text-pn">{results.totalParticipants}</b>{" "}
        {results.totalParticipants === 1
          ? t({ it: "partecipante", en: "participant" })
          : t({ it: "partecipanti", en: "participants" })}
      </p>
      <ol className="max-h-80 list-decimal space-y-1.5 overflow-auto pl-6 text-sm text-slate-700 marker:font-display marker:text-slate-400">
        {results.names.map((name, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: equal display names are separate participants
          <li key={index} className="break-words">
            {name}
          </li>
        ))}
      </ol>
    </div>
  )
}

export const wheelUI = defineActivityUI({ definition: wheel, Editor, Audience, Results })
