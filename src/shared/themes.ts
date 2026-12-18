/**
 * The looks of the audience page, chosen by the admins in Settings. Shared by the server (which
 * stores the choice) and the client (which draws it), so it stays free of UI code.
 *
 * Add a theme here with `ready: false` to show it as "coming soon" in Settings; flip it to `true`
 * once the audience page can draw it. Never rename an id: it is stored in the database.
 */
export const THEMES = [
  { id: "default", label: { it: "Nessuno", en: "None" }, ready: true },
  // The others in calendar order, from January.
  { id: "new-year", label: { it: "Capodanno", en: "New Year's Eve" }, ready: true },
  { id: "epiphany", label: { it: "Befana", en: "Epiphany" }, ready: true },
  {
    id: "remembrance",
    label: { it: "Giornata della Memoria", en: "Holocaust Remembrance Day" },
    ready: true,
  },
  { id: "winter", label: { it: "Inverno", en: "Winter" }, ready: true },
  { id: "carnival", label: { it: "Carnevale", en: "Carnival" }, ready: true },
  { id: "valentine", label: { it: "San Valentino", en: "Valentine's Day" }, ready: true },
  { id: "womens-day", label: { it: "Festa della donna", en: "Women's Day" }, ready: true },
  { id: "st-patrick", label: { it: "San Patrizio", en: "St Patrick's Day" }, ready: true },
  { id: "fathers-day", label: { it: "Festa del papà", en: "Father's Day" }, ready: true },
  {
    id: "anti-mafia",
    label: { it: "Vittime innocenti delle mafie", en: "Victims of the mafias" },
    ready: true,
  },
  { id: "spring", label: { it: "Primavera", en: "Spring" }, ready: true },
  { id: "april-fools", label: { it: "Pesce d'aprile", en: "April Fools' Day" }, ready: true },
  { id: "easter", label: { it: "Pasqua", en: "Easter" }, ready: true },
  { id: "liberation", label: { it: "Festa della Liberazione", en: "Liberation Day" }, ready: true },
  { id: "labour-day", label: { it: "Festa dei lavoratori", en: "Labour Day" }, ready: true },
  { id: "mothers-day", label: { it: "Festa della mamma", en: "Mother's Day" }, ready: true },
  { id: "republic-day", label: { it: "Festa della Repubblica", en: "Republic Day" }, ready: true },
  { id: "summer", label: { it: "Estate", en: "Summer" }, ready: true },
  { id: "ferragosto", label: { it: "Ferragosto", en: "Ferragosto" }, ready: true },
  { id: "lessons-start", label: { it: "Inizio lezioni", en: "Start of lectures" }, ready: true },
  { id: "autumn", label: { it: "Autunno", en: "Autumn" }, ready: true },
  { id: "halloween", label: { it: "Halloween", en: "Halloween" }, ready: true },
  {
    id: "against-violence",
    label: { it: "Contro la violenza sulle donne", en: "Ending violence against women" },
    ready: true,
  },
  {
    id: "immacolata",
    label: { it: "Sant'Ambrogio e Immacolata", en: "Saint Ambrose and the Immaculate Conception" },
    ready: true,
  },
  { id: "santa-lucia", label: { it: "Santa Lucia", en: "Saint Lucy" }, ready: true },
  { id: "christmas", label: { it: "Natale", en: "Christmas" }, ready: true },
  // Several times a year, on the dates each school sets.
  { id: "graduation", label: { it: "Sessioni di laurea", en: "Graduation sessions" }, ready: true },
] as const

export type ThemeId = (typeof THEMES)[number]["id"]

/** Themes the audience page can draw: the only ones an admin can pick. */
export const READY_THEMES = THEMES.filter((t) => t.ready).map((t) => t.id) as ThemeId[]

export function isReadyTheme(value: unknown): value is ThemeId {
  return typeof value === "string" && (READY_THEMES as string[]).includes(value)
}
