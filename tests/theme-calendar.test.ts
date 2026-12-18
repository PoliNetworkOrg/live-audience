import { describe, expect, it } from "vitest"
import {
  type CalendarPeriod,
  DEFAULT_CALENDAR,
  easter,
  isCalendarPeriod,
  seasonalTheme,
  themeOfDay,
  upcomingThemes,
} from "../src/shared/theme-calendar.ts"

describe("the automatic theme calendar", () => {
  it("knows when Easter is", () => {
    expect(easter(2025)).toBe("2025-04-20")
    expect(easter(2026)).toBe("2026-04-05")
    expect(easter(2027)).toBe("2027-03-28")
    expect(easter(2038)).toBe("2038-04-25")
  })

  it("dresses each feast and season in its theme, until a couple of days after the feast", () => {
    expect(themeOfDay("2026-11-30")).toBe("default")
    expect(themeOfDay("2026-12-01")).toBe("christmas")
    expect(themeOfDay("2026-12-27")).toBe("christmas")
    expect(themeOfDay("2026-12-28")).toBe("new-year")
    expect(themeOfDay("2027-01-03")).toBe("new-year")
    expect(themeOfDay("2027-01-04")).toBe("epiphany")
    expect(themeOfDay("2027-01-08")).toBe("epiphany")
    expect(themeOfDay("2027-01-09")).toBe("winter")
    expect(themeOfDay("2027-03-20")).toBe("winter")
    expect(themeOfDay("2027-03-21")).toBe("default")
  })

  it("keeps Milan's Ambrosian carnival, from giovedì grasso to sabato grasso, moving with Easter", () => {
    // 2026: Easter on 5 April, giovedì grasso 12 February, sabato grasso 21 February (then two days).
    expect(themeOfDay("2026-02-21")).toBe("carnival")
    expect(themeOfDay("2026-02-23")).toBe("carnival")
    expect(themeOfDay("2026-02-24")).toBe("winter")
    // San Valentino (12 to 16 February) sits above carnival: carnival steps aside for those days.
    expect(themeOfDay("2026-02-04")).toBe("winter")
    expect(themeOfDay("2026-02-05")).toBe("carnival")
    expect(themeOfDay("2026-02-11")).toBe("carnival")
    expect(themeOfDay("2026-02-12")).toBe("valentine")
    expect(themeOfDay("2026-02-16")).toBe("valentine")
    expect(themeOfDay("2026-02-17")).toBe("carnival")
    // 2027: Easter on 28 March, so carnival ends on 15 February, inside San Valentino's days.
    expect(themeOfDay("2027-02-11")).toBe("carnival")
    expect(themeOfDay("2027-02-12")).toBe("valentine")
    expect(themeOfDay("2027-02-16")).toBe("valentine")
    expect(themeOfDay("2027-02-17")).toBe("winter")
  })

  it("leaves the days of themes not drawn yet to no theme", () => {
    expect(themeOfDay("2026-07-15")).toBe("default") // summer
    expect(themeOfDay("2026-10-31")).toBe("default") // Halloween
    expect(themeOfDay("2026-11-02")).toBe("default")
  })

  it("never lets carnival and San Valentino take turns day by day", () => {
    for (let year = 2026; year <= 2060; year++) {
      const runs = upcomingThemes(`${year}-01-20`, DEFAULT_CALENDAR, 60).map((period) => period.theme)
      const carnival = runs.filter((theme) => theme === "carnival").length
      const valentine = runs.filter((theme) => theme === "valentine").length
      // Either one stretch of each, or carnival around San Valentino's days.
      const around = runs.join(" ").includes("carnival valentine carnival")
      expect(carnival + valentine <= 2 || (around && carnival === 2 && valentine === 1), String(year)).toBe(
        true,
      )
    }
  })

  it("keeps carnival clear of Epiphany and inside winter at the earliest and latest Easter", () => {
    // Easter on 22 March 2285 and 25 April 2038: carnival as early and as late as it gets.
    expect(easter(2285)).toBe("2285-03-22")
    expect(themeOfDay("2285-01-08")).toBe("epiphany")
    expect(themeOfDay("2285-01-22")).toBe("carnival")
    expect(themeOfDay("2038-03-15")).toBe("carnival")
    expect(themeOfDay("2038-03-16")).toBe("winter")
  })

  it("follows the last run of the calendar to its end", () => {
    const periods = upcomingThemes("2026-12-18")
    expect(periods.at(-1)).toEqual({ theme: "christmas", from: "2027-12-01", to: "2027-12-27" })
  })

  it("lists the next twelve calendar months, a leap day included", () => {
    // From 8 March 2027 the twelve months end on 7 March 2028, the day winter's run starts again.
    expect(upcomingThemes("2027-03-08").at(-1)?.theme).toBe("winter")
    expect(upcomingThemes("2027-03-08").at(-1)?.from).toBe("2028-03-07")
  })

  it("follows a calendar of the admins' own: the same theme many times, the higher period winning", () => {
    const calendar: CalendarPeriod[] = [
      { theme: "christmas", kind: "fixed", from: "12-24", to: "12-26" },
      { theme: "winter", kind: "fixed", from: "12-10", to: "01-31" },
      { theme: "winter", kind: "fixed", from: "03-01", to: "03-05" },
      { theme: "epiphany", kind: "easter", from: -7, to: 0 },
    ]
    expect(themeOfDay("2026-12-09", calendar)).toBe("default")
    expect(themeOfDay("2026-12-10", calendar)).toBe("winter")
    expect(themeOfDay("2026-12-25", calendar)).toBe("christmas")
    expect(themeOfDay("2027-01-31", calendar)).toBe("winter")
    expect(themeOfDay("2027-02-01", calendar)).toBe("default")
    expect(themeOfDay("2027-03-03", calendar)).toBe("winter")
    // Easter 2027 is on 28 March: the week before it.
    expect(themeOfDay("2027-03-20", calendar)).toBe("default")
    expect(themeOfDay("2027-03-21", calendar)).toBe("epiphany")
    expect(themeOfDay("2027-03-28", calendar)).toBe("epiphany")
    expect(themeOfDay("2027-03-29", calendar)).toBe("default")
    expect(themeOfDay("2027-06-01", [])).toBe("default")
  })

  it("accepts only periods it can hold", () => {
    expect(isCalendarPeriod({ theme: "winter", kind: "fixed", from: "12-28", to: "01-03" })).toBe(true)
    expect(isCalendarPeriod({ theme: "winter", kind: "fixed", from: "02-29", to: "02-29" })).toBe(true)
    expect(isCalendarPeriod({ theme: "winter", kind: "fixed", from: "02-30", to: "03-01" })).toBe(false)
    expect(isCalendarPeriod({ theme: "winter", kind: "fixed", from: "13-01", to: "03-01" })).toBe(false)
    expect(isCalendarPeriod({ theme: "carnival", kind: "easter", from: -59, to: -41 })).toBe(true)
    expect(isCalendarPeriod({ theme: "carnival", kind: "easter", from: 3, to: 1 })).toBe(false)
    expect(isCalendarPeriod({ theme: "carnival", kind: "easter", from: -81, to: 0 })).toBe(false)
    expect(isCalendarPeriod({ theme: "carnival", kind: "easter", from: 1.5, to: 2 })).toBe(false)
    // Not drawn yet, but it may wait in the calendar.
    expect(isCalendarPeriod({ theme: "halloween", kind: "fixed", from: "10-31", to: "10-31" })).toBe(true)
    expect(isCalendarPeriod({ theme: "default", kind: "fixed", from: "10-31", to: "10-31" })).toBe(false)
    expect(isCalendarPeriod({ theme: "nope", kind: "fixed", from: "10-31", to: "10-31" })).toBe(false)
  })

  it("counts days in Milan, not on the machine's clock", () => {
    expect(seasonalTheme(new Date("2026-11-30T22:59:00Z"))).toBe("default")
    expect(seasonalTheme(new Date("2026-11-30T23:00:00Z"))).toBe("christmas")
  })

  it("lists what is coming, one line per run of days", () => {
    expect(upcomingThemes("2026-12-18", DEFAULT_CALENDAR, 62)).toEqual([
      { theme: "christmas", from: "2026-12-18", to: "2026-12-27" },
      { theme: "new-year", from: "2026-12-28", to: "2027-01-03" },
      { theme: "epiphany", from: "2027-01-04", to: "2027-01-08" },
      { theme: "winter", from: "2027-01-09", to: "2027-01-27" },
      { theme: "carnival", from: "2027-01-28", to: "2027-02-11" },
      { theme: "valentine", from: "2027-02-12", to: "2027-02-16" },
      { theme: "winter", from: "2027-02-17", to: "2027-03-20" },
    ])
  })
})
