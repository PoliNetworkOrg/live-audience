import { useEffect, useId, useState } from "react"
import {
  CALENDAR_THEMES,
  type CalendarPeriod,
  type Day,
  EASTER_REACH,
  easterPeriodIn,
  type MonthDay,
  upcomingThemes,
} from "../../shared/theme-calendar.ts"
import { isReadyTheme, THEMES, type ThemeId } from "../../shared/themes.ts"
import { api } from "../api.ts"
import { type Lang, type Text, useLang, useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, cx, fieldClass, shortId, Tag } from "../ui.tsx"

type Calendar = { periods: CalendarPeriod[]; custom: boolean }
/** A period being edited, with a key of its own so rows keep their focus while they move. */
type Row = CalendarPeriod & { key: string }

const label = (id: ThemeId): Text => THEMES.find((option) => option.id === id)?.label ?? { it: id, en: id }
const locale = (lang: Lang) => (lang === "it" ? "it-IT" : "en-GB")

const withKeys = (periods: CalendarPeriod[]): Row[] =>
  periods.map((period) => ({ ...period, key: shortId() }))
const withoutKeys = (rows: Row[]): CalendarPeriod[] => rows.map(({ key: _, ...period }) => period)
const same = (a: CalendarPeriod[], b: CalendarPeriod[]) => JSON.stringify(a) === JSON.stringify(b)

function formatDay(of: Day, lang: Lang, year: boolean) {
  return new Date(`${of}T12:00:00Z`).toLocaleDateString(locale(lang), {
    day: "numeric",
    month: "long",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  })
}

/**
 * The automatic theme's calendar, edited here: periods that come back every year, the same theme as
 * many times as wanted, the higher one winning where they overlap. Saved with a button; the next
 * twelve months below follow the edits before they are saved.
 */
