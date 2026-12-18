import { describe, expect, it } from "vitest"
import {
  type CalendarPeriod,
  DEFAULT_CALENDAR,
  DEFAULT_GREETINGS,
  easter,
  greetingOfDay,
  isCalendarPeriod,
  isGreeting,
  sameList,
  seasonalTheme,
  themeOfDay,
  upcomingGreetings,
  upcomingThemes,
  weekdayIn,
} from "../src/shared/theme-calendar.ts"

describe("the automatic theme calendar", () => {
  it("knows when Easter is", () => {
    expect(easter(2025)).toBe("2025-04-20")
    expect(easter(2026)).toBe("2026-04-05")
    expect(easter(2027)).toBe("2027-03-28")
    expect(easter(2038)).toBe("2038-04-25")
  })

  it("dresses each feast and season in its theme, until a couple of days after the feast", () => {
    expect(themeOfDay("2026-11-30")).toBe("autumn")
    expect(themeOfDay("2026-12-01")).toBe("christmas")
    expect(themeOfDay("2026-12-27")).toBe("christmas")
    expect(themeOfDay("2026-12-28")).toBe("new-year")
    expect(themeOfDay("2027-01-03")).toBe("new-year")
    expect(themeOfDay("2027-01-04")).toBe("epiphany")
    expect(themeOfDay("2027-01-08")).toBe("epiphany")
    expect(themeOfDay("2027-01-09")).toBe("winter")
    expect(themeOfDay("2027-03-08")).toBe("womens-day")
    expect(themeOfDay("2027-03-20")).toBe("fathers-day")
    expect(themeOfDay("2027-03-14")).toBe("winter")
    // Palm Sunday 2027 is also the day for the victims of the mafias, which keeps its own day.
    expect(themeOfDay("2027-03-21")).toBe("anti-mafia")
    expect(themeOfDay("2027-03-22")).toBe("easter")
    expect(themeOfDay("2027-03-16")).toBe("st-patrick")
    expect(themeOfDay("2027-03-31")).toBe("easter")
    expect(themeOfDay("2027-04-01")).toBe("april-fools")
    expect(themeOfDay("2027-04-02")).toBe("spring")
    // Easter Sunday 2029 is 1 April: Easter keeps it.
    expect(themeOfDay("2029-04-01")).toBe("easter")
    expect(themeOfDay("2027-04-25")).toBe("liberation")
    expect(themeOfDay("2027-04-28")).toBe("liberation")
    expect(themeOfDay("2027-05-01")).toBe("labour-day")
    expect(themeOfDay("2027-06-02")).toBe("republic-day")
    expect(themeOfDay("2027-06-21")).toBe("summer")
    expect(themeOfDay("2027-08-15")).toBe("ferragosto")
    expect(themeOfDay("2027-09-23")).toBe("autumn")
    expect(themeOfDay("2027-10-31")).toBe("halloween")
    expect(themeOfDay("2027-11-02")).toBe("halloween")
    expect(themeOfDay("2027-12-13")).toBe("santa-lucia")
  })

  it("keeps the Giornata della Memoria to its own day", () => {
    expect(themeOfDay("2027-01-26")).toBe("winter")
    expect(themeOfDay("2027-01-27")).toBe("remembrance")
    // Carnival starting the day after, in 2027, does not reach into it.
    expect(themeOfDay("2027-01-28")).toBe("carnival")
  })

  it("gives every day of the year a theme", () => {
    for (const year of [2026, 2027, 2028, 2038]) {
      const days = upcomingThemes(`${year}-01-01`, DEFAULT_CALENDAR, 366)
      expect(
        days.reduce((n, period) => n + (Date.parse(period.to) - Date.parse(period.from)) / 86_400_000 + 1, 0),
      ).toBeGreaterThanOrEqual(366)
    }
  })

  it("keeps Milan's Ambrosian carnival, from giovedì grasso to sabato grasso, moving with Easter", () => {
    // 2026: Easter on 5 April, giovedì grasso 12 February, sabato grasso 21 February (then two days).
    expect(themeOfDay("2026-02-04")).toBe("winter")
    expect(themeOfDay("2026-02-05")).toBe("carnival")
    expect(themeOfDay("2026-02-23")).toBe("carnival")
    // Then the first week of the second semester's lectures, roughly.
    expect(themeOfDay("2026-02-24")).toBe("lessons-start")
    expect(themeOfDay("2026-03-02")).toBe("winter")
    // September's first week of lectures runs to summer's last day: no lone summer day after it.
    expect(themeOfDay("2026-09-14")).toBe("summer")
    expect(themeOfDay("2026-09-22")).toBe("lessons-start")
    expect(themeOfDay("2026-09-23")).toBe("autumn")
    // San Valentino (12 to 16 February) sits above carnival: carnival steps aside for those days.
    expect(themeOfDay("2026-02-11")).toBe("carnival")
    expect(themeOfDay("2026-02-12")).toBe("valentine")
    expect(themeOfDay("2026-02-16")).toBe("valentine")
    expect(themeOfDay("2026-02-17")).toBe("carnival")
    // 2038: Easter on 25 April, the latest: carnival steps aside for the Festa della donna.
    expect(themeOfDay("2038-03-05")).toBe("carnival")
    expect(themeOfDay("2038-03-08")).toBe("womens-day")
    expect(themeOfDay("2038-03-15")).toBe("carnival")
    expect(themeOfDay("2038-03-16")).toBe("st-patrick")
    expect(themeOfDay("2038-03-14")).toBe("carnival")
  })

  it("puts the Liberation above Easter when they meet, and leaves no lone day before 1 May", () => {
    // 2038: Easter on 25 April.
    expect(themeOfDay("2038-04-22")).toBe("easter")
    expect(themeOfDay("2038-04-25")).toBe("liberation")
    expect(themeOfDay("2038-04-28")).toBe("liberation")
    expect(themeOfDay("2038-04-29")).toBe("labour-day")
  })

  it("keeps carnival clear of Epiphany at the earliest Easter", () => {
    // Easter on 22 March 2285: carnival as early as it gets.
    expect(easter(2285)).toBe("2285-03-22")
    expect(themeOfDay("2285-01-08")).toBe("epiphany")
    expect(themeOfDay("2285-01-22")).toBe("carnival")
  })

  it("follows the last run of the calendar to its end", () => {
    expect(upcomingThemes("2026-12-18").at(-1)).toEqual({
      theme: "christmas",
      from: "2027-12-16",
      to: "2027-12-27",
    })
  })

  it("ends the preview of a calendar that never changes", () => {
    expect(upcomingThemes("2026-12-18", [])).toEqual([])
    expect(
      upcomingThemes("2026-12-18", [{ theme: "winter", kind: "fixed", from: "01-01", to: "12-31" }]),
    ).toEqual([{ theme: "winter", from: "2026-12-18", to: "2028-12-17" }])
  })

  it("lists the next twelve calendar months, a leap day included", () => {
    // From 8 March 2027 the twelve months end on 7 March 2028, inside the Festa della donna.
    expect(upcomingThemes("2027-03-08").at(-1)).toEqual({
      theme: "womens-day",
      from: "2028-03-06",
      to: "2028-03-10",
    })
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
    expect(isCalendarPeriod({ theme: "halloween", kind: "fixed", from: "10-31", to: "10-31" })).toBe(true)
    expect(isCalendarPeriod({ theme: "default", kind: "fixed", from: "10-31", to: "10-31" })).toBe(false)
    expect(isCalendarPeriod({ theme: "nope", kind: "fixed", from: "10-31", to: "10-31" })).toBe(false)
  })

  it("counts days in Milan, not on the machine's clock", () => {
    expect(seasonalTheme(new Date("2026-11-30T22:59:00Z"))).toBe("autumn")
    expect(seasonalTheme(new Date("2026-11-30T23:00:00Z"))).toBe("christmas")
  })

  it("lists what is coming, one line per run of days", () => {
    expect(upcomingThemes("2026-12-18", DEFAULT_CALENDAR, 62)).toEqual([
      { theme: "christmas", from: "2026-12-18", to: "2026-12-27" },
      { theme: "new-year", from: "2026-12-28", to: "2027-01-03" },
      { theme: "epiphany", from: "2027-01-04", to: "2027-01-08" },
      { theme: "winter", from: "2027-01-09", to: "2027-01-26" },
      { theme: "remembrance", from: "2027-01-27", to: "2027-01-27" },
      { theme: "carnival", from: "2027-01-28", to: "2027-02-11" },
      { theme: "valentine", from: "2027-02-12", to: "2027-02-16" },
      { theme: "winter", from: "2027-02-17", to: "2027-02-22" },
    ])
  })
})

