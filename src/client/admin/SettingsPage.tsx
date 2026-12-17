import { useEffect, useState } from "react"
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

/** One look for the audience page and its sign-in screen, for everyone, saved on click. */
function ThemeSettings() {
  const t = useT()
  const { lang } = useLang()
  const [theme, setTheme] = useState<ThemeId | null>(null)
  const [saving, setSaving] = useState<ThemeId | null>(null)
  const [error, setError] = useState<Text | null>(null)
  const [attempt, setAttempt] = useState(0)

  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt retries the request
  useEffect(() => {
    let cancelled = false
    setError(null)
    api<{ theme: ThemeId }>("/api/theme")
      .then((data) => !cancelled && setTheme(data.theme))
      .catch(() => !cancelled && setError({ it: "Tema non caricato", en: "Could not load the theme" }))
    return () => {
      cancelled = true
    }
  }, [attempt])

  const choose = async (next: ThemeId) => {
    if (saving || next === theme) return
    setSaving(next)
    setError(null)
    try {
      setTheme(
        (await api<{ theme: ThemeId }>("/api/admin/theme", { method: "PUT", body: { theme: next } })).theme,
      )
    } catch (e) {
      // The server answers in English: say it in the admin's language, its words in brackets.
      const detail = e instanceof Error && e.message ? ` (${e.message})` : ""
      setError({ it: `Tema non salvato${detail}`, en: `Theme not saved${detail}` })
    } finally {
      setSaving(null)
    }
  }

  return (
    <Card className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="flex items-center gap-2 font-headline text-lg text-slate-800 [&>svg]:size-5 [&>svg]:text-sky-700">
          <Icon name="palette" /> {t({ it: "Tema del pubblico", en: "Audience theme" })}
        </h2>
        <p className="max-w-2xl text-sm text-slate-600">
          {t({
            it: "Cambia l'aspetto della pagina del pubblico e della schermata di accesso, per tutti. Si salva subito; i telefoni già aperti si aggiornano entro un minuto.",
            en: "Changes the look of the audience page and its sign-in screen, for everyone. Saved at once; phones already open follow within a minute.",
          })}
        </p>
      </div>
      {error && (
        <p role="alert" className="flex flex-wrap items-center gap-2 text-sm text-rose-600">
          {t(error)}
          {theme === null && (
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
        {THEMES.map((option) => {
          const selected = option.id === theme
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              // Not disabled while saving: that would drop the keyboard focus. `choose` waits instead.
              disabled={!option.ready || theme === null}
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
              <span className="font-medium">{option.label[lang]}</span>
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
    </Card>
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
