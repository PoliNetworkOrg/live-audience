import { type ReactNode, useId, useState } from "react"
import {
  type CalendarDays,
  EASTER_REACH,
  type MonthDay,
  movingPeriodIn,
  WEEKDAY_NTHS,
  WEEKDAY_REACH,
  type WeekdayDays,
} from "../../shared/theme-calendar.ts"
import { type Lang, useLang, useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, fieldClass } from "../ui.tsx"
import { formatDay, locale } from "./calendar-format.ts"

/** The parts of a row shared by the automatic calendar and the feast-day wishes. */

/**
 * The days of a period or a wish: how they are given (two dates, days from Easter, or days from a
 * weekday of a month) and the dates, with this year's for the spans that move.
 */
export function DaysFields({
  days,
  year,
  onChange,
}: {
  days: CalendarDays
  year: number
  onChange: (next: CalendarDays) => void
}) {
  const t = useT()
  const { lang } = useLang()
  const id = useId()
  // Switching kind keeps the days roughly where they were this year.
  const switchKind = (kind: CalendarDays["kind"]) => {
    if (kind === days.kind) return
    const [from, to] = days.kind === "fixed" ? [days.from, days.to] : movingPeriodIn(days, year)
    if (kind === "easter") onChange({ kind, from: -7, to: 1 })
    else if (kind === "weekday") onChange(weekdayAt(from, to, year))
    else onChange({ kind, from: from.slice(-5), to: to.slice(-5) })
  }
  const reach = days.kind === "weekday" ? WEEKDAY_REACH : EASTER_REACH
  return (
    <>
      <Labeled label={t({ it: "Date", en: "Dates" })} htmlFor={`${id}-kind`}>
        <select
          id={`${id}-kind`}
          className={fieldClass("w-56")}
          value={days.kind}
          onChange={(e) => switchKind(e.target.value as CalendarDays["kind"])}
        >
          <option value="fixed">{t({ it: "Date fisse", en: "Fixed dates" })}</option>
          <option value="easter">{t({ it: "Rispetto a Pasqua", en: "From Easter" })}</option>
          <option value="weekday">{t({ it: "Giorno della settimana", en: "From a weekday" })}</option>
        </select>
      </Labeled>
      {days.kind === "fixed" ? (
        <>
          <MonthDayField
            label={t({ it: "Dal", en: "From" })}
            value={days.from}
            onChange={(from) => onChange({ ...days, from })}
          />
          <MonthDayField
            label={t({ it: "Al", en: "To" })}
            value={days.to}
            onChange={(to) => onChange({ ...days, to })}
          />
        </>
      ) : (
        <>
          {days.kind === "weekday" && <WeekdayFields days={days} onChange={onChange} />}
          <OffsetField
            label={t({ it: "Dal giorno", en: "From day" })}
            value={days.from}
            reach={reach}
            onChange={(from) => onChange({ ...days, from, to: Math.max(from, days.to) })}
          />
          <OffsetField
            label={t({ it: "Al giorno", en: "To day" })}
            value={days.to}
            reach={reach}
            onChange={(to) => onChange({ ...days, to, from: Math.min(to, days.from) })}
          />
          <span className="self-center text-xs text-slate-500">
            {(() => {
              const [from, to] = movingPeriodIn(days, year)
              // A span across New Year names both years.
              const years = from.slice(0, 4) !== to.slice(0, 4)
              return from === to
                ? `${year}: ${formatDay(from, lang, false)}`
                : `${year}: ${formatDay(from, lang, years)} – ${formatDay(to, lang, years)}`
            })()}
          </span>
        </>
      )}
    </>
  )
}

/**
 * The weekday rule that starts on the same day as `from` this year ("the third Thursday of
 * March") and lasts as long, up to the days a weekday rule reaches.
 */
function weekdayAt(from: string, to: string, year: number): WeekdayDays {
  const at = (day: string) => new Date(`${day.length === 5 ? `${year}-${day}` : day}T12:00:00Z`)
  const start = at(from)
  const date = start.getUTCDate()
  // A fixed span across New Year ("12-28" to "01-03") ends the next year.
  const days = Math.round((at(to).getTime() - start.getTime()) / 86_400_000)
  const length = days < 0 ? days + 365 : days
  return {
    kind: "weekday",
    month: start.getUTCMonth() + 1,
    // From the 29th on it is the fifth of its weekday, so the month's last.
    nth: date > 28 ? -1 : Math.ceil(date / 7),
    weekday: start.getUTCDay(),
    from: 0,
    to: Math.min(length, WEEKDAY_REACH),
  }
}

