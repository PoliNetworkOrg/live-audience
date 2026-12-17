import type { Text } from "../i18n.tsx"

/**
 * What the admin calls each activity type, in both languages. The definitions carry English only
 * (the API key's clients read them); unknown types fall back to their English label.
 */
export const TYPE_TEXT: Record<string, { label: Text; description: Text }> = {
  poll: {
    label: { it: "Sondaggio", en: "Poll" },
    description: {
      it: "Una domanda con risposte fisse: si sceglie una opzione, o fino a N.",
      en: "A question with fixed options. People pick one, or up to N.",
    },
  },
  "word-cloud": {
    label: { it: "Nuvola di parole", en: "Word cloud" },
    description: {
      it: "Parole o frasi brevi libere: più persone ripetono la stessa, più diventa grande.",
      en: "Free words or short phrases. The more people repeat one, the larger it appears.",
    },
  },
  "memory-quiz": {
    label: { it: "Quiz", en: "Memory quiz" },
    description: {
      it: "Risposta libera, a scelta multipla o da ordinare. Vince la prima risposta corretta che arriva.",
      en: "Free text, multiple choice or ordering. The first correct answer received by the server wins.",
    },
  },
  "number-estimate": {
    label: { it: "Indovina il numero", en: "Guess the real number" },
    description: {
      it: "Si stima un numero reale: vince chi si avvicina di più; a pari merito si estrae un vincitore.",
      en: "Guess a real figure. The closest guess wins; ties select one winner randomly.",
    },
  },
  "number-lottery": {
    label: { it: "Lotteria dei numeri", en: "Number lottery" },
    description: {
      it: "Si sceglie un numero da 0 a 100: vince chi è più vicino al numero estratto.",
      en: "Pick a number from 0 to 100. The closest guess to the drawn number wins.",
    },
  },
  wheel: {
    label: { it: "Ruota della fortuna", en: "Wheel of fortune" },
    description: {
      it: "Chi partecipa entra nella ruota dei premi con il nome del proprio account.",
      en: "People join the live prize wheel with the name on their account.",
    },
  },
  "purchase-interest": {
    label: { it: "Interesse all'acquisto", en: "Purchase interest" },
    description: {
      it: "Sì o no; chi dice sì indica un prezzo in euro. I risultati raggruppano i prezzi in fasce da 10 €.",
      en: "Yes or no; people choosing yes enter a price in whole euros. Results group prices in €10 bands.",
    },
  },
  "secret-santa": {
    label: { it: "Secret Santa", en: "Secret Santa" },
    description: {
      it: "Dura giorni, fuori dal palco: ci si iscrive, si riceve una persona da sorprendere e si conferma il regalo.",
      en: "Runs off stage for days: people sign up, receive a person to surprise and confirm their gift.",
    },
  },
}

/** The type's name in the admin's language, or its English label from the server. */
export function typeLabel(type: string, lang: "it" | "en", fallback?: string): string {
  return TYPE_TEXT[type]?.label[lang] ?? fallback ?? type
}

export function typeDescription(type: string, lang: "it" | "en", fallback?: string): string | undefined {
  return TYPE_TEXT[type]?.description[lang] ?? fallback
}

/** The results panel's button that draws or reveals, for the types that have one. */
const DRAW_TEXT: Record<string, Text> = {
  "number-lottery": { it: "Estrai il numero", en: "Draw the number" },
  "memory-quiz": { it: "Rivela la risposta", en: "Reveal the answer" },
  "number-estimate": { it: "Rivela il numero giusto", en: "Reveal the real number" },
  wheel: { it: "Gira la ruota", en: "Spin the wheel" },
}

export function drawLabel(type: string, lang: "it" | "en", fallback?: string): string | undefined {
  return fallback && (DRAW_TEXT[type]?.[lang] ?? fallback)
}
