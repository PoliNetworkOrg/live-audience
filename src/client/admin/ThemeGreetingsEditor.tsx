import { useId } from "react"
import { type Day, GREETING_MAX, type Greeting, upcomingGreetings } from "../../shared/theme-calendar.ts"
import { type Lang, useLang, useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, fieldClass, Tag } from "../ui.tsx"
import { DaysFields, Labeled, RowButtons } from "./calendar-fields.tsx"
import { formatDay } from "./calendar-format.ts"
import { useSavedList } from "./saved-list.ts"

/**
 * The wishes of the feast days, edited here like the calendar: a text ("Buon Natale!") and the
 * days it shows as the title of the phones' waiting screen, whatever the theme. The higher one wins
 * where two overlap.
 */
export function ThemeGreetingsEditor({
  today,
  todayGreeting,
  onSaved,
}: {
  today: Day
  /** The wish the phones show today, as the server says (null: none). */
  todayGreeting: string | null
  onSaved: () => void
}) {
  const t = useT()
  const { lang } = useLang()
  const { saved, rows, draft, changed, busy, error, save, reset, discard, update, move, remove, add } =
    useSavedList<Greeting>(
      "/api/admin/theme-greetings",
      "greetings",
      {
        load: { it: "Auguri non caricati", en: "Could not load the wishes" },
        save: { it: "Auguri non salvati", en: "Wishes not saved" },
        reset: { it: "Auguri non ripristinati", en: "Wishes not reset" },
      },
      onSaved,
    )
  // A wish with no text can't be saved: the button waits until every row has one.
  const blank = draft.some((greeting) => greeting.text.trim() === "")
  const year = Number(today.slice(0, 4))

  return (
    <div className="space-y-4 border-t border-slate-100 pt-5">
      <div className="space-y-1.5">
        <h3 className="flex flex-wrap items-center gap-2 font-medium text-slate-800">
          {t({ it: "Auguri del giorno", en: "Feast-day wishes" })}
          {saved && !saved.custom && !changed && (
            <Tag tone="plain">{t({ it: "Predefiniti", en: "Default" })}</Tag>
          )}
          {changed && <Tag tone="warn">{t({ it: "Modifiche non salvate", en: "Unsaved changes" })}</Tag>}
        </h3>
        {todayGreeting && (
          <p className="text-sm text-slate-700">
            {t({ it: "Oggi sui telefoni: ", en: "On phones today: " })}
            <span className="font-medium">«{todayGreeting}»</span>
          </p>
        )}
        <p className="max-w-2xl text-sm text-slate-600">
          {t({
            it: "Nei giorni scelti il titolo della schermata d'attesa sui telefoni diventa l'augurio, con qualunque tema. Le date funzionano come nel calendario qui sopra; dove due auguri si sovrappongono vince quello più in alto. Per non averne, eliminali tutti.",
            en: "On the chosen days the title of the phones' waiting screen becomes the wish, whatever the theme. Dates work as in the calendar above; where two wishes overlap the higher one wins. For none, delete them all.",
          })}
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {t(error)}
        </p>
      )}

      {saved && (
        <fieldset disabled={busy} className="min-w-0">
          <legend className="sr-only">{t({ it: "Auguri", en: "Wishes" })}</legend>
          <ol className="space-y-2">
            {rows.map((row, index) => (
              <GreetingRow
                key={row.key}
                greeting={row}
                position={index + 1}
                year={year}
                first={index === 0}
                last={index === rows.length - 1}
                onChange={(next) => update(row.key, next)}
                onMove={(by) => move(index, by)}
                onRemove={() => remove(row.key)}
              />
            ))}
            {rows.length === 0 && (
              <li className="rounded-2xl border border-dashed border-slate-200 px-4 py-3 text-sm text-slate-500">
                {t({ it: "Nessun augurio.", en: "No wishes." })}
              </li>
            )}
          </ol>
        </fieldset>
      )}

      {saved && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => add({ text: "", kind: "fixed", from: today.slice(5), to: today.slice(5) })}
            disabled={busy || rows.length >= 100}
          >
            <Icon name="plus" /> {t({ it: "Aggiungi augurio", en: "Add wish" })}
          </Button>
          <Button
            variant="primary"
            onClick={() => void save()}
            disabled={busy || !changed || blank}
            aria-busy={busy}
          >
            <Icon name="check" /> {t({ it: "Salva auguri", en: "Save wishes" })}
          </Button>
          {changed && (
            <Button variant="ghost" onClick={discard} disabled={busy}>
              {t({ it: "Annulla modifiche", en: "Discard changes" })}
            </Button>
          )}
          {saved.custom && (
            <Button variant="ghost" onClick={() => void reset()} disabled={busy}>
              <Icon name="rotate-ccw" /> {t({ it: "Ripristina predefiniti", en: "Restore default" })}
            </Button>
          )}
          {blank && (
            <span className="text-xs text-slate-500">
              {t({ it: "Scrivi il testo di ogni augurio.", en: "Write the text of every wish." })}
            </span>
          )}
        </div>
      )}

      {saved && <Upcoming today={today} greetings={draft} lang={lang} />}
    </div>
  )
}