export function ThemeCalendarEditor({ today, onSaved }: { today: Day; onSaved: () => void }) {
  const t = useT()
  const { lang } = useLang()
  const [saved, setSaved] = useState<Calendar | null>(null)
  const [rows, setRows] = useState<Row[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Text | null>(null)

  useEffect(() => {
    let cancelled = false
    api<Calendar>("/api/admin/theme-calendar")
      .then((calendar) => {
        if (cancelled) return
        setSaved(calendar)
        setRows(withKeys(calendar.periods))
      })
      .catch(
        () => !cancelled && setError({ it: "Calendario non caricato", en: "Could not load the calendar" }),
      )
    return () => {
      cancelled = true
    }
  }, [])

  const draft = withoutKeys(rows)
  const changed = saved !== null && !same(draft, saved.periods)

  const send = async (request: Promise<Calendar>, failure: Text) => {
    setBusy(true)
    setError(null)
    try {
      const calendar = await request
      setSaved(calendar)
      setRows(withKeys(calendar.periods))
      onSaved()
    } catch (e) {
      // The server answers in English: say it in the admin's language, its words in brackets.
      const detail = e instanceof Error && e.message ? ` (${e.message})` : ""
      setError({ it: `${failure.it}${detail}`, en: `${failure.en}${detail}` })
    } finally {
      setBusy(false)
    }
  }
  const save = () =>
    send(
      api<Calendar>("/api/admin/theme-calendar", {
        method: "PUT",
        // What this editor started from: the server refuses the save if another admin changed it since.
        body: { periods: draft, previous: saved?.periods },
      }),
      {
        it: "Calendario non salvato",
        en: "Calendar not saved",
      },
    )
  const reset = () =>
    send(
      api<Calendar>("/api/admin/theme-calendar", {
        method: "DELETE",
        // Like a save: refused if another admin changed the calendar since this editor loaded it.
        body: { previous: saved?.periods },
      }),
      {
        it: "Calendario non ripristinato",
        en: "Calendar not reset",
      },
    )

  const update = (key: string, next: CalendarPeriod) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...next, key } : row)))
  const move = (index: number, by: number) =>
    setRows((current) => {
      const next = [...current]
      const [row] = next.splice(index, 1)
      if (row) next.splice(index + by, 0, row)
      return next
    })
  const remove = (key: string) => setRows((current) => current.filter((row) => row.key !== key))
  const add = () =>
    setRows((current) => [
      ...current,
      { key: shortId(), theme: "winter", kind: "fixed", from: today.slice(5), to: today.slice(5) },
    ])

  return (
    <div className="space-y-4 border-t border-slate-100 pt-5">
      <div className="space-y-1.5">
        <h3 className="flex flex-wrap items-center gap-2 font-medium text-slate-800">
          {t({ it: "Calendario automatico", en: "Automatic calendar" })}
          {saved && !saved.custom && !changed && (
            <Tag tone="plain">{t({ it: "Predefinito", en: "Default" })}</Tag>
          )}
          {changed && <Tag tone="warn">{t({ it: "Modifiche non salvate", en: "Unsaved changes" })}</Tag>}
        </h3>
        <p className="max-w-2xl text-sm text-slate-600">
          {t({
            it: "Ogni riga è un periodo che torna ogni anno; lo stesso tema può comparire più volte. Dove due periodi si sovrappongono vince quello più in alto: le frecce cambiano l'ordine. Per le feste che si spostano con la Pasqua (Carnevale, Pasqua) conta i giorni da Pasqua: −7 è la domenica delle Palme, +1 Pasquetta.",
            en: "Each row is a period that comes back every year; the same theme can appear more than once. Where two periods overlap, the higher one wins: the arrows change the order. For feasts that move with Easter (carnival, Easter) count the days from Easter: −7 is Palm Sunday, +1 Easter Monday.",
          })}
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {t(error)}
        </p>
      )}

      {saved && (
        // Locked while a request is out, so no edit is lost to its answer.
        <fieldset disabled={busy} className="min-w-0">
          <legend className="sr-only">{t({ it: "Periodi del calendario", en: "Calendar periods" })}</legend>
          <ol className="space-y-2">
            {rows.map((row, index) => (
              <PeriodRow
                key={row.key}
                period={row}
                position={index + 1}
                year={Number(today.slice(0, 4))}
                first={index === 0}
                last={index === rows.length - 1}
                onChange={(next) => update(row.key, next)}
                onMove={(by) => move(index, by)}
                onRemove={() => remove(row.key)}
              />
            ))}
            {rows.length === 0 && (
              <li className="rounded-2xl border border-dashed border-slate-200 px-4 py-3 text-sm text-slate-500">
                {t({
                  it: "Nessun periodo: in automatico il pubblico non avrà mai un tema.",
                  en: "No periods: on automatic the audience never gets a theme.",
                })}
              </li>
            )}
          </ol>
        </fieldset>
      )}

      {saved && (
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={add} disabled={busy || rows.length >= 100}>
            <Icon name="plus" /> {t({ it: "Aggiungi periodo", en: "Add period" })}
          </Button>
          <Button variant="primary" onClick={() => void save()} disabled={busy || !changed} aria-busy={busy}>
            <Icon name="check" /> {t({ it: "Salva calendario", en: "Save calendar" })}
          </Button>
          {changed && (
            <Button variant="ghost" onClick={() => setRows(withKeys(saved.periods))} disabled={busy}>
              {t({ it: "Annulla modifiche", en: "Discard changes" })}
            </Button>
          )}
          {saved.custom && (
            <Button variant="ghost" onClick={() => void reset()} disabled={busy}>
              <Icon name="rotate-ccw" /> {t({ it: "Ripristina predefinito", en: "Restore default" })}
            </Button>
          )}
        </div>
      )}

      {saved && <Upcoming today={today} calendar={draft} lang={lang} />}
    </div>
  )
}

