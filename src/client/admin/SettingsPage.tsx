import { useEffect, useState } from "react"
import { type Day, upcomingThemes } from "../../shared/theme-calendar.ts"
import { THEMES, type ThemeId } from "../../shared/themes.ts"
import { api } from "../api.ts"
import { LANGS, type Text, useLang, useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, Card, cx, Tag } from "../ui.tsx"
import { PageHeader } from "./AdminLayout.tsx"

export function SettingsPage() {
  const t = useT()
  return (
    <div className="space-y-10">
      <PageHeader kicker="Live admin" title={t({ it: "Impostazioni", en: "Settings" })} />
      <ThemeSettings />
      <LanguageSettings />
    </div>
  )
}

type ThemeChoice = ThemeId | "auto"
/** How often an open Settings page asks the server again (the audience page does the same). */
const THEME_RECHECK_MS = 60_000
type ThemeAnswer = { theme: ThemeId; choice: ThemeChoice; seasonal: ThemeId; today: Day }

/** The choices, automatic first: the time of year's theme, or one theme for good. */
const CHOICES: { id: ThemeChoice; label: Text; ready: boolean }[] = [
  { id: "auto", label: { it: "Automatico", en: "Automatic" }, ready: true },
  ...THEMES.map((option) => ({ id: option.id, label: option.label, ready: option.ready })),
]

/**
 * One look for the audience page and its sign-in screen, for everyone, saved on click: the one of
 * the time of year (automatic), or one picked by hand.
 */
function ThemeSettings() {
  const t = useT()
  const [answer, setAnswer] = useState<ThemeAnswer | null>(null)
  const [saving, setSaving] = useState<ThemeChoice | null>(null)
  const [error, setError] = useState<Text | null>(null)
  const [attempt, setAttempt] = useState(0)
  const choice = answer?.choice ?? null

  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt retries the request
  useEffect(() => {
    let cancelled = false
    setError(null)
    api<ThemeAnswer>("/api/theme")
      .then((data) => !cancelled && setAnswer(data))
      .catch(() => !cancelled && setError({ it: "Tema non caricato", en: "Could not load the theme" }))
    // Asked again every minute, like the phones, so "Ora" and the calendar follow midnight; a failed
    // refresh keeps what is shown.
    const timer = setInterval(() => {
      api<ThemeAnswer>("/api/theme")
        .then((data) => !cancelled && setAnswer(data))
        .catch(() => {})
    }, THEME_RECHECK_MS)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [attempt])

  const choose = async (next: ThemeChoice) => {
    if (saving || next === choice) return
    setSaving(next)
    setError(null)
    try {
      setAnswer(await api<ThemeAnswer>("/api/admin/theme", { method: "PUT", body: { theme: next } }))
    } catch (e) {
      // The server answers in English: say it in the admin's language, its words in brackets.
      const detail = e instanceof Error && e.message ? ` (${e.message})` : ""
      setError({ it: `Tema non salvato${detail}`, en: `Theme not saved${detail}` })
    } finally {
      setSaving(null)
    }
  }

  const label = (id: ThemeId) => THEMES.find((option) => option.id === id)?.label ?? { it: id, en: id }

  return (
    <Card className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="flex items-center gap-2 font-headline text-lg text-slate-800 [&>svg]:size-5 [&>svg]:text-sky-700">
          <Icon name="palette" /> {t({ it: "Tema del pubblico", en: "Audience theme" })}
        </h2>
        <p className="max-w-2xl text-sm text-slate-600">
          {t({
            it: "Cambia l'aspetto della pagina del pubblico e della schermata di accesso, per tutti. In automatico segue il periodo dell'anno (il calendario è qui sotto); scegliendo un tema resta quello finché non torni su Automatico. Si salva subito; i telefoni già aperti si aggiornano entro un minuto.",
            en: "Changes the look of the audience page and its sign-in screen, for everyone. Automatic follows the time of year (see the calendar below); a theme picked here stays until you go back to Automatic. Saved at once; phones already open follow within a minute.",
          })}
        </p>
      </div>
      {error && (
        <p role="alert" className="flex flex-wrap items-center gap-2 text-sm text-rose-600">
          {t(error)}
          {answer === null && (
            <Button variant="ghost" onClick={() => setAttempt((n) => n + 1)}>
              {t({ it: "Riprova", en: "Retry" })}
            </Button>
          )}
        </p>
      )}
      {/* Buttons, not radios: arrow keys move between radios and pick each one on the way, which
          here would switch the theme of every phone at each key press. */}
      <fieldset className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <legend className="sr-only">{t({ it: "Tema del pubblico", en: "Audience theme" })}</legend>
        {CHOICES.map((option) => {
          const selected = option.id === choice
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              // Not disabled while saving: that would drop the keyboard focus. `choose` waits instead.
              disabled={!option.ready || answer === null}
              aria-busy={saving === option.id}
              onClick={() => void choose(option.id)}
              className={cx(
                "flex min-h-20 flex-col items-start justify-between gap-2 rounded-2xl border-[1.5px] px-4 py-3 text-left transition focus-visible:ring-4 focus-visible:ring-blue-400/30 focus-visible:outline-none",
                selected
                  ? "border-pn bg-blue-50 text-pn"
                  : option.ready
                    ? "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                    : "cursor-not-allowed border-dashed border-slate-200 bg-white/50 text-slate-400",
                saving && !selected && "cursor-wait",
              )}
            >
              <span className="font-medium">{t(option.label)}</span>
              {option.id === "default" && (
                <span className="text-xs text-slate-500">
                  {t({ it: "Mai un tema, nemmeno a Natale", en: "Never a theme, not even at Christmas" })}
                </span>
              )}
              {option.id === "auto" && answer && (
                <span className="text-xs text-slate-500">
                  {t({ it: "Ora: ", en: "Now: " })}
                  {t(label(answer.seasonal))}
                </span>
              )}
              {selected ? (
                <Tag tone="blue">
                  <Icon name="check" /> {t({ it: "Attivo", en: "Active" })}
                </Tag>
              ) : saving === option.id ? (
                <span className="text-xs text-slate-500">{t({ it: "Salvataggio…", en: "Saving…" })}</span>
              ) : (
                !option.ready && <span className="text-xs">{t({ it: "In arrivo", en: "Coming soon" })}</span>
              )}
            </button>
          )
        })}
      </fieldset>
      {answer && <ThemeCalendar key={answer.today} today={answer.today} label={label} />}
    </Card>
  )
}

