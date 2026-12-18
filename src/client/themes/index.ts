import { createContext, useContext, useEffect, useState } from "react"
import type { ThemeId } from "../../shared/themes.ts"
import { defaultLook } from "./default.tsx"
import type { Look } from "./types.ts"

export type { Look, Paint } from "./types.ts"

/**
 * Every theme drawn so far; the others look like the default until they get their file. Only the
 * default comes with the page: the rest load when picked, so phones download only the theme they
 * show.
 */
const loaded = new Map<ThemeId, Look>([["default", defaultLook]])
const loaders: Partial<Record<ThemeId, () => Promise<Look>>> = {
  christmas: () => import("./christmas.tsx").then((file) => file.christmasLook),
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
  "st-patrick": () => import("./st-patrick.tsx").then((file) => file.stPatrickLook),
  "fathers-day": () => import("./fathers-day.tsx").then((file) => file.fathersDayLook),
  "anti-mafia": () => import("./anti-mafia.tsx").then((file) => file.antiMafiaLook),
  "april-fools": () => import("./april-fools.tsx").then((file) => file.aprilFoolsLook),
  "mothers-day": () => import("./mothers-day.tsx").then((file) => file.mothersDayLook),
  "lessons-start": () => import("./lessons-start.tsx").then((file) => file.lessonsStartLook),
  "against-violence": () => import("./against-violence.tsx").then((file) => file.againstViolenceLook),
  immacolata: () => import("./immacolata.tsx").then((file) => file.immacolataLook),
  graduation: () => import("./graduation.tsx").then((file) => file.graduationLook),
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
