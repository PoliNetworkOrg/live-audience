import { z } from "zod"
import { defineActivity } from "../types.ts"

const configSchema = z.object({ prompt: z.string().trim().min(1).max(300) })
export type WheelConfig = z.infer<typeof configSchema>
/** Joining is the whole answer: the name on the wheel comes from the IdP. */
const responseSchema = z.object({})
export type WheelResponse = z.infer<typeof responseSchema>
/**
 * The spin's outcome, drawn by the server: `index` is the winner's place in `names`. Spun again
 * without a reset, `earlier` lists who won the spins before, oldest first: they can't win again.
 */
export type WheelDraw = {
  winner: { name: string }
  index: number
  drawnAt: number
  earlier?: { name: string; index: number }[]
}
export type WheelResults = {
  prompt: string
  totalParticipants: number
  names: string[]
  draw: WheelDraw | null
}
/** What phones get: enough to draw a wheel and spin it, not the whole list of names. */
export type WheelAudienceResults = {
  total: number
  /** In the order people joined: the latest, and every winner. */
  names: string[]
  winner: string | null
  /** The winner's place in `names` (two people may share a name). */
  winnerAt: number | null
  /** Who won the spins before this one, oldest first. */
  earlier: string[]
}

/** How many names a phone puts on its wheel: more would not be readable. */
export const PHONE_WHEEL_NAMES = 16
/** How long a spin turns, on phones; the slides' own wheel may take its time too. */
export const WHEEL_SPIN_MS = 6500
/** A wheel spins again only once the last spin has stopped, everywhere. */
export const RESPIN_AFTER_MS = WHEEL_SPIN_MS + 1500

/**
 * The names on a phone's wheel: every winner (the latest ones, if there are too many), then the
 * latest to join, kept in the order people joined; and where the winner sits among them.
 */
export function phoneWheel(names: string[], draw: WheelDraw | null) {
  const winners = draw ? [...(draw.earlier ?? []).map(({ index }) => index), draw.index] : []
  const kept = new Set(winners.slice(-PHONE_WHEEL_NAMES))
  for (let index = names.length - 1; index >= 0 && kept.size < PHONE_WHEEL_NAMES; index--) kept.add(index)
  const shown = [...kept].sort((a, b) => a - b)
  return {
    names: shown.map((index) => names[index] as string),
    winnerAt: draw ? shown.indexOf(draw.index) : null,
  }
}

export const wheel = defineActivity<WheelConfig, WheelResponse, WheelResults>({
  type: "wheel",
  label: "Wheel of fortune",
  description: "People join the live prize wheel with the name on their account.",
  configSchema,
  defaultConfig: () => ({ prompt: "Join the wheel for a chance to win" }),
  drawLabel: "Spin the wheel",
  responseSchema: () => responseSchema,
  // The wheel shows the names from the IdP; account ids stay private.
  // Equal names remain separate entries: each signed-in person gets one chance.
  aggregate: (config, responses) => ({
    prompt: config.prompt,
    totalParticipants: responses.length,
    names: responses.map(({ userName }) => userName),
    draw: null,
  }),
  // The latest to join, so people see themselves arrive; winners, once drawn, are always on it.
  audienceResults: ({ names, draw, totalParticipants }): WheelAudienceResults => ({
    total: totalParticipants,
    ...phoneWheel(names, draw),
    winner: draw?.winner.name ?? null,
    earlier: draw?.earlier?.map(({ name }) => name) ?? [],
  }),
})
