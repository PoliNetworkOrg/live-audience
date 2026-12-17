import { createContext, useContext } from "react"
import type { ThemeId } from "../../shared/themes.ts"
import { christmasLook } from "./christmas.tsx"
import { defaultLook } from "./default.tsx"
import type { Look } from "./types.ts"

export type { Look, Paint } from "./types.ts"

/** Every theme drawn so far; the others look like the default until they get their file. */
const LOOKS: Partial<Record<ThemeId, Look>> = {
  default: defaultLook,
  christmas: christmasLook,
}

export function lookOf(theme: ThemeId): Look {
  return LOOKS[theme] ?? defaultLook
}

/** The theme the admins picked, given by the audience page (and the admin preview) to everything below. */
export const AudienceTheme = createContext<ThemeId>("default")

export function useLook(): Look {
  return lookOf(useContext(AudienceTheme))
}
