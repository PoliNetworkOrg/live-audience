import type { ComponentType } from "react"
import type { ActivityDefinition } from "./types.ts"

/**
 * The browser half of an activity type: how the admin edits it and how the audience answers it.
 * Results are rendered by the presentations themselves; `Results` is only a quick preview for the
 * admin page, and a JSON dump is shown when a type does not provide one.
 */
export interface ActivityUI<Config = unknown, Response = unknown, Results = unknown, Live = unknown> {
  definition: ActivityDefinition<Config, Response, Results>
  /** Edits the config. Call `onChange` freely: the admin page saves when the user asks to. */
  Editor: ComponentType<{ config: Config; onChange: (config: Config) => void }>
  /**
   * What an audience member sees while the activity is on stage. `response` is their saved answer
   * (or null). When `open` is false answers are locked: show the saved one, read-only.
   * `me` is the signed-in person as the IdP knows them: never ask for their name. `outcome` arrives
   * once a game with a draw is decided (lottery, estimate, quiz, wheel): celebrate or commiserate.
   * `live` is what the definition's `audienceResults` shares of the results, kept up to date (null
   * for types that share nothing): animate it.
   */
  Audience: ComponentType<{
    config: Config
    me: { name: string }
    outcome: AudienceOutcome<Results> | null
    response: Response | null
    open: boolean
    submit: (response: Response) => Promise<void>
    live: Live | null
  }>
  Results?: ComponentType<{ config: Config; results: Results }>
  /** Extra admin controls for types that need more than results, e.g. draws run from the admin page. */
  Admin?: ComponentType<{ activityId: string; config: Config }>
}

/** The decided draw of types whose results carry one, and whether this person won it. */
export type AudienceOutcome<Results> = Results extends { draw: infer Draw }
  ? {
      draw: NonNullable<Draw>
      youWon: boolean
      /** A wheel spun again: this person won one of the spins before. */
      youWonBefore?: boolean
      points: number | null
    }
  : never

export function defineActivityUI<Config, Response, Results, Live = unknown>(
  ui: ActivityUI<Config, Response, Results, Live>,
): ActivityUI<Config, Response, Results, Live> {
  return ui
}

// biome-ignore lint/suspicious/noExplicitAny: the registry holds heterogeneous UIs
export type AnyActivityUI = ActivityUI<any, any, any, any>