function GreetingRow({
  greeting,
  position,
  year,
  first,
  last,
  onChange,
  onMove,
  onRemove,
}: {
  greeting: Greeting
  position: number
  year: number
  first: boolean
  last: boolean
  onChange: (next: Greeting) => void
  onMove: (by: number) => void
  onRemove: () => void
}) {
  const t = useT()
  const id = useId()
  const text = greeting.text.trim() || t({ it: "senza testo", en: "no text" })
  const where = `${t({ it: "Augurio", en: "Wish" })} ${position} (${text})`
  return (
    <li className="flex flex-wrap items-end gap-x-3 gap-y-2 rounded-2xl border border-slate-200 bg-white/70 px-3 py-2.5">
      <span
        className="hidden self-center text-xs font-medium text-slate-400 tabular-nums sm:inline"
        aria-hidden
      >
        {position}
      </span>
      <Labeled label={t({ it: "Testo", en: "Text" })} htmlFor={`${id}-text`}>
        <input
          id={`${id}-text`}
          className={fieldClass("w-56")}
          value={greeting.text}
          maxLength={GREETING_MAX}
          placeholder={t({ it: "Buona festa!", en: "Happy holiday!" })}
          // Spaces at the ends would only fail the save: they go as the field is left.
          onChange={(e) => onChange({ ...greeting, text: e.target.value })}
          onBlur={(e) => onChange({ ...greeting, text: e.target.value.trim() })}
        />
      </Labeled>
      <DaysFields
        days={greeting}
        year={year}
        onChange={(days) => onChange({ text: greeting.text, ...days })}
      />
      <RowButtons where={where} first={first} last={last} onMove={onMove} onRemove={onRemove} />
    </li>
  )
}

/** The wishes of the next twelve months as the list being edited would give them. */
function Upcoming({ today, greetings, lang }: { today: Day; greetings: Greeting[]; lang: Lang }) {
  const t = useT()
  const runs = upcomingGreetings(
    today,
    greetings
      .map((greeting) => ({ ...greeting, text: greeting.text.trim() }))
      .filter((greeting) => greeting.text !== ""),
  )
  const thisYear = today.slice(0, 4)
  const format = (of: Day, end: boolean) => formatDay(of, lang, end && of.slice(0, 4) !== thisYear)
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-slate-700">
        {t({ it: "Auguri nei prossimi 12 mesi", en: "Wishes in the next 12 months" })}
      </h4>
      <ul className="grid gap-x-6 gap-y-1 text-sm text-slate-600 sm:grid-cols-2">
        {runs.map((run) => (
          <li key={run.from} className="flex justify-between gap-3 border-b border-slate-100 py-1">
            <span className="min-w-0 truncate font-medium text-slate-800">{run.text}</span>
            <span className="shrink-0 tabular-nums">
              {run.from === run.to
                ? format(run.from, true)
                : `${format(run.from, false)} – ${format(run.to, true)}`}
            </span>
          </li>
        ))}
        {runs.length === 0 && (
          <li className="py-1 text-slate-500">{t({ it: "Nessun augurio.", en: "No wishes." })}</li>
        )}
      </ul>
    </div>
  )
}
