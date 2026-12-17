import { z } from "zod"

/**
 * How phones reveal a drawn number or answer: a marble out of a bag, a magic card out of a deck,
 * or a potion's cloud. "random" picks one per draw, the same on every phone. Stored in the
 * activity's config; activities saved before have none and count as "random".
 */
export const REVEALS = ["random", "bag", "cards", "potion"] as const
export type Reveal = (typeof REVEALS)[number]
export type RevealKind = Exclude<Reveal, "random">

export const revealSchema = z.enum(REVEALS).optional()

/** The reveal a draw made at `drawnAt` plays: "random" turns into the same one everywhere. */
export function revealFor(reveal: Reveal | undefined, drawnAt: number): RevealKind {
  if (reveal && reveal !== "random") return reveal
  const kinds: RevealKind[] = ["bag", "cards", "potion"]
  return kinds[Math.floor(drawnAt / 7) % kinds.length] as RevealKind
}
