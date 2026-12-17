import { TYPE_TEXT } from "../admin/activity-types.ts"

/** One activity this person can see now, on one of the stages of their audience. */
export interface ShownActivity {
  activity: {
    id: string
    type: string
    /** The public name; null falls back to its question or prompt. */
    name: string | null
    config: unknown
    membersOnly: boolean
    countsToLeaderboard: boolean
  }
  status: "open" | "closed"
  myResponse: unknown
  outcome: { draw: object; youWon: boolean; points: number | null } | null
}

/**
 * The type's Italian name: the audience page has no language switch and speaks Italian. Unknown
 * types fall back to a generic word rather than to the definitions' English labels.
 */
export function typeLabel(type: string): string {
  return TYPE_TEXT[type]?.label.it ?? "Attività"
}

/** What to call it: its public name, else its question or prompt, else its type. */
export function activityName(shown: Pick<ShownActivity, "activity">): string {
  const config = (shown.activity.config ?? {}) as { question?: unknown; prompt?: unknown }
  for (const candidate of [shown.activity.name, config.question, config.prompt]) {
    if (typeof candidate === "string" && candidate.trim()) return candidate.trim()
  }
  return typeLabel(shown.activity.type)
}