/** The months' names in the admin's language, January first. */
function monthNames(lang: Lang) {
  return Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(2000, i, 15)).toLocaleDateString(locale(lang), { month: "long", timeZone: "UTC" }),
  )
}

/** Which weekday of which month a span counts from: "the second Sunday of May". */
function WeekdayFields({ days, onChange }: { days: WeekdayDays; onChange: (next: CalendarDays) => void }) {
  const t = useT()
  const { lang } = useLang()
  const id = useId()
  // In Italian only Sunday is feminine: "la seconda domenica", "il secondo sabato".
  const sunday = days.weekday === 0
  const nths: Record<number, { it: string; en: string }> = {
    1: { it: sunday ? "Prima" : "Primo", en: "First" },
    2: { it: sunday ? "Seconda" : "Secondo", en: "Second" },
    3: { it: sunday ? "Terza" : "Terzo", en: "Third" },
    4: { it: sunday ? "Quarta" : "Quarto", en: "Fourth" },
    [-1]: { it: sunday ? "Ultima" : "Ultimo", en: "Last" },
  }
  // 4 January 2015 was a Sunday: weekday n is 4 + n January 2015.
  const weekdays = Array.from({ length: 7 }, (_, n) =>
    new Date(Date.UTC(2015, 0, 4 + n)).toLocaleDateString(locale(lang), { weekday: "long", timeZone: "UTC" }),
  )
  return (
    <>
      <Labeled label={t({ it: "Quale", en: "Which" })} htmlFor={`${id}-nth`}>
        <select
          id={`${id}-nth`}
          className={fieldClass("w-30")}
          value={days.nth}
          onChange={(e) => onChange({ ...days, nth: Number(e.target.value) })}
        >
          {WEEKDAY_NTHS.map((n) => (
            <option key={n} value={n}>
              {t(nths[n] as { it: string; en: string })}
            </option>
          ))}
        </select>
      </Labeled>
      <Labeled label={t({ it: "Giorno", en: "Weekday" })} htmlFor={`${id}-weekday`}>
        <select
          id={`${id}-weekday`}
          className={fieldClass("w-32")}
          value={days.weekday}
          onChange={(e) => onChange({ ...days, weekday: Number(e.target.value) })}
        >
          {weekdays.map((name, n) => (
            <option key={name} value={n}>
              {name}
            </option>
          ))}
        </select>
      </Labeled>
      <Labeled label={t({ it: "Di", en: "Of" })} htmlFor={`${id}-month`}>
        <select
          id={`${id}-month`}
          className={fieldClass("w-32")}
          value={days.month}
          onChange={(e) => onChange({ ...days, month: Number(e.target.value) })}
        >
          {monthNames(lang).map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
      </Labeled>
    </>
  )
}

/** Moving a row up or down the list, and deleting it; `where` names the row for screen readers. */
export function RowButtons({
  where,
  first,
  last,
  onMove,
  onRemove,
}: {
  where: string
  first: boolean
  last: boolean
  onMove: (by: number) => void
  onRemove: () => void
}) {
  const t = useT()
  return (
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
  )
}

export function Labeled({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: ReactNode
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
  const months = monthNames(lang)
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

/** Days from Easter or from a weekday: negative before it, 0 the day itself. */
function OffsetField({
  label,
  value,
  reach,
  onChange,
}: {
  label: string
  value: number
  /** How far either way the count may go. */
  reach: number
  onChange: (v: number) => void
}) {
  const id = useId()
  // What is being typed ("-", "", "-4"…), kept as text until the field is left or Enter is
  // pressed: a half-typed number would otherwise read as 0 and could push the other bound along.
  const [draft, setDraft] = useState<string | null>(null)
  const commit = (text: string) => {
    const next = Math.trunc(Number(text))
    if (text.trim() !== "" && Number.isFinite(next)) onChange(Math.max(-reach, Math.min(reach, next)))
    setDraft(null)
  }
  return (
    <Labeled label={label} htmlFor={id}>
      <input
        id={id}
        type="number"
        min={-reach}
        max={reach}
        step={1}
        className={fieldClass("w-20")}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && commit(e.currentTarget.value)}
      />
    </Labeled>
  )
}
