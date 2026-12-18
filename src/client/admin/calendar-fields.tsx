import { type ReactNode, useId, useState } from "react"
import {
  type CalendarDays,
  EASTER_REACH,
  easterPeriodIn,
  type MonthDay,
} from "../../shared/theme-calendar.ts"
import { useLang, useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, fieldClass } from "../ui.tsx"
import { formatDay, locale } from "./calendar-format.ts"

/** The parts of a row shared by the automatic calendar and the feast-day wishes. */

/**
 * The days of a period or a wish: how they are given (two dates, or days from Easter) and the
 * dates, with this year's for an Easter span.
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
    if (kind === "easter") onChange({ kind, from: -7, to: 1 })
    else {
      const [from, to] = days.kind === "easter" ? easterPeriodIn(days, year) : [days.from, days.to]
      onChange({ kind, from: from.slice(-5), to: to.slice(-5) })
    }
  }
  return (
    <>
      <Labeled label={t({ it: "Date", en: "Dates" })} htmlFor={`${id}-kind`}>
        <select
          id={`${id}-kind`}
          className={fieldClass("w-44")}
          value={days.kind}
          onChange={(e) => switchKind(e.target.value as CalendarDays["kind"])}
        >
          <option value="fixed">{t({ it: "Date fisse", en: "Fixed dates" })}</option>
          <option value="easter">{t({ it: "Rispetto a Pasqua", en: "From Easter" })}</option>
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
          <EasterField
            label={t({ it: "Dal giorno", en: "From day" })}
            value={days.from}
            onChange={(from) => onChange({ ...days, from, to: Math.max(from, days.to) })}
          />
          <EasterField
            label={t({ it: "Al giorno", en: "To day" })}
            value={days.to}
            onChange={(to) => onChange({ ...days, to, from: Math.min(to, days.from) })}
          />
          <span className="self-center text-xs text-slate-500">
            {(() => {
              const [from, to] = easterPeriodIn(days, year)
              return from === to
                ? `${year}: ${formatDay(from, lang, false)}`
                : `${year}: ${formatDay(from, lang, false)} – ${formatDay(to, lang, false)}`
            })()}
          </span>
        </>
      )}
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
  // What is being typed ("-", "", "-4"…), kept as text until the field is left or Enter is
  // pressed: a half-typed number would otherwise read as 0 and could push the other bound along.
  const [draft, setDraft] = useState<string | null>(null)
  const commit = (text: string) => {
    const next = Math.trunc(Number(text))
    if (text.trim() !== "" && Number.isFinite(next))
      onChange(Math.max(-EASTER_REACH, Math.min(EASTER_REACH, next)))
    setDraft(null)
  }
  return (
    <Labeled label={label} htmlFor={id}>
      <input
        id={id}
        type="number"
        min={-EASTER_REACH}
        max={EASTER_REACH}
        step={1}
        className={fieldClass("w-24")}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && commit(e.currentTarget.value)}
      />
    </Labeled>
  )
}
