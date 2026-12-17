import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react"

/**
 * The admin speaks Italian by default and English on request. Texts are written next to the code
 * that shows them, in both languages: `t({ it: "Salva", en: "Save" })`. No keys to keep in sync,
 * and a missing translation is a type error.
 */
export type Lang = "it" | "en"
export type Text = Record<Lang, string>

export const LANGS: { id: Lang; label: string }[] = [
  { id: "it", label: "Italiano" },
  { id: "en", label: "English" },
]

const STORAGE_KEY = "live-admin-lang"

function storedLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "it"
  } catch {
    // Storage blocked (private mode, strict settings): Italian.
    return "it"
  }
}

/** The language of the mounted admin, for code outside components (confirm dialogs). */
let activeLang: Lang = storedLang()

/** `tr({ it, en })` outside components; inside them prefer `useT()`, which re-renders on a switch. */
export function tr(text: Text) {
  return text[activeLang]
}

const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({
  lang: "it",
  setLang: () => {},
})

/** Remembers the language in this browser: each admin picks their own. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(storedLang)
  useEffect(() => {
    // Back to the page's own language when leaving the admin.
    const previous = document.documentElement.lang
    document.documentElement.lang = lang
    return () => {
      document.documentElement.lang = previous
    }
  }, [lang])
  const setLang = useCallback((next: Lang) => {
    activeLang = next
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Not remembered, still switched for this visit.
    }
  }, [])
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}

/** `t({ it, en })` gives the text in the admin's language. */
export function useT() {
  const { lang } = useLang()
  return useCallback((text: Text) => text[lang], [lang])
}

/** "1 partecipante", "3 partecipanti": a count with its noun, in both languages. */
export function plural(count: number, one: Text, many: Text): Text {
  const noun = count === 1 ? one : many
  return { it: `${count} ${noun.it}`, en: `${count} ${noun.en}` }
}
