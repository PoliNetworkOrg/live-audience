import { useId } from "react"
import {
  CALENDAR_THEMES,
  type CalendarPeriod,
  type Day,
  upcomingThemes,
} from "../../shared/theme-calendar.ts"
import { isReadyTheme, THEMES, type ThemeId } from "../../shared/themes.ts"
import { type Lang, type Text, useLang, useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, cx, fieldClass, Tag } from "../ui.tsx"
import { DaysFields, Labeled, RowButtons } from "./calendar-fields.tsx"
import { formatDay } from "./calendar-format.ts"
import { useSavedList } from "./saved-list.ts"

const label = (id: ThemeId): Text => THEMES.find((option) => option.id === id)?.label ?? { it: id, en: id }
/**
 * The automatic theme's calendar, edited here: periods that come back every year, the same theme as
 * many times as wanted, the higher one winning where they overlap. Saved with a button; the next
 * twelve months below follow the edits before they are saved.
 */
export function ThemeCalendarEditor({ today, onSaved }: { today: Day; onSaved: () => void }) {
  const t = useT()
  const { lang } = useLang()
  const { saved, rows, draft, changed, busy, error, save, reset, discard, update, move, remove, add } =
    useSavedList<CalendarPeriod>(
      "/api/admin/theme-calendar",
      "periods",
      {
        load: { it: "Calendario non caricato", en: "Could not load the calendar" },
        save: { it: "Calendario non salvato", en: "Calendar not saved" },
        reset: { it: "Calendario non ripristinato", en: "Calendar not reset" },
      },
      onSaved,
    )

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
          <Button
            onClick={() => add({ theme: "winter", kind: "fixed", from: today.slice(5), to: today.slice(5) })}
            disabled={busy || rows.length >= 100}
          >
            <Icon name="plus" /> {t({ it: "Aggiungi periodo", en: "Add period" })}
          </Button>
          <Button variant="primary" onClick={() => void save()} disabled={busy || !changed} aria-busy={busy}>
            <Icon name="check" /> {t({ it: "Salva calendario", en: "Save calendar" })}
          </Button>
          {changed && (
            <Button variant="ghost" onClick={discard} disabled={busy}>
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
  const id = useId()
  const name = t(label(period.theme))
  const where = `${t({ it: "Periodo", en: "Period" })} ${position} (${name})`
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
      {/* The theme first, as the server sends it: "unsaved changes" compares the two as text. */}
      <DaysFields days={period} year={year} onChange={(days) => onChange({ theme: period.theme, ...days })} />
      <RowButtons where={where} first={first} last={last} onMove={onMove} onRemove={onRemove} />
    </li>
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
