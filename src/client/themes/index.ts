import { createContext, useContext, useEffect, useState } from "react"
import type { ThemeId } from "../../shared/themes.ts"
import { christmasLook } from "./christmas.tsx"
import { defaultLook } from "./default.tsx"
import type { Look } from "./types.ts"

export type { Look, Paint } from "./types.ts"

/**
 * Every theme drawn so far; the others look like the default until they get their file. Only the
 * default and Christmas (whose drawings the Secret Santa page shares) come with the page: the
 * rest load when picked, so phones download only the theme they show.
 */
const loaded = new Map<ThemeId, Look>([
  ["default", defaultLook],
  ["christmas", christmasLook],
])
const loaders: Partial<Record<ThemeId, () => Promise<Look>>> = {
  "new-year": () => import("./new-year.tsx").then((file) => file.newYearLook),
  winter: () => import("./winter.tsx").then((file) => file.winterLook),
  epiphany: () => import("./epiphany.tsx").then((file) => file.epiphanyLook),
  valentine: () => import("./valentine.tsx").then((file) => file.valentineLook),
  carnival: () => import("./carnival.tsx").then((file) => file.carnivalLook),
  remembrance: () => import("./remembrance.tsx").then((file) => file.remembranceLook),
  "womens-day": () => import("./womens-day.tsx").then((file) => file.womensDayLook),
  spring: () => import("./spring.tsx").then((file) => file.springLook),
  easter: () => import("./easter.tsx").then((file) => file.easterLook),
  liberation: () => import("./liberation.tsx").then((file) => file.liberationLook),
  "labour-day": () => import("./labour-day.tsx").then((file) => file.labourDayLook),
  "republic-day": () => import("./republic-day.tsx").then((file) => file.republicDayLook),
  summer: () => import("./summer.tsx").then((file) => file.summerLook),
  ferragosto: () => import("./ferragosto.tsx").then((file) => file.ferragostoLook),
  autumn: () => import("./autumn.tsx").then((file) => file.autumnLook),
  halloween: () => import("./halloween.tsx").then((file) => file.halloweenLook),
  "santa-lucia": () => import("./santa-lucia.tsx").then((file) => file.santaLuciaLook),
}

/** Whether the theme has its own look (it may still be a draft, not pickable in Settings). */
export function hasLook(theme: ThemeId) {
  return loaded.has(theme) || theme in loaders
}

/** The look of `theme`: the default one while its file loads (or if it has none). */
export function useThemeLook(theme: ThemeId): Look {
  const [, setReady] = useState<ThemeId | null>(null)
  useEffect(() => {
    const load = loaders[theme]
    if (loaded.has(theme) || !load) return
    let current = true
    load()
      .then((look) => {
        loaded.set(theme, look)
        if (current) setReady(theme)
      })
      // A failed download (offline) leaves the default look: the page still works.
      .catch(() => {})
    return () => {
      current = false
    }
  }, [theme])
  return loaded.get(theme) ?? defaultLook
}

/** The look of the theme the admins picked, given by the audience page (and the admin preview). */
export const AudienceLook = createContext<Look>(defaultLook)

export function useLook(): Look {
  return useContext(AudienceLook)
}