/** One period: its theme, how its dates are given, the dates, and its place in the list. */
function PeriodRow({
  period,
  position,
  year,
  first,
  last,
  onChange,
  onMove,
  onRemove,
}: {
  period: CalendarPeriod
  position: number
  year: number
  first: boolean
  last: boolean
  onChange: (next: CalendarPeriod) => void
  onMove: (by: number) => void
  onRemove: () => void
}) {
  const t = useT()
  const { lang } = useLang()
  const id = useId()
  const name = t(label(period.theme))
  const where = `${t({ it: "Periodo", en: "Period" })} ${position} (${name})`
  // Switching kind keeps the period roughly where it was this year.
  const switchKind = (kind: CalendarPeriod["kind"]) => {
    if (kind === period.kind) return
    if (kind === "easter") onChange({ theme: period.theme, kind, from: -7, to: 1 })
    else {
      const [from, to] = period.kind === "easter" ? easterPeriodIn(period, year) : [period.from, period.to]
      onChange({ theme: period.theme, kind, from: from.slice(-5), to: to.slice(-5) })
    }
  }
  return (
    <li className="flex flex-wrap items-end gap-x-3 gap-y-2 rounded-2xl border border-slate-200 bg-white/70 px-3 py-2.5">
      <span
        className="hidden self-center text-xs font-medium text-slate-400 tabular-nums sm:inline"
        aria-hidden
      >
        {position}
      </span>
      <Labeled label={t({ it: "Tema", en: "Theme" })} htmlFor={`${id}-theme`}>
        <select
          id={`${id}-theme`}
          className={fieldClass("w-44")}
          value={period.theme}
          onChange={(e) => onChange({ ...period, theme: e.target.value as ThemeId })}
        >
          {CALENDAR_THEMES.map((theme) => (
            <option key={theme} value={theme}>
              {t(label(theme))}
              {!isReadyTheme(theme) && ` (${t({ it: "in arrivo", en: "coming soon" })})`}
            </option>
          ))}
        </select>
      </Labeled>
      <Labeled label={t({ it: "Date", en: "Dates" })} htmlFor={`${id}-kind`}>
        <select
          id={`${id}-kind`}
          className={fieldClass("w-44")}
          value={period.kind}
          onChange={(e) => switchKind(e.target.value as CalendarPeriod["kind"])}
        >
          <option value="fixed">{t({ it: "Date fisse", en: "Fixed dates" })}</option>
          <option value="easter">{t({ it: "Rispetto a Pasqua", en: "From Easter" })}</option>
        </select>
      </Labeled>
      {period.kind === "fixed" ? (
        <>
          <MonthDayField
            label={t({ it: "Dal", en: "From" })}
            value={period.from}
            onChange={(from) => onChange({ ...period, from })}
          />
          <MonthDayField
            label={t({ it: "Al", en: "To" })}
            value={period.to}
            onChange={(to) => onChange({ ...period, to })}
          />
        </>
      ) : (
        <>
          <EasterField
            label={t({ it: "Dal giorno", en: "From day" })}
            value={period.from}
            onChange={(from) => onChange({ ...period, from, to: Math.max(from, period.to) })}
          />
          <EasterField
            label={t({ it: "Al giorno", en: "To day" })}
            value={period.to}
            onChange={(to) => onChange({ ...period, to, from: Math.min(to, period.from) })}
          />
          <span className="self-center text-xs text-slate-500">
            {(() => {
              const [from, to] = easterPeriodIn(period, year)
              return `${year}: ${formatDay(from, lang, false)} – ${formatDay(to, lang, false)}`
            })()}
          </span>
        </>
      )}
      <div className="ml-auto flex gap-1">
        <Button
          icon
          variant="ghost"
          title={`${t({ it: "Sposta su", en: "Move up" })}: ${where}`}
          onClick={() => onMove(-1)}
          disabled={first}
        >
          <Icon name="arrow-up" />
        </Button>
        <Button
          icon
          variant="ghost"
          title={`${t({ it: "Sposta giù", en: "Move down" })}: ${where}`}
          onClick={() => onMove(1)}
          disabled={last}
        >
          <Icon name="arrow-down" />
        </Button>
        <Button
          icon
          variant="ghost"
          title={`${t({ it: "Elimina", en: "Delete" })}: ${where}`}
          onClick={onRemove}
        >
          <Icon name="trash" />
        </Button>
      </div>
    </li>
  )
}

