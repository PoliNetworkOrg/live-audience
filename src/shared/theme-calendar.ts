/**
 * Which theme the audience page wears on each day when the admins leave it on automatic. Shared by
 * the server (which answers `/api/theme` with it) and the admin page (which shows the calendar), so
 * it stays free of UI code. Days are Milan's days, whatever the clock of the machine.
 */
import { isReadyTheme, type ThemeId } from "./themes.ts"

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

/**
 * The calendar of `year`, the first period that holds a day winning: short feasts before the
 * seasons they fall in. Each feast keeps its theme a couple of days after it ends, so the look does
 * not vanish the morning after. Carnival follows Milan's Ambrosian rite: its last days run from
 * giovedì grasso to sabato grasso, four days after the Roman one ends.
 */
function rules(year: number): ThemePeriod[] {
  const sunday = easter(year)
  const giovediGrasso = addDays(sunday, -52)
  const sabatoGrasso = addDays(sunday, -43)
  return [
    { theme: "new-year", from: day(year, 1, 1), to: day(year, 1, 3) },
    { theme: "epiphany", from: day(year, 1, 4), to: day(year, 1, 8) },
    ...carnivalAndValentine(year, giovediGrasso, sabatoGrasso),
    { theme: "winter", from: day(year, 1, 9), to: day(year, 3, 20) },
    { theme: "summer", from: day(year, 6, 21), to: day(year, 9, 22) },
    { theme: "halloween", from: day(year, 10, 24), to: day(year, 11, 2) },
    { theme: "christmas", from: day(year, 12, 1), to: day(year, 12, 27) },
    { theme: "new-year", from: day(year, 12, 28), to: day(year, 12, 31) },
  ]
}

/**
 * Carnival (the week before giovedì grasso, its last days, two more) and San Valentino (7 to 16
 * February) often meet, and never take turns day by day: when San Valentino falls in carnival's
 * last days, carnival keeps the whole stretch except San Valentino's own day; otherwise carnival's
 * last days win, and San Valentino's days win over the ones around them, so the look changes once.
 */
function carnivalAndValentine(year: number, giovediGrasso: Day, sabatoGrasso: Day): ThemePeriod[] {
  const sanValentino = day(year, 2, 14)
  const carnival: ThemePeriod = {
    theme: "carnival",
    from: addDays(giovediGrasso, -7),
    to: addDays(sabatoGrasso, 2),
  }
  if (giovediGrasso <= sanValentino && sanValentino <= sabatoGrasso)
    return [{ theme: "valentine", from: sanValentino, to: sanValentino }, carnival]
  return [
    { theme: "carnival", from: giovediGrasso, to: sabatoGrasso },
    { theme: "valentine", from: day(year, 2, 7), to: day(year, 2, 16) },
    carnival,
  ]
}

/**
 * The theme for `of` (a day in Milan): the first period holding it whose theme can be drawn, so a
 * theme not drawn yet (summer, Halloween) leaves its days to the default until it is ready.
 */
export function themeOfDay(of: Day): ThemeId {
  const found = rules(Number(of.slice(0, 4))).find(
    (period) => isReadyTheme(period.theme) && period.from <= of && of <= period.to,
  )
  return found?.theme ?? "default"
}

/** The theme for the moment `now`, on Milan's calendar. */
export function seasonalTheme(now: Date): ThemeId {
  return themeOfDay(dayInMilan(now))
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
export function upcomingThemes(from: Day, days = daysToNextYear(from)): ThemePeriod[] {
  const out: ThemePeriod[] = []
  for (let n = 0; ; n++) {
    const of = addDays(from, n)
    const theme = themeOfDay(of)
    const last = out.at(-1)
    if (last && last.theme === theme) last.to = of
    else if (n >= days) break
    else out.push({ theme, from: of, to: of })
  }
  return out.filter((period) => period.theme !== "default")
}
