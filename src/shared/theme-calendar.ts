/**
 * Which theme the audience page wears on each day when the admins leave it on automatic: a list of
 * periods that come back every year, edited in Settings (`DEFAULT_CALENDAR` until then). Shared by
 * the server (which answers `/api/theme` with it) and the admin page (which edits and previews it),
 * so it stays free of UI code. Days are Milan's days, whatever the clock of the machine.
 */
import { isReadyTheme, THEMES, type ThemeId } from "./themes.ts"

/** A day as `YYYY-MM-DD`: compared as text, in order. */
export type Day = string

/** A run of days with one theme, both ends included. */
export type ThemePeriod = { theme: ThemeId; from: Day; to: Day }

const DAY_MS = 86_400_000

const milanDay = new Intl.DateTimeFormat("en", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

/** The day it is in Milan at `now`, put together from its parts (no locale's way of writing it). */
export function dayInMilan(now: Date): Day {
  const parts = Object.fromEntries(milanDay.formatToParts(now).map((part) => [part.type, part.value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

function day(year: number, month: number, date: number): Day {
  return new Date(Date.UTC(year, month - 1, date)).toISOString().slice(0, 10)
}

function addDays(of: Day, days: number): Day {
  return new Date(Date.parse(`${of}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

/** Easter Sunday of `year` (Gregorian calendar, the anonymous algorithm). */
export function easter(year: number): Day {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const date = ((h + l - 7 * m + 114) % 31) + 1
  return day(year, month, date)
}

/** A date that comes back every year, as `MM-DD`. */
export type MonthDay = string

/**
 * A period of the calendar, both ends included, back every year: between two dates (it may cross
 * New Year, `12-28` to `01-03`), counted in days from Easter, for feasts that move with it, or
 * around a weekday of a month ("the second Sunday of May"). Where periods overlap, the one higher
 * in the list wins.
 */
export type CalendarPeriod = CalendarDays & { theme: ThemeId }

/**
 * The days of a period, both ends included: two dates, days counted from Easter, or days counted
 * from the `nth` `weekday` (0 Sunday … 6 Saturday) of `month` (1–12); `nth` −1 is the last one.
 */
export type CalendarDays =
  | { kind: "fixed"; from: MonthDay; to: MonthDay }
  | { kind: "easter"; from: number; to: number }
  | WeekdayDays

export type WeekdayDays = {
  kind: "weekday"
  month: number
  nth: number
  weekday: number
  from: number
  to: number
}

/** Which of the month's weekdays a period may count from: the first four, or the last (−1). */
export const WEEKDAY_NTHS = [1, 2, 3, 4, -1] as const

/** How far from its weekday a period may reach. */
export const WEEKDAY_REACH = 14

/** How far from Easter a period may reach: it then stays inside the same year. */
export const EASTER_REACH = 80

/**
 * The calendar until the admins change it: the feasts first, then the four seasons, so every day
 * has a theme. Each feast keeps its theme a couple of days after it (and starts a couple before),
 * so the look does not vanish the morning after; the Giornata della Memoria is its own day only.
 * Feasts sit above the longer periods they fall in, which step aside for those days only.
 */
export const DEFAULT_CALENDAR: CalendarPeriod[] = [
  // Days of remembrance and commitment: their own day only, above everything.
  { theme: "remembrance", kind: "fixed", from: "01-27", to: "01-27" },
  { theme: "anti-mafia", kind: "fixed", from: "03-21", to: "03-21" },
  { theme: "against-violence", kind: "fixed", from: "11-25", to: "11-25" },
  { theme: "new-year", kind: "fixed", from: "12-28", to: "01-03" },
  { theme: "epiphany", kind: "fixed", from: "01-04", to: "01-08" },
  { theme: "valentine", kind: "fixed", from: "02-12", to: "02-16" },
  { theme: "womens-day", kind: "fixed", from: "03-06", to: "03-10" },
  // San Patrizio and San Giuseppe are two days apart: each gets the days up to the other (San
  // Patrizio starts only the day before, not to cut the end of a late carnival).
  { theme: "st-patrick", kind: "fixed", from: "03-16", to: "03-17" },
  { theme: "fathers-day", kind: "fixed", from: "03-18", to: "03-20" },
  // Milan's Ambrosian carnival: from a week before giovedì grasso (Easter − 52) to two days after
  // sabato grasso (Easter − 43), four days after the Roman one ends.
  { theme: "carnival", kind: "easter", from: -59, to: -41 },
  { theme: "liberation", kind: "fixed", from: "04-23", to: "04-28" },
  { theme: "labour-day", kind: "fixed", from: "04-29", to: "05-03" },
  // From Palm Sunday to the Wednesday after Pasquetta.
  { theme: "easter", kind: "easter", from: -7, to: 3 },
  // Below Easter, which takes 1 April in the years it falls on it.
  { theme: "april-fools", kind: "fixed", from: "04-01", to: "04-01" },
  // From the Friday before the second Sunday of May to the Monday after.
  { theme: "mothers-day", kind: "weekday", month: 5, nth: 2, weekday: 0, from: -2, to: 1 },
  { theme: "republic-day", kind: "fixed", from: "05-31", to: "06-04" },
  { theme: "ferragosto", kind: "fixed", from: "08-13", to: "08-17" },
  { theme: "halloween", kind: "fixed", from: "10-24", to: "11-02" },
  { theme: "santa-lucia", kind: "fixed", from: "12-12", to: "12-15" },
  // Sant'Ambrogio (7 December, Milan's patron) and the Immacolata (8 December), above Christmas.
  { theme: "immacolata", kind: "fixed", from: "12-06", to: "12-09" },
  { theme: "christmas", kind: "fixed", from: "12-01", to: "12-27" },
  // The first week of lectures at the Politecnico, roughly: each year's dates go in Settings. In
  // years with a late Easter, Carnival (above) takes late February. September runs to summer's
  // last day, so no lone summer day is left before autumn.
  // Graduation sessions have no default days: each school sets its own.
  { theme: "lessons-start", kind: "fixed", from: "09-15", to: "09-22" },
  { theme: "lessons-start", kind: "fixed", from: "02-23", to: "03-01" },
  { theme: "winter", kind: "fixed", from: "12-21", to: "03-20" },
  { theme: "spring", kind: "fixed", from: "03-21", to: "06-20" },
  { theme: "summer", kind: "fixed", from: "06-21", to: "09-22" },
  { theme: "autumn", kind: "fixed", from: "09-23", to: "12-20" },
]

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** Whether `value` is a real `MM-DD` (29 February included: it simply misses common years). */
export function isMonthDay(value: unknown): value is MonthDay {
  if (typeof value !== "string" || !/^\d{2}-\d{2}$/.test(value)) return false
  const month = Number(value.slice(0, 2))
  const date = Number(value.slice(3))
  return month >= 1 && month <= 12 && date >= 1 && date <= (DAYS_IN_MONTH[month - 1] as number)
}

/**
 * Themes a period may name: every theme but none. One not drawn yet may sit in the calendar too: its
 * period is skipped (the next one holding the day applies) until it is ready, then starts by itself.
 */
export const CALENDAR_THEMES = THEMES.map((theme) => theme.id).filter((id) => id !== "default") as ThemeId[]

/** Whether `value` is a period the calendar can hold. */
export function isCalendarPeriod(value: unknown): value is CalendarPeriod {
  return (
    isCalendarDays(value) && (CALENDAR_THEMES as unknown[]).includes((value as { theme?: unknown }).theme)
  )
}

/** Whether `value` holds valid days: two real dates, or a span around Easter or a weekday. */
function isCalendarDays(value: unknown): value is CalendarDays {
  if (typeof value !== "object" || value === null) return false
  const period = value as Record<string, unknown>
  if (period.kind === "fixed") return isMonthDay(period.from) && isMonthDay(period.to)
  const span = (reach: number) => {
    const { from, to } = period
    return (
      Number.isInteger(from) &&
      Number.isInteger(to) &&
      Math.abs(from as number) <= reach &&
      Math.abs(to as number) <= reach &&
      (from as number) <= (to as number)
    )
  }
  if (period.kind === "easter") return span(EASTER_REACH)
  if (period.kind !== "weekday") return false
  const { month, nth, weekday } = period
  return (
    Number.isInteger(month) &&
    (month as number) >= 1 &&
    (month as number) <= 12 &&
    (WEEKDAY_NTHS as readonly unknown[]).includes(nth) &&
    Number.isInteger(weekday) &&
    (weekday as number) >= 0 &&
    (weekday as number) <= 6 &&
    span(WEEKDAY_REACH)
  )
}

/** Where an Easter period falls in `year`: its first and last day. */
export function easterPeriodIn(period: { from: number; to: number }, year: number): [Day, Day] {
  const sunday = easter(year)
  return [addDays(sunday, period.from), addDays(sunday, period.to)]
}

/** The `nth` `weekday` of `month` in `year` (the last one for −1). */
export function weekdayIn(rule: { month: number; nth: number; weekday: number }, year: number): Day {
  if (rule.nth > 0) {
    const first = new Date(Date.UTC(year, rule.month - 1, 1)).getUTCDay()
    return day(year, rule.month, 1 + ((rule.weekday - first + 7) % 7) + (rule.nth - 1) * 7)
  }
  const lastDate = new Date(Date.UTC(year, rule.month, 0)).getUTCDate()
  const last = new Date(Date.UTC(year, rule.month - 1, lastDate)).getUTCDay()
  return day(year, rule.month, lastDate - ((last - rule.weekday + 7) % 7))
}

/** Where a period counted from a weekday falls in `year` (around that year's weekday). */
export function weekdayPeriodIn(period: WeekdayDays, year: number): [Day, Day] {
  const anchor = weekdayIn(period, year)
  return [addDays(anchor, period.from), addDays(anchor, period.to)]
}

/** Where a period that moves falls in `year`: its first and last day. */
export function movingPeriodIn(period: Exclude<CalendarDays, { kind: "fixed" }>, year: number): [Day, Day] {
  return period.kind === "easter" ? easterPeriodIn(period, year) : weekdayPeriodIn(period, year)
}

/** Whether `period` holds the day `of`. */
function holds(period: CalendarDays, of: Day): boolean {
  if (period.kind === "easter") {
    const [from, to] = easterPeriodIn(period, Number(of.slice(0, 4)))
    return from <= of && of <= to
  }
  if (period.kind === "weekday") {
    // A span near New Year may start in the year before or end in the year after.
    const year = Number(of.slice(0, 4))
    return [year - 1, year, year + 1].some((y) => {
      const [from, to] = weekdayPeriodIn(period, y)
      return from <= of && of <= to
    })
  }
  const date = of.slice(5)
  return period.from <= period.to
    ? period.from <= date && date <= period.to
    : date >= period.from || date <= period.to
}

/**
 * The theme for `of` (a day in Milan): the first period of `calendar` holding it whose theme can be
 * drawn, or no theme.
 */
export function themeOfDay(of: Day, calendar: CalendarPeriod[] = DEFAULT_CALENDAR): ThemeId {
  return calendar.find((period) => isReadyTheme(period.theme) && holds(period, of))?.theme ?? "default"
}

/** The theme for the moment `now`, on Milan's calendar. */
export function seasonalTheme(now: Date, calendar: CalendarPeriod[] = DEFAULT_CALENDAR): ThemeId {
  return themeOfDay(dayInMilan(now), calendar)
}

/** How many days from `from` to the same date a year later (366 across a 29 February). */
function daysToNextYear(from: Day): number {
  const [year, month, date] = from.split("-").map(Number) as [number, number, number]
  return Math.round((Date.parse(day(year + 1, month, date)) - Date.parse(from)) / DAY_MS)
}

/**
 * What the automatic choice will show from `from` on, for `days` days (the next twelve months
 * unless told otherwise): one entry per run of days with the same theme, those with no theme left
 * out. The last run is followed to its end, so it never reads as shorter than it is. For the
 * admins, to see what is coming.
 */
export function upcomingThemes(
  from: Day,
  calendar: CalendarPeriod[] = DEFAULT_CALENDAR,
  days = daysToNextYear(from),
): ThemePeriod[] {
  const out: ThemePeriod[] = []
  // The last run is followed for at most another year: a calendar with one theme (or none) every
  // day would otherwise never end it.
  for (let n = 0; n < days + 366; n++) {
    const of = addDays(from, n)
    const theme = themeOfDay(of, calendar)
    const last = out.at(-1)
    if (last && last.theme === theme) last.to = of
    else if (n >= days) break
    else out.push({ theme, from: of, to: of })
  }
  return out.filter((period) => period.theme !== "default")
}

/**
 * Wishes for the audience on the day of a feast ("Buon Natale!"), edited in Settings like the
 * calendar (`DEFAULT_GREETINGS` until then): a text and the days it shows, back every year. Where
 * two overlap, the one higher in the list wins. They show whatever the theme.
 */
export type Greeting = CalendarDays & { text: string }

/** How long a wish may be: it is the title of the waiting screen on a phone. */
export const GREETING_MAX = 60

export const DEFAULT_GREETINGS: Greeting[] = [
  { text: "Buon anno!", kind: "fixed", from: "01-01", to: "01-01" },
  { text: "Buona Befana!", kind: "fixed", from: "01-06", to: "01-06" },
  { text: "Per non dimenticare", kind: "fixed", from: "01-27", to: "01-27" },
  { text: "Buon San Valentino!", kind: "fixed", from: "02-14", to: "02-14" },
  // Sabato grasso, the last day of Milan's Ambrosian carnival.
  { text: "Buon Carnevale!", kind: "easter", from: -43, to: -43 },
  { text: "Buona Festa della Donna!", kind: "fixed", from: "03-08", to: "03-08" },
  { text: "Buon San Patrizio!", kind: "fixed", from: "03-17", to: "03-17" },
  { text: "Buona festa del papà!", kind: "fixed", from: "03-19", to: "03-19" },
  { text: "In ricordo delle vittime innocenti delle mafie", kind: "fixed", from: "03-21", to: "03-21" },
  { text: "Buona Pasqua!", kind: "easter", from: 0, to: 0 },
  { text: "Buona Pasquetta!", kind: "easter", from: 1, to: 1 },
  { text: "Buon pesce d'aprile!", kind: "fixed", from: "04-01", to: "04-01" },
  { text: "Buon 25 aprile!", kind: "fixed", from: "04-25", to: "04-25" },
  { text: "Buon Primo Maggio!", kind: "fixed", from: "05-01", to: "05-01" },
  { text: "Buona festa della mamma!", kind: "weekday", month: 5, nth: 2, weekday: 0, from: 0, to: 0 },
  { text: "Buona Festa della Repubblica!", kind: "fixed", from: "06-02", to: "06-02" },
  { text: "Buon Ferragosto!", kind: "fixed", from: "08-15", to: "08-15" },
  { text: "Buon Halloween!", kind: "fixed", from: "10-31", to: "10-31" },
  { text: "Contro ogni violenza sulle donne", kind: "fixed", from: "11-25", to: "11-25" },
  { text: "Buon Sant'Ambrogio!", kind: "fixed", from: "12-07", to: "12-07" },
  { text: "Buona Immacolata!", kind: "fixed", from: "12-08", to: "12-08" },
  { text: "Buona Santa Lucia!", kind: "fixed", from: "12-13", to: "12-13" },
  { text: "Buon Natale!", kind: "fixed", from: "12-25", to: "12-25" },
  // The 22nd: the 21st is the day for the victims of the mafias.
  { text: "Benvenuta primavera!", kind: "fixed", from: "03-22", to: "03-22" },
  { text: "Benvenuta estate!", kind: "fixed", from: "06-21", to: "06-21" },
  { text: "Benvenuto autunno!", kind: "fixed", from: "09-23", to: "09-23" },
  { text: "Benvenuto inverno!", kind: "fixed", from: "12-21", to: "12-21" },
]

/** Whether `value` is a wish the list can hold: some text, not too long, on valid days. */
export function isGreeting(value: unknown): value is Greeting {
  if (!isCalendarDays(value)) return false
  const text = (value as { text?: unknown }).text
  return typeof text === "string" && text.trim() === text && text.length > 0 && text.length <= GREETING_MAX
}

/** The wish for `of` (a day in Milan): the first of `greetings` holding it, or none. */
export function greetingOfDay(of: Day, greetings: Greeting[] = DEFAULT_GREETINGS): string | null {
  return greetings.find((greeting) => holds(greeting, of))?.text ?? null
}

/** The wishes of the next twelve months from `from`, one entry per run of days with the same one. */
export function upcomingGreetings(
  from: Day,
  greetings: Greeting[] = DEFAULT_GREETINGS,
): { text: string; from: Day; to: Day }[] {
  const out: { text: string | null; from: Day; to: Day }[] = []
  const days = daysToNextYear(from)
  for (let n = 0; n < days; n++) {
    const of = addDays(from, n)
    const text = greetingOfDay(of, greetings)
    const last = out.at(-1)
    if (last && last.text === text) last.to = of
    else out.push({ text, from: of, to: of })
  }
  return out.filter((run): run is { text: string; from: Day; to: Day } => run.text !== null)
}

/** JSON with every object's keys in order, so two values compare by content alone. */
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical)
  if (typeof value !== "object" || value === null) return value
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, canonical((value as Record<string, unknown>)[key])]),
  )
}

/** Whether two lists (of periods, of wishes) say the same, in the same order, whatever their keys' order. */
export function sameList(a: unknown, b: unknown): boolean {
  return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b))
}