describe("periods counted from a weekday", () => {
  it("find the nth or the last weekday of a month", () => {
    // The second Sunday of May: Mother's Day.
    expect(weekdayIn({ month: 5, nth: 2, weekday: 0 }, 2026)).toBe("2026-05-10")
    expect(weekdayIn({ month: 5, nth: 2, weekday: 0 }, 2027)).toBe("2027-05-09")
    // 1 May 2022 was a Sunday: it is the first one.
    expect(weekdayIn({ month: 5, nth: 1, weekday: 0 }, 2022)).toBe("2022-05-01")
    expect(weekdayIn({ month: 5, nth: 2, weekday: 0 }, 2022)).toBe("2022-05-08")
    // The last Friday of November 2026, and of a month ending on that weekday.
    expect(weekdayIn({ month: 11, nth: -1, weekday: 5 }, 2026)).toBe("2026-11-27")
    expect(weekdayIn({ month: 7, nth: -1, weekday: 5 }, 2026)).toBe("2026-07-31")
    expect(weekdayIn({ month: 2, nth: -1, weekday: 0 }, 2028)).toBe("2028-02-27")
  })

  it("dress Mother's Day from the Friday before to the Monday after", () => {
    expect(themeOfDay("2026-05-07")).toBe("spring")
    expect(themeOfDay("2026-05-08")).toBe("mothers-day")
    expect(themeOfDay("2026-05-11")).toBe("mothers-day")
    expect(themeOfDay("2026-05-12")).toBe("spring")
    expect(greetingOfDay("2026-05-10")).toBe("Buona festa della mamma!")
    expect(greetingOfDay("2027-05-09")).toBe("Buona festa della mamma!")
  })

  it("reach across New Year when they start near it", () => {
    const calendar: CalendarPeriod[] = [
      { theme: "winter", kind: "weekday", month: 1, nth: 1, weekday: 1, from: -7, to: 0 },
    ]
    // The first Monday of 2027 is 4 January: the week before starts in 2026.
    expect(themeOfDay("2026-12-28", calendar)).toBe("winter")
    expect(themeOfDay("2027-01-04", calendar)).toBe("winter")
    expect(themeOfDay("2027-01-05", calendar)).toBe("default")
  })

  it("tell which ones a calendar can hold", () => {
    const ok = { theme: "mothers-day", kind: "weekday", month: 5, nth: 2, weekday: 0, from: -2, to: 1 }
    expect(isCalendarPeriod(ok)).toBe(true)
    expect(isCalendarPeriod({ ...ok, nth: 5 })).toBe(false)
    expect(isCalendarPeriod({ ...ok, nth: 0 })).toBe(false)
    expect(isCalendarPeriod({ ...ok, weekday: 7 })).toBe(false)
    expect(isCalendarPeriod({ ...ok, month: 13 })).toBe(false)
    expect(isCalendarPeriod({ ...ok, from: -15 })).toBe(false)
    expect(isCalendarPeriod({ ...ok, from: 2, to: 1 })).toBe(false)
  })
})

