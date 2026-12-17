import { createContext, useContext } from "react"
import { XMAS } from "../../activities/secret-santa/decorations.tsx"
import type { ThemeId } from "../../shared/themes.ts"

/**
 * How the phones' animations look in each theme (Admin → Impostazioni). Every animation reads its
 * colours and shapes from here, so a new theme is one more entry in `LOOKS`; themes not drawn yet
 * fall back to the default look.
 */
export interface Look {
  /** Which set of shapes to draw: each animation has a plain and a Christmas version so far. */
  style: "default" | "christmas"
  wheel: {
    /** Segment colours, repeated round the wheel, each with the text colour it takes. */
    segments: { fill: string; text: string }[]
    /** The segment with the person's own name. */
    mine: { fill: string; text: string }
    rim: string
    /** The little lights round the rim, blinking in turn. */
    bulbs: string[]
    pointer: string
  }
  /** Confetti of a win. */
  confetti: string[]
  /** Result bars: CSS backgrounds for this person's choice and for the others. */
  bars: { mine: string; other: string }
  /** Words in the cloud, most repeated first, and the person's own ones. */
  words: { strong: string; weak: string; mine: string }
  /** The leaderboard's podium: the 1st, 2nd and 3rd step (CSS background, number colour), and the crown. */
  podium: { steps: [Step, Step, Step]; crown: string }
}

interface Step {
  fill: string
  text: string
}

const candy = (a: string, b: string) => `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px)`

const DEFAULT: Look = {
  style: "default",
  wheel: {
    segments: [
      { fill: "#1156ae", text: "#ffffff" },
      { fill: "#51a2ff", text: "#0f172a" },
      { fill: "#0069a8", text: "#ffffff" },
      { fill: "#74d4ff", text: "#0f172a" },
      { fill: "#155dfc", text: "#ffffff" },
      { fill: "#00a6f4", text: "#0f172a" },
    ],
    mine: { fill: "#ffb900", text: "#0f172a" },
    rim: "#ffffff",
    bulbs: ["#51a2ff", "#ffffff", "#74d4ff"],
    pointer: "#ffb900",
  },
  confetti: ["#1156ae", "#51a2ff", "#74d4ff", "#0069a8", "#00d492", "#ffb900", "#ffffff"],
  bars: { mine: "#1156ae", other: "rgb(81 162 255 / 0.7)" },
  words: {
    strong: "bg-white/90 text-pn",
    weak: "bg-white/60 text-sky-700",
    mine: "bg-pn text-white shadow-[0_8px_18px_-10px_rgb(17_86_174/0.9)]",
  },
  podium: {
    steps: [
      { fill: "linear-gradient(180deg, #2b7fff, #1156ae)", text: "#ffffff" },
      { fill: "linear-gradient(180deg, #74d4ff, #51a2ff)", text: "#0f172a" },
      { fill: "linear-gradient(180deg, #b8e6fe, #74d4ff)", text: "#0f172a" },
    ],
    crown: "#ffb900",
  },
}

const CHRISTMAS: Look = {
  style: "christmas",
  wheel: {
    segments: [
      { fill: XMAS.red, text: XMAS.white },
      { fill: XMAS.ice, text: XMAS.redDark },
      { fill: XMAS.pine, text: XMAS.white },
      { fill: XMAS.gold, text: XMAS.navy },
    ],
    mine: { fill: XMAS.blue, text: XMAS.white },
    rim: XMAS.pine,
    bulbs: [XMAS.gold, XMAS.red, XMAS.white, XMAS.pineLight],
    pointer: XMAS.gold,
  },
  confetti: [XMAS.red, XMAS.gold, XMAS.pine, XMAS.white, XMAS.pineLight, XMAS.redDark, XMAS.sky],
  bars: { mine: candy(XMAS.pine, XMAS.gold), other: candy(XMAS.red, XMAS.white) },
  words: {
    strong: "xmas-word-red",
    weak: "xmas-word-green",
    mine: "xmas-word-gold",
  },
  podium: {
    steps: [
      { fill: `linear-gradient(180deg, ${XMAS.red}, ${XMAS.redDark})`, text: XMAS.white },
      { fill: `linear-gradient(180deg, ${XMAS.pineLight}, ${XMAS.pine})`, text: XMAS.white },
      { fill: `linear-gradient(180deg, ${XMAS.gold}, ${XMAS.goldDark})`, text: XMAS.navy },
    ],
    crown: XMAS.gold,
  },
}

const LOOKS: Partial<Record<ThemeId, Look>> = { default: DEFAULT, christmas: CHRISTMAS }

/** The theme the admins picked, given by the audience page to everything it shows. */
export const AudienceTheme = createContext<ThemeId>("default")

export function useLook(): Look {
  return LOOKS[useContext(AudienceTheme)] ?? DEFAULT
}
