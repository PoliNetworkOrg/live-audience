import { createContext, useContext } from "react"
import type { ThemeId } from "../../shared/themes.ts"
import { carnivalLook } from "./carnival.tsx"
import { christmasLook } from "./christmas.tsx"
import { defaultLook } from "./default.tsx"
import { epiphanyLook } from "./epiphany.tsx"
import { newYearLook } from "./new-year.tsx"
import type { Look } from "./types.ts"
import { valentineLook } from "./valentine.tsx"
import { winterLook } from "./winter.tsx"

export type { Look, Paint } from "./types.ts"

/** Every theme drawn so far; the others look like the default until they get their file. */
const LOOKS: Partial<Record<ThemeId, Look>> = {
  default: defaultLook,
  christmas: christmasLook,
  "new-year": newYearLook,
  winter: winterLook,
  epiphany: epiphanyLook,
  valentine: valentineLook,
  carnival: carnivalLook,
}

/** Whether the theme has its own look (it may still be a draft, not pickable in Settings). */
export function hasLook(theme: ThemeId) {
  return theme in LOOKS
}

export function lookOf(theme: ThemeId): Look {
  return LOOKS[theme] ?? defaultLook
}

/** The theme the admins picked, given by the audience page (and the admin preview) to everything below. */
export const AudienceTheme = createContext<ThemeId>("default")

export function useLook(): Look {
  return lookOf(useContext(AudienceTheme))
}