describe("the feast-day wishes", () => {
  it("wish each feast on its own day, those moving with Easter included", () => {
    expect(greetingOfDay("2026-12-25")).toBe("Buon Natale!")
    expect(greetingOfDay("2026-12-24")).toBeNull()
    expect(greetingOfDay("2027-01-01")).toBe("Buon anno!")
    expect(greetingOfDay("2026-04-05")).toBe("Buona Pasqua!")
    expect(greetingOfDay("2026-04-06")).toBe("Buona Pasquetta!")
    // Sabato grasso of the Ambrosian carnival: Ash Wednesday 18 February 2026, then Saturday.
    expect(greetingOfDay("2026-02-21")).toBe("Buon Carnevale!")
    expect(greetingOfDay("2026-01-27")).toBe("Per non dimenticare")
    expect(greetingOfDay("2026-08-01")).toBeNull()
  })

  it("take the higher wish where two overlap, and none from an empty list", () => {
    const greetings = [
      { text: "Natale!", kind: "fixed" as const, from: "12-25", to: "12-25" },
      { text: "Feste!", kind: "fixed" as const, from: "12-20", to: "01-06" },
    ]
    expect(greetingOfDay("2026-12-25", greetings)).toBe("Natale!")
    expect(greetingOfDay("2027-01-02", greetings)).toBe("Feste!")
    expect(greetingOfDay("2026-12-25", [])).toBeNull()
  })

  it("tell what a list can hold", () => {
    for (const greeting of DEFAULT_GREETINGS) expect(isGreeting(greeting), greeting.text).toBe(true)
    expect(isGreeting({ text: " Ciao", kind: "fixed", from: "01-01", to: "01-01" })).toBe(false)
    expect(isGreeting({ text: "", kind: "fixed", from: "01-01", to: "01-01" })).toBe(false)
    expect(isGreeting({ text: "x".repeat(61), kind: "fixed", from: "01-01", to: "01-01" })).toBe(false)
    expect(isGreeting({ text: "Ciao", kind: "easter", from: 3, to: 1 })).toBe(false)
    expect(isGreeting({ text: "Ciao", theme: "christmas", kind: "fixed", from: "01-01", to: "01-01" })).toBe(
      true,
    )
  })

  it("list the wishes of the next twelve months", () => {
    const next = upcomingGreetings("2026-12-18")
    expect(next[0]).toEqual({ text: "Benvenuto inverno!", from: "2026-12-21", to: "2026-12-21" })
    expect(next[1]).toEqual({ text: "Buon Natale!", from: "2026-12-25", to: "2026-12-25" })
    expect(next.map((run) => run.text)).toContain("Buona Pasqua!")
    expect(next.at(-1)).toEqual({ text: "Buona Santa Lucia!", from: "2027-12-13", to: "2027-12-13" })
    expect(upcomingGreetings("2026-12-18", [])).toEqual([])
  })
})

describe("comparing two lists", () => {
  it("looks at the content and the order of the items, not at the order of their keys", () => {
    expect(sameList([{ a: 1, b: [{ c: 2, d: 3 }] }], [{ b: [{ d: 3, c: 2 }], a: 1 }])).toBe(true)
    expect(sameList([{ a: 1 }, { a: 2 }], [{ a: 2 }, { a: 1 }])).toBe(false)
    expect(sameList([{ a: 1 }], [{ a: "1" }])).toBe(false)
  })
})