/** The automatic choice's next twelve months: which theme, from when to when. */
function ThemeCalendar({ today, label }: { today: Day; label: (id: ThemeId) => Text }) {
  const t = useT()
  const { lang } = useLang()
  const [periods] = useState(() => upcomingThemes(today))
  const thisYear = periods[0]?.from.slice(0, 4)
  // The year only where it is not this one: "27 dicembre – 1 gennaio 2027".
  const format = (of: Day, end: boolean) =>
    new Date(`${of}T12:00:00Z`).toLocaleDateString(lang === "it" ? "it-IT" : "en-GB", {
      day: "numeric",
      month: "long",
      year: end && of.slice(0, 4) !== thisYear ? "numeric" : undefined,
      timeZone: "UTC",
    })
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-slate-700">
        {t({ it: "Calendario automatico, prossimi 12 mesi", en: "Automatic calendar, next 12 months" })}
      </h3>
      <ul className="grid gap-x-6 gap-y-1 text-sm text-slate-600 sm:grid-cols-2">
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
      </ul>
      <p className="text-xs text-slate-500">
        {t({
          it: "Il Carnevale segue il rito ambrosiano (fino al sabato grasso) e cambia ogni anno con la Pasqua. I temi ancora in arrivo, come Estate e Halloween, entreranno da soli quando saranno pronti; gli altri giorni restano senza tema.",
          en: "Carnival follows Milan's Ambrosian rite (until sabato grasso) and moves each year with Easter. Themes still to come, such as Summer and Halloween, will join by themselves once ready; other days have no theme.",
        })}
      </p>
    </div>
  )
}

/** The admin's own language, remembered in this browser. */
function LanguageSettings() {
  const t = useT()
  const { lang, setLang } = useLang()
  return (
    <Card className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="flex items-center gap-2 font-headline text-lg text-slate-800 [&>svg]:size-5 [&>svg]:text-sky-700">
          <Icon name="languages" /> {t({ it: "Lingua dell'admin", en: "Admin language" })}
        </h2>
        <p className="max-w-2xl text-sm text-slate-600">
          {t({
            it: "Vale solo per te, in questo browser. Il pubblico non cambia lingua.",
            en: "Only for you, in this browser. The audience page keeps its language.",
          })}
        </p>
      </div>
      <fieldset className="inline-flex rounded-full bg-slate-100 p-1">
        <legend className="sr-only">{t({ it: "Lingua dell'admin", en: "Admin language" })}</legend>
        {LANGS.map((option) => (
          <label
            key={option.id}
            className={cx(
              "cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition has-focus-visible:ring-4 has-focus-visible:ring-blue-400/30",
              lang === option.id ? "bg-white text-pn shadow-sm" : "text-slate-600 hover:text-slate-800",
            )}
          >
            <input
              type="radio"
              name="admin-language"
              className="sr-only"
              checked={lang === option.id}
              onChange={() => setLang(option.id)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
    </Card>
  )
}
