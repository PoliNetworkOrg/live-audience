/**
 * The looks of the audience page, chosen by the admins in Settings. Shared by the server (which
 * stores the choice) and the client (which draws it), so it stays free of UI code.
 *
 * Add a theme here with `ready: false` to show it as "coming soon" in Settings; flip it to `true`
 * once the audience page can draw it. Never rename an id: it is stored in the database.
 */
export const THEMES = [
  { id: "default", label: { it: "Nessuno", en: "None" }, ready: true },
  { id: "christmas", label: { it: "Natale", en: "Christmas" }, ready: true },
  { id: "new-year", label: { it: "Capodanno", en: "New Year's Eve" }, ready: false },
  { id: "winter", label: { it: "Inverno", en: "Winter" }, ready: false },
  { id: "epiphany", label: { it: "Befana", en: "Epiphany" }, ready: false },
  { id: "carnival", label: { it: "Carnevale", en: "Carnival" }, ready: false },
  { id: "valentine", label: { it: "San Valentino", en: "Valentine's Day" }, ready: false },
  { id: "summer", label: { it: "Estate", en: "Summer" }, ready: false },
  { id: "halloween", label: { it: "Halloween", en: "Halloween" }, ready: false },
] as const

export type ThemeId = (typeof THEMES)[number]["id"]

/** Themes the audience page can draw: the only ones an admin can pick. */
export const READY_THEMES = THEMES.filter((t) => t.ready).map((t) => t.id) as ThemeId[]

export function isReadyTheme(value: unknown): value is ThemeId {
  return typeof value === "string" && (READY_THEMES as string[]).includes(value)
}