function Labeled({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block text-xs font-medium text-slate-500">
        {label}
      </label>
      {children}
    </div>
  )
}

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const DATES = Array.from({ length: 31 }, (_, i) => i + 1)
const pad = (n: number) => String(n).padStart(2, "0")

/** A date of no year in particular: a day and a month. */
function MonthDayField({
  label,
  value,
  onChange,
}: {
  label: string
  value: MonthDay
  onChange: (v: MonthDay) => void
}) {
  const t = useT()
  const { lang } = useLang()
  const id = useId()
  const month = Number(value.slice(0, 2))
  const date = Number(value.slice(3))
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(2000, i, 15)).toLocaleDateString(locale(lang), { month: "long", timeZone: "UTC" }),
  )
  return (
    <fieldset className="space-y-1">
      <legend className="block text-xs font-medium text-slate-500">{label}</legend>
      <div className="flex gap-1.5">
        <select
          id={`${id}-day`}
          aria-label={`${label}: ${t({ it: "giorno", en: "day" })}`}
          className={fieldClass("w-16")}
          value={date}
          onChange={(e) => onChange(`${pad(month)}-${pad(Number(e.target.value))}`)}
        >
          {DATES.slice(0, DAYS_IN_MONTH[month - 1]).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <select
          aria-label={`${label}: ${t({ it: "mese", en: "month" })}`}
          className={fieldClass("w-32")}
          value={month}
          onChange={(e) => {
            const next = Number(e.target.value)
            onChange(`${pad(next)}-${pad(Math.min(date, DAYS_IN_MONTH[next - 1] as number))}`)
          }}
        >
          {months.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  )
}

/** Days from Easter: negative before it, 0 Easter Sunday. */
function EasterField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  const id = useId()
  return (
    <Labeled label={label} htmlFor={id}>
      <input
        id={id}
        type="number"
        min={-EASTER_REACH}
        max={EASTER_REACH}
        step={1}
        className={fieldClass("w-24")}
        value={value}
        onChange={(e) => {
          const next = Math.trunc(Number(e.target.value))
          if (Number.isFinite(next)) onChange(Math.max(-EASTER_REACH, Math.min(EASTER_REACH, next)))
        }}
      />
    </Labeled>
  )
}

/** The next twelve months as the calendar being edited would give them. */
function Upcoming({ today, calendar, lang }: { today: Day; calendar: CalendarPeriod[]; lang: Lang }) {
  const t = useT()
  const periods = upcomingThemes(today, calendar)
  const thisYear = today.slice(0, 4)
  // The year only where it is not this one: "27 dicembre – 1 gennaio 2027".
  const format = (of: Day, end: boolean) => formatDay(of, lang, end && of.slice(0, 4) !== thisYear)
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-slate-700">
        {t({ it: "Come sarà nei prossimi 12 mesi", en: "What the next 12 months look like" })}
      </h4>
      <ul className={cx("grid gap-x-6 gap-y-1 text-sm text-slate-600 sm:grid-cols-2")}>
        {periods.map((period) => (
          <li key={period.from} className="flex justify-between gap-3 border-b border-slate-100 py-1">
            <span className="font-medium text-slate-800">{t(label(period.theme))}</span>
            <span className="tabular-nums">
              {period.from === period.to
                ? format(period.from, true)
                : `${format(period.from, false)} – ${format(period.to, true)}`}
            </span>
          </li>
        ))}
        {periods.length === 0 && (
          <li className="py-1 text-slate-500">
            {t({ it: "Nessun tema in arrivo.", en: "No theme coming." })}
          </li>
        )}
      </ul>
      <p className="text-xs text-slate-500">
        {t({
          it: "Gli altri giorni restano senza tema. Un periodo di un tema ancora in arrivo si salta (vale quello sotto) finché il tema non è pronto, poi parte da solo.",
          en: "Other days have no theme. A period of a theme still to come is skipped (the one below applies) until the theme is ready, then it starts by itself.",
        })}
      </p>
    </div>
  )
}
