import { z } from "zod"

/**
 * How phones reveal a drawn number or answer: something that opens, cracks, spins or bursts and
 * lets the value out (a marble out of a bag, a magic card, a treasure chest…). "random" picks one
 * per draw, the same on every phone. Stored in the activity's config: append new kinds, never
 * rename one. Activities saved before have none and count as "random".
 */
export const REVEALS = [
  "random",
  "bag",
  "cards",
  "potion",
  "envelope",
  "chest",
  "capsule",
  "slot",
  "scratch",
  "crystal",
  "rocket",
  "cookie",
] as const
export type Reveal = (typeof REVEALS)[number]
export type RevealKind = Exclude<Reveal, "random">

export const REVEAL_KINDS = REVEALS.filter((reveal): reveal is RevealKind => reveal !== "random")

export const revealSchema = z.enum(REVEALS).optional()

/**
 * The reveal a draw made at `drawnAt` plays: "random" turns into the same one everywhere, picked
 * among `kinds` (every phone passes the same: they share the theme).
 */
export function revealFor(
  reveal: Reveal | undefined,
  drawnAt: number,
  kinds: readonly RevealKind[] = REVEAL_KINDS,
): RevealKind {
  if (reveal && reveal !== "random") return reveal
  return kinds[Math.floor(drawnAt / 7) % kinds.length] as RevealKind
}
