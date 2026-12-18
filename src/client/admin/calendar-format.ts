import type { Day } from "../../shared/theme-calendar.ts"
import type { Lang } from "../i18n.tsx"

/** Dates in the admin's language, for the automatic calendar and the feast-day wishes. */

export const locale = (lang: Lang) => (lang === "it" ? "it-IT" : "en-GB")

export function formatDay(of: Day, lang: Lang, year: boolean) {
  return new Date(`${of}T12:00:00Z`).toLocaleDateString(locale(lang), {
    day: "numeric",
    month: "long",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  })
}
