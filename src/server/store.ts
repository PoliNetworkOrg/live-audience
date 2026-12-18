import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto"
import { EventEmitter } from "node:events"
import {
  isCorrect,
  type MemoryQuizConfig,
  type MemoryQuizDraw,
  type MemoryQuizResponse,
  memoryQuiz,
  quizScoring,
} from "../activities/memory-quiz/definition.ts"
import {
  estimateAccuracy,
  type NumberEstimateDraw,
  type NumberEstimateResponse,
  numberEstimate,
} from "../activities/number-estimate/definition.ts"
import {
  closestEntries,
  type NumberLotteryDraw,
  type NumberLotteryResponse,
  numberLottery,
} from "../activities/number-lottery/definition.ts"
import { getActivityDefinition } from "../activities/registry.ts"
import { scorePoints } from "../activities/scoring.ts"
import {
  buildCycle,
  confirmationClosesAt,
  drawDueAt,
  revealDueAt,
  type SecretSantaConfig,
  type SecretSantaDraw,
  type SecretSantaEntry,
  type SecretSantaGadgetDraw,
  type SecretSantaView,
  secretSanta,
  signupsOpenAt,
  withdrawFromCycle,
} from "../activities/secret-santa/definition.ts"
import type { StoredResponse } from "../activities/types.ts"
import { RESPIN_AFTER_MS, type WheelDraw, wheel } from "../activities/wheel/definition.ts"
import {
  type CalendarPeriod,
  DEFAULT_CALENDAR,
  DEFAULT_GREETINGS,
  type Greeting,
  isCalendarPeriod,
  isGreeting,
  seasonalTheme,
} from "../shared/theme-calendar.ts"
import { isReadyTheme, type ThemeId } from "../shared/themes.ts"
import type { Database } from "./db.ts"

/** An unreleased draft should never start in the final grace period. */
function draftMissedConfirmationWindow(config: SecretSantaConfig, now: number) {
  return Boolean(config.confirmationDueAt) && now >= Date.parse(config.confirmationDueAt)
}

export interface Activity {
  id: string
  slug: string
  type: string
  title: string
  config: unknown
  /** The presentation it belongs to, whose leaderboard its points count towards. */
  presentationId: string | null
  /** Only Soci (and admins) may answer. Otherwise anyone signed in with a PoliNetwork account may. */
  membersOnly: boolean
  /**
   * Secret Santa only (everything else reaches people through a stage's audience): with this or
   * `audienceEmails`, only people who took part in this other activity or whose email is listed see
   * it. Neither: everybody sees it.
   */
  audienceActivityId: string | null
  /** Emails that may see it too, lower case. Personal data: never leaves through the API key. */
  audienceEmails: string[]
  /** What phones call it on cards; null: its question or prompt. The title stays for admins. */
  publicName: string | null
  /** Whether its points add up to the presentation's leaderboard. */
  countsToLeaderboard: boolean
  /** When it was archived: off every list and picker, never on stage. Null: in use. */
  archivedAt: number | null
  createdAt: number
  updatedAt: number
}

/**
 * How a group runs: "presentation", from slides through the API, with its leaderboard between
 * activities; "live", from the admin page, straight to the phones.
 */
export type GroupMode = "presentation" | "live"
export const GROUP_MODES: readonly GroupMode[] = ["presentation", "live"]

/** A group of activities (a "presentation" in the API), with one leaderboard. */
export interface Presentation {
  id: string
  slug: string
  title: string
  mode: GroupMode
  /** Archived with all its activities; null: in use. */
  archivedAt: number | null
  createdAt: number
}

export interface LeaderboardEntry {
  rank: number
  name: string
  points: number
}

/** The leaderboard as one audience member sees it between activities. */
export interface AudienceLeaderboard {
  title: string
  top: LeaderboardEntry[]
  me: { rank: number; points: number } | null
  players: number
}

export type StageStatus = "open" | "closed"

/** The audience page's look, a global setting. */
export type Theme = ThemeId
/** A theme picked by the admins, or "auto": the one of the time of year. */
export type ThemeChoice = ThemeId | "auto"

/**
 * The main stage as presentations know it, with the presentation running now. Its fields are the
 * main stage's; `presentationId` is global.
 */
export interface Stage {
  activityId: string | null
  status: StageStatus
  changedAt: number
  /**
   * The presentation running now, whose leaderboard the audience sees. It follows the activities
   * put on the main stage (other stages leave it be) and stays when the stage is cleared.
   */
  presentationId: string | null
}

/** The main stage: always there, for everybody, the one `/api/v1/stage` drives. */
export const MAIN_STAGE = "main"

/** Who sees a stage. "members": Soci and admins. "people": the participants of an activity and/or some emails. */
export type StageAudience =
  | { kind: "everyone" }
  | { kind: "members" }
  | { kind: "people"; activityId: string | null; emails: string[] }

export const STAGE_AUDIENCES = ["everyone", "members", "people"] as const

/**
 * A named stage: its own audience and at most one activity, open or closed. Whoever matches
 * several sees the first one, in `position` order, with something on it; the others too, a tap away.
 */
export interface NamedStage {
  id: string
  name: string
  position: number
  audience: StageAudience
  activityId: string | null
  status: StageStatus
  changedAt: number
  createdAt: number
}

/** Whom an audience is matched against. */
export interface Viewer {
  id: string
  email?: string
  emailVerified?: boolean
  canParticipate?: boolean
  isAdmin?: boolean
}

/** What audience members receive: the activity on stage, stripped down to what they need. */
export interface AudienceStage {
  status: StageStatus
  changedAt: number
  activity: AudienceActivity | null
}

/** An activity as phones receive it: stripped down to what they need. */
export interface AudienceActivity {
  id: string
  type: string
  /** The public name, null to fall back to its question or prompt. */
  name: string | null
  config: unknown
  membersOnly: boolean
  countsToLeaderboard: boolean
}

/** How many people have the audience page open, and how many answered what is on stage. */
export interface AudienceCounts {
  connected: number
  /** Answers to the activity on stage, 0 when nothing is. */
  answered: number
  /** The slug of the activity on stage, which `answered` counts. */
  activity: string | null
}

/**
 * Draws are saved with the winner's account id so phones can tell people they won. The id never
 * leaves the server: results only carry `publicDraw(...)`.
 */
type SavedDraw<Draw> = Draw & { winnerUserId?: string | null }
type SavedWheelDraw = SavedDraw<WheelDraw>
/**
 * Who won a wheel's earlier spins, so they can't win again, saved apart from the draw under
 * `wheel-winners:` so that no release, older ones included, can send their ids out with it. Valid
 * only for the spin whose `drawnAt` it names: a reset and a new first spin leave it behind.
 */
interface WheelEarlierWinners {
  drawnAt: number
  userIds: string[]
}
type AnySavedDraw =
  | SavedDraw<NumberLotteryDraw>
  | SavedDraw<NumberEstimateDraw>
  | SavedDraw<MemoryQuizDraw>
  | SavedWheelDraw

/** The types decided by a draw, whose outcome phones show. */
const DRAWN_TYPES = [numberLottery.type, numberEstimate.type, memoryQuiz.type, wheel.type]

/** What one audience member learns once a game is decided. */
export interface AudienceOutcome {
  draw: unknown
  youWon: boolean
  /** A wheel spun again: this person won one of the spins before. */
  youWonBefore?: boolean
  /** What this person scored in the activity, or null if they did not take part. */
  points: number | null
}

/** One draw email to send: who to, and what the template needs. Never the name of their match. */
export interface SecretSantaMail {
  activityId: string
  userId: string
  to: string
  name: string
  exchange: string
  budget: string
  drawnAt: number
}

/** Someone withdrew after the draw: whoever was giving them a gift must hear about it. */
interface SecretSantaReassignNotice {
  giverId: string
  withdrawnName: string
  at: number
  reason?: "withdrawn" | "unconfirmed" | "admin"
}

/** "Your person withdrew" email: who to, who left, and whether there is a new match to open. */
export interface SecretSantaReassignMail {
  activityId: string
  userId: string
  to: string
  name: string
  withdrawnName: string
  hasNewMatch: boolean
  at: number
  reason?: "withdrawn" | "unconfirmed" | "admin"
}

interface SantaWarning {
  deadline: string
  sentAt: number | null
}
interface SantaRemoval {
  closesAt: number
  at: number
  name: string
  email?: string
  deadline: string
  sentAt: number | null
}
type SantaLeaveReason = "withdrawn" | "unconfirmed" | "admin"
/** Someone who left the cycle, kept so the organizers can readmit them with their letter. */
interface SantaArchived {
  name: string
  email?: string
  entry: SecretSantaEntry
  reason: SantaLeaveReason
  at: number
}
export interface SecretSantaStatusMail {
  activityId: string
  userId: string
  to: string
  name: string
  kind: "confirmation-reminder" | "removed"
  deadline: string
  closesAt: number
}

export interface SantaAdminActor {
  id: string
  name: string
}
interface SantaAdminChange {
  userId: string
  name: string
  field: string
  before: string | null
  after: string | null
}

export interface StoreEvents {
  stage: [Stage]
  /** Responses, config or the activity itself changed: results must be recomputed. */
  results: [activityId: string]
  /** Points in this presentation changed. */
  leaderboard: [presentationId: string]
  /** Someone opened or closed the audience page. */
  presence: []
  /** A stage changed: what is on it, its status, its audience, name or order, or it came or went. */
  stages: []
  /**
   * Someone joined or left an activity whose participants alone see a stage with something on it:
   * who sees it may have changed. Checked once per change, not once per connected phone.
   */
  visibility: []
  /**
   * A decided game was decided again (a wheel spun again) with nothing else changing on its stage:
   * phones showing it fetch their outcome anew.
   */
  outcome: [activityId: string]
}

interface ActivityRow {
  id: string
  slug: string
  type: string
  title: string
  config: string
  presentation_id: string | null
  members_only: number
  audience_activity_id: string | null
  audience_emails: string
  public_name: string | null
  counts_to_leaderboard: number
  archived_at: number | null
  created_at: number
  updated_at: number
}

interface ScoreRow {
  userId: string
  userName: string
  points: number
}

export class StoreError extends Error {
  readonly status: 400 | 404 | 409
  readonly details: unknown
  constructor(status: 400 | 404 | 409, message: string, details?: unknown) {
    super(message)
    this.status = status
    this.details = details
  }
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export class Store {
  readonly events = new EventEmitter<StoreEvents>()
  private readonly db: Database
  /** Open audience pages per account: several tabs of one person count once. */
  private readonly present = new Map<string, number>()

  /** What phones see of each activity's results, computed once per change for every phone. */
  private readonly audienceResultsCache = new Map<string, unknown>()

  constructor(db: Database) {
    this.db = db
    // Every SSE connection adds listeners; the default cap of 10 would only produce warnings.
    this.events.setMaxListeners(0)
    this.events.on("results", (activityId) => {
      this.audienceResultsCache.delete(`${activityId}:open`)
      this.audienceResultsCache.delete(`${activityId}:closed`)
      if (this.events.listenerCount("visibility") > 0 && this.isShownAudienceSource(activityId))
        this.events.emit("visibility")
    })
  }

  // ---- activities ------------------------------------------------------------------------

  listActivities(): Activity[] {
    const rows = this.db.prepare("SELECT * FROM activities ORDER BY created_at DESC").all()
    return (rows as unknown as ActivityRow[]).map(toActivity)
  }

  /** How many answered each of `ids`; those nobody answered are missing. */
  answerCountsFor(ids: string[]): Map<string, number> {
    if (ids.length === 0) return new Map()
    const rows = this.db
      .prepare(
        `SELECT activity_id, COUNT(*) AS answers FROM responses WHERE activity_id IN (${ids.map(() => "?").join(", ")}) GROUP BY activity_id`,
      )
      .all(...ids) as { activity_id: string; answers: number }[]
    return new Map(rows.map((row) => [row.activity_id, row.answers]))
  }

  /** How many people answered each activity; activities nobody answered are missing. */
  answerCounts(): Map<string, number> {
    const rows = this.db
      .prepare("SELECT activity_id, COUNT(*) AS answers FROM responses GROUP BY activity_id")
      .all() as { activity_id: string; answers: number }[]
    return new Map(rows.map((row) => [row.activity_id, row.answers]))
  }

  /** Looks an activity up by id or slug, so the API can use readable slugs. */
  getActivity(idOrSlug: string): Activity | undefined {
    const row = this.db.prepare("SELECT * FROM activities WHERE id = ? OR slug = ?").get(idOrSlug, idOrSlug)
    return row ? toActivity(row as unknown as ActivityRow) : undefined
  }

  requireActivity(idOrSlug: string): Activity {
    const activity = this.getActivity(idOrSlug)
    if (!activity) throw new StoreError(404, `No activity "${idOrSlug}"`)
    return activity
  }

  /**
   * Whether `user` may see `activity`: everybody when unrestricted, otherwise who took part in its
   * audience activity or has one of its emails.
   */
  canSee(activity: Activity, user: { id: string; email?: string; emailVerified?: boolean }): boolean {
    if (!isRestricted(activity)) return true
    if (
      user.email &&
      user.emailVerified === true &&
      activity.audienceEmails.includes(normalizeEmail(user.email))
    )
      return true
    if (activity.audienceActivityId === null) return false
    return Boolean(
      this.db
        .prepare("SELECT 1 FROM responses WHERE activity_id = ? AND user_id = ?")
        .get(activity.audienceActivityId, user.id),
    )
  }

  /** The activity whose participants alone may see activity `id`, checked. */
  private audienceSource(id: string, idOrSlug: string | null | undefined): string | null {
    if (!idOrSlug) return null
    const source = this.requireActivity(idOrSlug)
    if (source.id === id)
      throw new StoreError(400, "An activity cannot be restricted to its own participants")
    return source.id
  }

  createActivity(input: {
    type: string
    title: string
    slug: string
    presentationId?: string | null
    membersOnly?: boolean
    audienceActivityId?: string | null
    audienceEmails?: string[]
    publicName?: string | null
    countsToLeaderboard?: boolean
  }): Activity {
    const definition = getActivityDefinition(input.type)
    if (!definition) throw new StoreError(400, `Unknown activity type "${input.type}"`)
    this.assertSlugFree(input.slug)
    const now = Date.now()
    const id = randomUUID()
    const activity: Activity = {
      id,
      slug: input.slug,
      type: input.type,
      title: input.title,
      config: definition.defaultConfig(),
      presentationId: input.presentationId ? this.requireOpenGroup(input.presentationId).id : null,
      membersOnly: input.membersOnly ?? false,
      audienceActivityId: this.audienceSource(id, input.audienceActivityId),
      audienceEmails: normalizeEmails(input.audienceEmails ?? []),
      publicName: normalizeName(input.publicName),
      countsToLeaderboard: input.countsToLeaderboard ?? true,
      ...offStageFields(input.type),
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
    }
    assertOwnAudience(activity.type, null, activity)
    this.db
      .prepare(
        "INSERT INTO activities (id, slug, type, title, config, presentation_id, members_only, audience_activity_id, audience_emails, public_name, counts_to_leaderboard, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        activity.id,
        activity.slug,
        activity.type,
        activity.title,
        JSON.stringify(activity.config),
        activity.presentationId,
        activity.membersOnly ? 1 : 0,
        activity.audienceActivityId,
        JSON.stringify(activity.audienceEmails),
        activity.publicName,
        activity.countsToLeaderboard ? 1 : 0,
        now,
        now,
      )
    return activity
  }

  updateActivity(
    id: string,
    patch: {
      type?: string
      title?: string
      slug?: string
      config?: unknown
      presentationId?: string | null
      membersOnly?: boolean
      audienceActivityId?: string | null
      audienceEmails?: string[]
      publicName?: string | null
      countsToLeaderboard?: boolean
    },
  ): Activity {
    const activity = this.requireActivity(id)
    const typeChanged = patch.type !== undefined && patch.type !== activity.type
    if (typeChanged && this.stageShowing(activity.id)) {
      throw new StoreError(409, "Take this activity off stage before changing its type")
    }
    // Answers and draws of the old type would not fit the new one.
    if (
      typeChanged &&
      (this.listResponses(activity.id).length ||
        this.getSetting(`number-draw:${activity.id}`) ||
        this.getSetting(`quiz-draw:${activity.id}`) ||
        this.getSetting(`wheel-draw:${activity.id}`))
    ) {
      throw new StoreError(409, "Reset the answers before changing the activity type")
    }
    // The admin page sends the config along with every save, e.g. of the toggles: only edits count.
    // The reveal animation changes nothing about the game: it can be picked at any time.
    const configChanged =
      patch.config !== undefined &&
      JSON.stringify(gameRules(patch.config)) !== JSON.stringify(gameRules(activity.config))
    if (configChanged && activity.type === memoryQuiz.type && this.getSetting(`quiz-draw:${activity.id}`)) {
      throw new StoreError(409, "Reset this quiz before editing its question or answers")
    }
    if (
      configChanged &&
      activity.type === numberEstimate.type &&
      (this.listResponses(activity.id).length || this.getSetting(`number-draw:${activity.id}`))
    ) {
      throw new StoreError(409, "Reset this estimate before editing its question or target")
    }
    const type = patch.type ?? activity.type
    const definition = getActivityDefinition(type)
    if (!definition) throw new StoreError(400, `Unknown activity type "${type}"`)
    // Without a config, a new type starts from its default one.
    let config = typeChanged ? definition.defaultConfig() : activity.config
    if (patch.config !== undefined) {
      const parsed = definition.configSchema.safeParse(patch.config)
      if (!parsed.success) throw new StoreError(400, "Invalid configuration", parsed.error.issues)
      config = parsed.data
    }
    if (patch.slug !== undefined && patch.slug !== activity.slug) this.assertSlugFree(patch.slug)
    const presentationId =
      patch.presentationId === undefined
        ? activity.presentationId
        : patch.presentationId === activity.presentationId
          ? activity.presentationId
          : patch.presentationId && this.requireOpenGroup(patch.presentationId).id
    const updated: Activity = {
      ...activity,
      type,
      title: patch.title ?? activity.title,
      slug: patch.slug ?? activity.slug,
      config,
      presentationId,
      membersOnly: patch.membersOnly ?? activity.membersOnly,
      // Unchanged stays as is, even once that activity is deleted: the rest can still be saved.
      audienceActivityId:
        patch.audienceActivityId === undefined || patch.audienceActivityId === activity.audienceActivityId
          ? activity.audienceActivityId
          : this.audienceSource(activity.id, patch.audienceActivityId),
      audienceEmails:
        patch.audienceEmails === undefined ? activity.audienceEmails : normalizeEmails(patch.audienceEmails),
      publicName: patch.publicName === undefined ? activity.publicName : normalizeName(patch.publicName),
      countsToLeaderboard: patch.countsToLeaderboard ?? activity.countsToLeaderboard,
      ...offStageFields(type),
      updatedAt: Date.now(),
    }
    assertOwnAudience(type, activity, updated)
    this.db
      .prepare(
        "UPDATE activities SET type = ?, title = ?, slug = ?, config = ?, presentation_id = ?, members_only = ?, audience_activity_id = ?, audience_emails = ?, public_name = ?, counts_to_leaderboard = ?, updated_at = ? WHERE id = ?",
      )
      .run(
        updated.type,
        updated.title,
        updated.slug,
        JSON.stringify(updated.config),
        updated.presentationId,
        updated.membersOnly ? 1 : 0,
        updated.audienceActivityId,
        JSON.stringify(updated.audienceEmails),
        updated.publicName,
        updated.countsToLeaderboard ? 1 : 0,
        updated.updatedAt,
        updated.id,
      )
    // Results first, which empties the phones' cache: the stage update then reads the new ones.
    this.events.emit("results", updated.id)
    this.announceStageOf(updated.id)
    // Its points move with it, or leave the leaderboard.
    if (updated.presentationId !== activity.presentationId) {
      if (activity.presentationId) this.events.emit("leaderboard", activity.presentationId)
      if (updated.presentationId) this.events.emit("leaderboard", updated.presentationId)
    } else if (updated.presentationId && updated.countsToLeaderboard !== activity.countsToLeaderboard) {
      this.events.emit("leaderboard", updated.presentationId)
    }
    return updated
  }

  /**
   * Whether the activity is archived, by itself or with its group: it stays off lists and pickers,
   * and cannot go on a stage until restored.
   */
  isArchived(activity: Activity): boolean {
    if (activity.archivedAt !== null) return true
    const group = activity.presentationId ? this.getPresentation(activity.presentationId) : undefined
    return Boolean(group?.archivedAt)
  }

  /** A group activities may join: an archived one would hide them while on stage. */
  private requireOpenGroup(idOrSlug: string): Presentation {
    const group = this.requirePresentation(idOrSlug)
    if (group.archivedAt !== null)
      throw new StoreError(409, `"${group.title}" is archived: restore it before adding activities to it`)
    return group
  }

  private assertNotArchived(activity: Activity) {
    if (this.isArchived(activity))
      throw new StoreError(409, `"${activity.title}" is archived: restore it before using it`)
  }

  /** Archives an activity (or restores it with false). Archiving takes it off its stage. */
  setActivityArchived(idOrSlug: string, archived: boolean): Activity {
    const activity = this.requireActivity(idOrSlug)
    if (archived) this.takeOffStages([activity.id])
    const archivedAt = archived ? (activity.archivedAt ?? Date.now()) : null
    this.db.prepare("UPDATE activities SET archived_at = ? WHERE id = ?").run(archivedAt, activity.id)
    return this.requireActivity(activity.id)
  }

  /** Clears every stage that shows one of `ids`. */
  private takeOffStages(ids: string[]) {
    for (const id of ids) {
      const stage = this.stageShowing(id)
      if (stage) this.clearStageOn(stage.id)
    }
  }

  deleteActivity(id: string): void {
    const activity = this.requireActivity(id)
    // A stage reserved to its participants is now hidden from them: phones must hear about it.
    const wasSource = this.isShownAudienceSource(activity.id)
    this.takeOffStages([activity.id])
    this.db.prepare("DELETE FROM activities WHERE id = ?").run(activity.id)
    this.clearRound(activity.id)
    this.audienceResultsCache.delete(`${activity.id}:open`)
    this.audienceResultsCache.delete(`${activity.id}:closed`)
    this.deleteSecretSantaDraws(activity.id)
    if (activity.presentationId) this.events.emit("leaderboard", activity.presentationId)
    if (wasSource) this.events.emit("stages")
  }

  /** Forgets how a round went: its draw, when it opened. Scores and answers are separate. */
  private clearRound(activityId: string) {
    for (const key of [
      `number-draw:${activityId}`,
      `quiz-draw:${activityId}`,
      `wheel-draw:${activityId}`,
      `wheel-winners:${activityId}`,
      `opened-at:${activityId}`,
    ])
      this.db.prepare("DELETE FROM settings WHERE key = ?").run(key)
  }

  private assertSlugFree(slug: string) {
    if (!SLUG_PATTERN.test(slug)) throw new StoreError(400, "Slugs use lowercase letters, digits and dashes")
    if (this.getActivity(slug)) throw new StoreError(409, `The slug "${slug}" is already taken`)
  }

  // ---- presentations -------------------------------------------------------------------------

  listPresentations(): Presentation[] {
    const rows = this.db.prepare("SELECT * FROM presentations ORDER BY created_at DESC").all()
    return (rows as unknown as PresentationRow[]).map(toPresentation)
  }

  getPresentation(idOrSlug: string): Presentation | undefined {
    const row = this.db
      .prepare("SELECT * FROM presentations WHERE id = ? OR slug = ?")
      .get(idOrSlug, idOrSlug)
    return row ? toPresentation(row as unknown as PresentationRow) : undefined
  }

  requirePresentation(idOrSlug: string): Presentation {
    const presentation = this.getPresentation(idOrSlug)
    if (!presentation) throw new StoreError(404, `No presentation "${idOrSlug}"`)
    return presentation
  }

  createPresentation(input: { title: string; slug: string; mode?: GroupMode }): Presentation {
    this.assertPresentationSlugFree(input.slug)
    const presentation: Presentation = {
      id: randomUUID(),
      title: input.title,
      slug: input.slug,
      mode: input.mode ?? "presentation",
      archivedAt: null,
      createdAt: Date.now(),
    }
    this.db
      .prepare("INSERT INTO presentations (id, slug, title, mode, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(presentation.id, presentation.slug, presentation.title, presentation.mode, presentation.createdAt)
    return presentation
  }

  updatePresentation(
    idOrSlug: string,
    patch: { title?: string; slug?: string; mode?: GroupMode },
  ): Presentation {
    const presentation = this.requirePresentation(idOrSlug)
    if (patch.slug !== undefined && patch.slug !== presentation.slug)
      this.assertPresentationSlugFree(patch.slug)
    const updated = {
      ...presentation,
      title: patch.title ?? presentation.title,
      slug: patch.slug ?? presentation.slug,
      mode: patch.mode ?? presentation.mode,
    }
    this.db
      .prepare("UPDATE presentations SET title = ?, slug = ?, mode = ? WHERE id = ?")
      .run(updated.title, updated.slug, updated.mode, updated.id)
    // A live group is never the running presentation: its leaderboard is not shown between activities.
    if (this.getStage().presentationId === updated.id) {
      if (updated.mode === "live") this.setStagePresentation(null)
      else this.events.emit("stage", this.getStage())
    }
    this.events.emit("leaderboard", updated.id)
    return updated
  }

  /**
   * Deletes an empty group and its points. Every activity belongs to a group, so one that still
   * has activities is refused: move or delete them first, or archive the group instead.
   */
  deletePresentation(idOrSlug: string): void {
    const presentation = this.requirePresentation(idOrSlug)
    const count = this.groupActivityIds(presentation.id).length
    if (count > 0)
      throw new StoreError(
        409,
        `"${presentation.title}" still has ${count} ${count === 1 ? "activity" : "activities"}: move or delete them, or archive the group`,
      )
    this.db.prepare("DELETE FROM presentations WHERE id = ?").run(presentation.id)
    if (this.getStage().presentationId === presentation.id) this.setStagePresentation(null)
  }

  /** Ids of the group's activities, archived ones included. */
  private groupActivityIds(presentationId: string): string[] {
    const rows = this.db.prepare("SELECT id FROM activities WHERE presentation_id = ?").all(presentationId)
    return (rows as { id: string }[]).map((row) => row.id)
  }

  /**
   * Archives a group with all its activities (or restores it with false): they leave lists, the
   * stages, and an archived group stops being the running presentation.
   */
  setPresentationArchived(idOrSlug: string, archived: boolean): Presentation {
    const presentation = this.requirePresentation(idOrSlug)
    if (archived) {
      this.takeOffStages(this.groupActivityIds(presentation.id))
      if (this.getStage().presentationId === presentation.id) this.setStagePresentation(null)
    }
    const archivedAt = archived ? (presentation.archivedAt ?? Date.now()) : null
    this.db.prepare("UPDATE presentations SET archived_at = ? WHERE id = ?").run(archivedAt, presentation.id)
    return this.requirePresentation(presentation.id)
  }

  /**
   * Deletes every answer, draw and point of the group's activities: a fresh start. A Secret Santa
   * in it stays untouched: its letters and draw are not a game round.
   */
  resetPresentation(idOrSlug: string): void {
    const presentation = this.requirePresentation(idOrSlug)
    for (const activity of this.listActivities()) {
      if (activity.presentationId === presentation.id && activity.type !== secretSanta.type) {
        this.resetResponses(activity.id)
      }
    }
  }

  private assertPresentationSlugFree(slug: string) {
    if (!SLUG_PATTERN.test(slug)) throw new StoreError(400, "Slugs use lowercase letters, digits and dashes")
    if (this.getPresentation(slug)) throw new StoreError(409, `The slug "${slug}" is already taken`)
  }

  // ---- points ----------------------------------------------------------------------------

  /** Everyone with points in the presentation, best first, with competition ranks (1, 2, 2, 4). */
  private ranking(presentationId: string): (LeaderboardEntry & { userId: string })[] {
    const rows = this.db
      .prepare(
        `SELECT s.user_id AS userId, MAX(s.user_name) AS name, SUM(s.points) AS points
         FROM scores s JOIN activities a ON a.id = s.activity_id
         WHERE a.presentation_id = ? AND a.counts_to_leaderboard = 1
         GROUP BY s.user_id
         ORDER BY points DESC, name`,
      )
      .all(presentationId) as { userId: string; name: string; points: number }[]
    let rank = 0
    return rows.map((row, index) => {
      if (index === 0 || (rows[index - 1] as (typeof rows)[number]).points !== row.points) rank = index + 1
      return { ...row, rank }
    })
  }

  /** The leaderboard presentations show. Names come from the IdP; account ids stay private. */
  getLeaderboard(idOrSlug: string) {
    const presentation = this.requirePresentation(idOrSlug)
    return {
      id: presentation.id,
      slug: presentation.slug,
      title: presentation.title,
      leaderboard: this.ranking(presentation.id).map(({ rank, name, points }) => ({ rank, name, points })),
    }
  }

  /** The current presentation's top 3 and where `userId` stands, for the audience's idle moments. */
  getAudienceLeaderboard(userId: string): AudienceLeaderboard | null {
    const presentationId = this.getStage().presentationId
    const presentation = presentationId ? this.getPresentation(presentationId) : undefined
    if (!presentation) return null
    const ranking = this.ranking(presentation.id)
    const mine = ranking.find((entry) => entry.userId === userId)
    return {
      title: presentation.title,
      top: ranking.slice(0, 3).map(({ rank, name, points }) => ({ rank, name, points })),
      me: mine ? { rank: mine.rank, points: mine.points } : null,
      players: ranking.length,
    }
  }

  /** When answers opened this round; rounds opened before this was recorded use the first answer. */
  private openedAt(activityId: string, responses: StoredResponse[]) {
    return (
      this.getSetting<number>(`opened-at:${activityId}`) ??
      Math.min(Date.now(), ...responses.map((entry) => entry.updatedAt))
    )
  }

  /** Points for every answer: `accuracy` (0–1) of each, weighed by how soon it came. */
  private scoreResponses<Response>(
    activityId: string,
    accuracy: (entry: StoredResponse<Response>) => number,
  ): ScoreRow[] {
    const responses = this.listResponses(activityId) as StoredResponse<Response>[]
    const openedAt = this.openedAt(activityId, responses)
    return responses.map((entry) => ({
      userId: entry.userId,
      userName: entry.userName,
      points: scorePoints(accuracy(entry), entry.updatedAt - openedAt),
    }))
  }

  /** Replaces the activity's points. Call inside the transaction that decides it. */
  private saveScores(activityId: string, scores: ScoreRow[]) {
    this.db.prepare("DELETE FROM scores WHERE activity_id = ?").run(activityId)
    const insert = this.db.prepare(
      "INSERT INTO scores (activity_id, user_id, user_name, points) VALUES (?, ?, ?, ?)",
    )
    for (const score of scores) insert.run(activityId, score.userId, score.userName, score.points)
  }

  private scoresChanged(activity: Activity) {
    if (activity.presentationId) this.events.emit("leaderboard", activity.presentationId)
  }

  // ---- responses -------------------------------------------------------------------------

  listResponses(activityId: string): StoredResponse[] {
    const rows = this.db
      // In the order people answered (an update keeps its row): the wheel's draw points into it.
      .prepare(
        "SELECT user_id, user_name, response, updated_at FROM responses WHERE activity_id = ? ORDER BY rowid",
      )
      .all(activityId) as { user_id: string; user_name: string; response: string; updated_at: number }[]
    return rows.map((r) => ({
      userId: r.user_id,
      userName: r.user_name,
      response: JSON.parse(r.response),
      updatedAt: r.updated_at,
    }))
  }

  getResponse(activityId: string, userId: string): unknown {
    const row = this.db
      .prepare("SELECT response FROM responses WHERE activity_id = ? AND user_id = ?")
      .get(activityId, userId) as { response: string } | undefined
    return row ? JSON.parse(row.response) : null
  }

  /** Saves (or replaces) a user's answer. Only activities open on a stage accept them. */
  respond(activityId: string, user: { id: string; name: string }, response: unknown): unknown {
    const activity = this.getActivity(activityId)
    if (!activity || !this.acceptsAnswers(activity)) {
      throw new StoreError(409, "This activity is not accepting answers right now")
    }
    this.assertCanOpen(activity)
    const definition = getActivityDefinition(activity.type)
    if (!definition) throw new StoreError(400, `Unknown activity type "${activity.type}"`)
    const parsed = definition.responseSchema(activity.config).safeParse(response)
    if (!parsed.success) throw new StoreError(400, "Invalid answer", parsed.error.issues)
    const quizWinner: SavedDraw<MemoryQuizDraw> | null =
      activity.type === memoryQuiz.type &&
      quizScoring(activity.config as MemoryQuizConfig) === "first" &&
      isCorrect(activity.config as MemoryQuizConfig, parsed.data.answer)
        ? {
            answer: (activity.config as MemoryQuizConfig).acceptedAnswers[0] as string,
            winner: { name: user.name, answer: parsed.data.answer },
            winnerUserId: user.id,
            drawnAt: Date.now(),
          }
        : null
    let announceClosed = () => {}
    if (quizWinner) this.db.exec("BEGIN")
    try {
      this.db
        .prepare(
          `INSERT INTO responses (activity_id, user_id, user_name, response, updated_at) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (activity_id, user_id) DO UPDATE SET
           user_name = excluded.user_name, response = excluded.response, updated_at = excluded.updated_at`,
        )
        .run(activity.id, user.id, user.name, JSON.stringify(parsed.data), Date.now())
      if (quizWinner) {
        this.setSetting(`quiz-draw:${activity.id}`, quizWinner)
        announceClosed = this.closeAnswers(activity, quizWinner.drawnAt)
        this.saveScores(
          activity.id,
          this.scoreResponses(activity.id, ({ userId }) => (userId === user.id ? 1 : 0)),
        )
        this.db.exec("COMMIT")
      }
    } catch (error) {
      if (quizWinner) this.db.exec("ROLLBACK")
      throw error
    }
    if (quizWinner) {
      announceClosed()
      this.scoresChanged(activity)
    }
    this.events.emit("results", activity.id)
    return parsed.data
  }

  resetResponses(idOrSlug: string): void {
    const activity = this.requireActivity(idOrSlug)
    // All or nothing: a saved winner (a wheel's) must not outlive the entries it was drawn from.
    this.db.exec("BEGIN")
    try {
      this.db.prepare("DELETE FROM responses WHERE activity_id = ?").run(activity.id)
      this.db.prepare("DELETE FROM scores WHERE activity_id = ?").run(activity.id)
      this.clearRound(activity.id)
      this.deleteSecretSantaDraws(activity.id)
      // A new round starts counting from now if the activity is still open.
      if (this.acceptsAnswers(activity)) this.setSetting(`opened-at:${activity.id}`, Date.now())
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.events.emit("results", activity.id)
    this.scoresChanged(activity)
    // Phones drop their answer and the verdict of the round that was reset.
    this.announceStageOf(activity.id)
  }

  getResults(idOrSlug: string) {
    const activity = this.requireActivity(idOrSlug)
    const definition = getActivityDefinition(activity.type)
    if (!definition) throw new StoreError(400, `Unknown activity type "${activity.type}"`)
    return {
      id: activity.id,
      slug: activity.slug,
      type: activity.type,
      title: activity.title,
      results: DRAWN_TYPES.includes(activity.type)
        ? {
            ...definition.aggregate(activity.config, this.listResponses(activity.id)),
            draw: publicDraw(this.getDraw(activity)),
          }
        : activity.type === secretSanta.type
          ? {
              ...definition.aggregate(activity.config, this.listResponses(activity.id)),
              drawn: Boolean(this.getSetting(`santa-draw:${activity.id}`)),
              gadgetDrawn: false,
            }
          : definition.aggregate(activity.config, this.listResponses(activity.id)),
    }
  }

  /** The saved outcome of a lottery, estimate, quiz or wheel, if it has been decided. */
  private getDraw(activity: Activity): AnySavedDraw | undefined {
    const prefix =
      activity.type === memoryQuiz.type ? "quiz" : activity.type === wheel.type ? "wheel" : "number"
    // A wheel's saved `index` stays right: entries close with the draw and only a reset (which
    // drops the draw too) removes them. Phones read this on every update, so no recount here.
    return this.getSetting<AnySavedDraw>(`${prefix}-draw:${activity.id}`)
  }

  /**
   * What phones may see of the results of `activity` (see `audienceResults` in the definitions),
   * null for most types. Cached until the results change: every phone asks at once.
   */
  getAudienceResults(activity: Activity, open: boolean): unknown {
    const definition = getActivityDefinition(activity.type)
    if (!definition?.audienceResults) return null
    const key = `${activity.id}:${open ? "open" : "closed"}`
    if (!this.audienceResultsCache.has(key)) {
      const { results } = this.getResults(activity.id)
      this.audienceResultsCache.set(key, definition.audienceResults(results, { open }) ?? null)
    }
    return this.audienceResultsCache.get(key)
  }

  /** The decided outcome as `userId` sees it on their phone, or null while undecided. */
  getAudienceOutcome(activityId: string, userId: string): AudienceOutcome | null {
    const activity = this.getActivity(activityId)
    if (!activity || !DRAWN_TYPES.includes(activity.type)) return null
    const draw = this.getDraw(activity)
    if (!draw) return null
    const score = this.db
      .prepare("SELECT points FROM scores WHERE activity_id = ? AND user_id = ?")
      .get(activity.id, userId) as { points: number } | undefined
    const wonBefore =
      activity.type === wheel.type && this.wheelEarlierWinners(activity.id, draw.drawnAt).includes(userId)
    return {
      draw: publicDraw(draw),
      youWon: draw.winnerUserId === userId,
      ...(wonBefore ? { youWonBefore: true } : {}),
      points: score?.points ?? null,
    }
  }

  /**
   * Reveals the answer and scores the quiz: with points, every correct answer by speed and the
   * fastest wins; first-correct quizzes reach here only when nobody got it. Repeats return the
   * recorded outcome.
   */
  drawQuiz(idOrSlug: string) {
    const activity = this.requireActivity(idOrSlug)
    if (activity.type !== memoryQuiz.type) throw new StoreError(400, "This activity is not a memory quiz")
    if (this.getSetting(`quiz-draw:${activity.id}`)) return this.getResults(activity.id)
    this.assertLive(activity)
    const parsedConfig = memoryQuiz.configSchema.safeParse(activity.config)
    if (!parsedConfig.success)
      throw new StoreError(400, "Save a valid quiz before revealing the answer", parsedConfig.error.issues)
    const config = parsedConfig.data
    const withPoints = quizScoring(config) === "points"
    const right = (answer: string) => withPoints && isCorrect(config, answer)
    const fastest = (this.listResponses(activity.id) as StoredResponse<MemoryQuizResponse>[])
      .filter(({ response }) => right(response.answer))
      .sort((a, b) => a.updatedAt - b.updatedAt)
    const winner = fastest[0]
    const draw: SavedDraw<MemoryQuizDraw> = {
      answer: config.acceptedAnswers[0] as string,
      winner: winner ? { name: winner.userName, answer: winner.response.answer } : null,
      ...(withPoints ? { correct: fastest.length } : {}),
      winnerUserId: winner?.userId ?? null,
      drawnAt: Date.now(),
    }
    let announceClosed = () => {}
    this.db.exec("BEGIN")
    try {
      this.setSetting(`quiz-draw:${activity.id}`, draw)
      announceClosed = this.closeAnswers(activity, draw.drawnAt)
      this.saveScores(
        activity.id,
        this.scoreResponses<MemoryQuizResponse>(activity.id, ({ response }) =>
          right(response.answer) ? 1 : 0,
        ),
      )
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    announceClosed()
    this.events.emit("results", activity.id)
    this.scoresChanged(activity)
    return this.getResults(activity.id)
  }

  drawActivity(idOrSlug: string) {
    const type = this.requireActivity(idOrSlug).type
    return type === memoryQuiz.type
      ? this.drawQuiz(idOrSlug)
      : type === numberEstimate.type
        ? this.drawEstimate(idOrSlug)
        : type === secretSanta.type
          ? this.drawSecretSanta(idOrSlug)
          : type === wheel.type
            ? this.drawWheel(idOrSlug)
            : this.drawNumber(idOrSlug)
  }

  /**
   * Spins the wheel: the server picks the winner, so the big screen and every phone stop on the
   * same name. Closes entries; persistent and idempotent like the other draws. Luck scores nothing.
   */
  drawWheel(idOrSlug: string) {
    const activity = this.requireActivity(idOrSlug)
    if (activity.type !== wheel.type) throw new StoreError(400, "This activity is not a wheel")
    if (this.getSetting(`wheel-draw:${activity.id}`)) return this.getResults(activity.id)
    this.assertLive(activity)
    const entries = this.listResponses(activity.id)
    if (!entries.length) throw new StoreError(409, "At least one participant is required")
    const index = randomInt(entries.length)
    const winner = entries[index] as StoredResponse
    const draw: SavedDraw<WheelDraw> = {
      winner: { name: winner.userName },
      index,
      winnerUserId: winner.userId,
      drawnAt: Date.now(),
    }
    let announceClosed = () => {}
    this.db.exec("BEGIN")
    try {
      this.setSetting(`wheel-draw:${activity.id}`, draw)
      announceClosed = this.closeAnswers(activity, draw.drawnAt)
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    // Results first: the phones' next look at the stage carries the winner.
    this.events.emit("results", activity.id)
    announceClosed()
    return this.getResults(activity.id)
  }

  /**
   * Spins a wheel again without a reset, for one more prize: a new winner among those who haven't
   * won yet, everyone on the wheel still on it. `after` is the `drawnAt` of the spin being
   * replaced: a retried or doubled request finds it already replaced and spins nothing more.
   */
  respinWheel(idOrSlug: string, after: number) {
    const activity = this.requireActivity(idOrSlug)
    if (activity.type !== wheel.type) throw new StoreError(400, "This activity is not a wheel")
    const last = this.getSetting(`wheel-draw:${activity.id}`) as SavedWheelDraw | undefined
    if (!last) throw new StoreError(409, "Spin the wheel first")
    if (last.drawnAt !== after) return this.getResults(activity.id)
    this.assertLive(activity)
    if (Date.now() - last.drawnAt < RESPIN_AFTER_MS) throw new StoreError(409, "The wheel is still spinning")
    const earlierUserIds = [
      ...this.wheelEarlierWinners(activity.id, last.drawnAt),
      ...(last.winnerUserId ? [last.winnerUserId] : []),
    ]
    const winners = new Set(earlierUserIds)
    const entries = this.listResponses(activity.id)
    const left = entries.flatMap((entry, index) => (winners.has(entry.userId) ? [] : [index]))
    if (!left.length) throw new StoreError(409, "Everyone on the wheel has already won")
    const index = left[randomInt(left.length)] as number
    const winner = entries[index] as StoredResponse
    const draw: SavedWheelDraw = {
      winner: { name: winner.userName },
      index,
      winnerUserId: winner.userId,
      // Never the same millisecond as the spin before: phones tell spins apart by it.
      drawnAt: Math.max(Date.now(), last.drawnAt + 1),
      earlier: [...(last.earlier ?? []), { name: last.winner.name, index: last.index }],
    }
    this.setSetting(`wheel-winners:${activity.id}`, {
      drawnAt: draw.drawnAt,
      userIds: earlierUserIds,
    } satisfies WheelEarlierWinners)
    this.setSetting(`wheel-draw:${activity.id}`, draw)
    // Results first, as for the first spin; then each phone's outcome: who won, whether it's them.
    this.events.emit("results", activity.id)
    this.events.emit("outcome", activity.id)
    return this.getResults(activity.id)
  }

  /** The account ids of who won a wheel's spins before the one drawn at `drawnAt`. */
  private wheelEarlierWinners(activityId: string, drawnAt: number): string[] {
    const saved = this.getSetting<WheelEarlierWinners>(`wheel-winners:${activityId}`)
    return saved?.drawnAt === drawnAt ? saved.userIds : []
  }

  /** Reveal a configured real figure without exposing other participants' guesses. */
  drawEstimate(idOrSlug: string) {
    const activity = this.requireActivity(idOrSlug)
    if (activity.type !== numberEstimate.type)
      throw new StoreError(400, "This activity is not a number estimate")
    if (this.getSetting(`number-draw:${activity.id}`)) return this.getResults(activity.id)
    this.assertLive(activity)
    const config = numberEstimate.configSchema.parse(activity.config)
    const entries = (this.listResponses(activity.id) as StoredResponse<NumberEstimateResponse>[]).map(
      ({ userId, userName, response }) => ({ userId, name: userName, number: response.number }),
    )
    const { closest, distance } = closestEntries(entries, config.target)
    const winner = closest.length ? closest[randomInt(closest.length)] : undefined
    const draw: SavedDraw<NumberEstimateDraw> = {
      number: config.target,
      distance: entries.length ? distance : null,
      tied: closest.length,
      winner: winner ? { name: winner.name, number: winner.number } : null,
      winnerUserId: winner?.userId ?? null,
      drawnAt: Date.now(),
    }
    let announceClosed = () => {}
    this.db.exec("BEGIN")
    try {
      this.setSetting(`number-draw:${activity.id}`, draw)
      announceClosed = this.closeAnswers(activity, draw.drawnAt)
      this.saveScores(
        activity.id,
        this.scoreResponses<NumberEstimateResponse>(activity.id, ({ response }) =>
          estimateAccuracy(response.number, config.target),
        ),
      )
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    announceClosed()
    this.events.emit("results", activity.id)
    this.scoresChanged(activity)
    return this.getResults(activity.id)
  }

  /** Server-owned, persistent and idempotent draw. No caller can supply the target number. */
  drawNumber(idOrSlug: string) {
    const activity = this.requireActivity(idOrSlug)
    if (activity.type !== numberLottery.type)
      throw new StoreError(400, "This activity is not a number lottery")
    if (this.getSetting<NumberLotteryDraw>(`number-draw:${activity.id}`)) return this.getResults(activity.id)
    this.assertLive(activity)
    numberLottery.configSchema.parse(activity.config)
    const entries = (this.listResponses(activity.id) as StoredResponse<NumberLotteryResponse>[]).map(
      ({ userId, userName, response }) => ({ userId, name: userName, number: response.number }),
    )
    if (!entries.length) throw new StoreError(409, "At least one participant is required")
    const number = randomInt(0, 101)
    const { closest, distance } = closestEntries(entries, number)
    const winner = closest[randomInt(closest.length)] as (typeof closest)[number]
    const draw: SavedDraw<NumberLotteryDraw> = {
      number,
      distance,
      closest: closest.map(({ name, number }) => ({ name, number })),
      winners: [{ name: winner.name, number: winner.number }],
      winnerUserId: winner.userId,
      drawnAt: Date.now(),
    }
    let announceClosed = () => {}
    this.db.exec("BEGIN")
    try {
      this.setSetting(`number-draw:${activity.id}`, draw)
      announceClosed = this.closeAnswers(activity, draw.drawnAt)
      // Luck decides the winner; points still reward guessing close, and early.
      this.saveScores(
        activity.id,
        this.scoreResponses<NumberLotteryResponse>(
          activity.id,
          ({ response }) => 1 - Math.abs(response.number - number) / 100,
        ),
      )
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    announceClosed()
    this.events.emit("results", activity.id)
    this.scoresChanged(activity)
    return this.getResults(activity.id)
  }

  private assertCanOpen(activity: Activity) {
    if (activity.type === secretSanta.type) {
      throw new StoreError(409, "Secret Santa runs off stage: make it visible on the home page instead")
    }
    if (
      [numberLottery.type, numberEstimate.type].includes(activity.type) &&
      this.getSetting(`number-draw:${activity.id}`)
    ) {
      throw new StoreError(
        409,
        activity.type === numberLottery.type
          ? "Reset this lottery before reopening entries"
          : "Reset this estimate before reopening entries",
      )
    }
    if (activity.type === memoryQuiz.type && this.getSetting(`quiz-draw:${activity.id}`)) {
      throw new StoreError(409, "Reset this quiz before reopening answers")
    }
    if (activity.type === wheel.type && this.getSetting(`wheel-draw:${activity.id}`)) {
      throw new StoreError(409, "Reset this wheel before reopening entries")
    }
    if (
      activity.type === numberEstimate.type &&
      !numberEstimate.configSchema.safeParse(activity.config).success
    ) {
      throw new StoreError(400, "Save a valid number estimate before opening guesses")
    }
    if (activity.type === memoryQuiz.type) {
      const parsed = memoryQuiz.configSchema.safeParse(activity.config)
      if (!parsed.success)
        throw new StoreError(400, "Save a valid quiz before opening answers", parsed.error.issues)
    }
  }

  // ---- secret santa ----------------------------------------------------------------------

  /**
   * Secret Santas that are not archived. Archiving one pauses it: it leaves the home page, takes no
   * sign-ups, and its draws, deadlines and emails wait until it is restored.
   */
  private runningSecretSantas(): Activity[] {
    return this.listActivities().filter(
      (activity) => activity.type === secretSanta.type && !this.isArchived(activity),
    )
  }

  /** Every visible Secret Santa, as `userId` sees it. */
  listSecretSantas(userId: string): SecretSantaView[] {
    return this.runningSecretSantas().flatMap((activity) => {
      const config = secretSanta.configSchema.parse(activity.config)
      return config.visible ? [this.secretSantaView(activity, config, userId)] : []
    })
  }

  /** Signs `user` up, or updates what they wrote. New people only until the draw. */
  joinSecretSanta(
    idOrSlug: string,
    user: { id: string; name: string; email?: string },
    entry: unknown,
  ): SecretSantaView {
    const { activity, config } = this.requireVisibleSecretSanta(idOrSlug)
    const parsed = secretSanta.responseSchema(config).safeParse(entry)
    if (!parsed.success) throw new StoreError(400, "Invalid entry", parsed.error.issues)
    const existing = this.getResponse(activity.id, user.id) as SecretSantaEntry | null
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
    const drawn = Boolean(draw)
    // Once the draw is out a Santa may already be shopping from the letter: it stays as it was.
    if (existing && draw && !draw.held) {
      throw new StoreError(409, "Dopo l'estrazione la letterina non si può più modificare")
    }
    if (!existing && (!signupsOpenAt(config, Date.now()) || drawn)) {
      throw new StoreError(409, "Le iscrizioni sono chiuse")
    }
    const data = parsed.data
    const archived = this.getSetting<Record<string, SantaArchived>>(`santa-archived:${activity.id}`) ?? {}
    const wasArchived = Object.hasOwn(archived, user.id)
    delete archived[user.id]
    this.db.exec("BEGIN")
    try {
      this.db
        .prepare(
          `INSERT INTO responses (activity_id, user_id, user_name, response, updated_at, user_email)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (activity_id, user_id) DO UPDATE SET
           user_name = excluded.user_name, response = excluded.response, updated_at = excluded.updated_at,
           user_email = coalesce(excluded.user_email, responses.user_email)`,
        )
        .run(activity.id, user.id, user.name, JSON.stringify(data), Date.now(), user.email ?? null)
      // Signing up again themselves: they are no longer a former participant.
      if (wasArchived) this.setSetting(`santa-archived:${activity.id}`, archived)
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.events.emit("results", activity.id)
    return this.secretSantaView(activity, config, user.id)
  }

  /** The person leaves. After the draw only whoever was giving them a gift gets a new match. */
  withdrawSecretSanta(idOrSlug: string, userId: string): SecretSantaView {
    const { activity, config } = this.requireVisibleSecretSanta(idOrSlug)
    this.removeSecretSantaEntry(activity.id, userId)
    return this.secretSantaView(activity, config, userId)
  }

  confirmSecretSantaGift(idOrSlug: string, userId: string, now = Date.now()): SecretSantaView {
    const { activity, config } = this.requireVisibleSecretSanta(idOrSlug)
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
    if (!draw || draw.held || !draw.assignments[userId] || !this.getResponse(activity.id, userId)) {
      throw new StoreError(409, "Non hai un regalo da confermare per questo giro")
    }
    const confirmed = this.getSetting<Record<string, number>>(`santa-confirmed:${activity.id}`) ?? {}
    if (!Object.hasOwn(confirmed, userId)) {
      const closesAt = confirmationClosesAt(config.confirmationDueAt)
      if (closesAt !== null && now >= closesAt)
        throw new StoreError(409, "Il termine per confermare il regalo è scaduto")
      confirmed[userId] = now
      this.setSetting(`santa-confirmed:${activity.id}`, confirmed)
      this.events.emit("results", activity.id)
    }
    return this.secretSantaView(activity, config, userId)
  }

  /** Admin: takes someone out, exactly as if they had withdrawn. */
  removeSecretSantaParticipant(
    idOrSlug: string,
    userId: string,
    actor?: SantaAdminActor,
    input?: { reason: string; revision?: string },
  ) {
    const { activity } = this.requireSecretSanta(idOrSlug)
    if (input?.revision) this.assertSantaAdminRevision(activity.id, input.revision)
    if (!this.getResponse(activity.id, userId)) throw new StoreError(404, "Non risulti iscritto")
    this.removeSecretSantaEntries(
      activity.id,
      [userId],
      actor ? "admin" : "withdrawn",
      Date.now(),
      actor ? { actor, reason: input?.reason ?? "Rimozione dagli organizzatori" } : undefined,
    )
    return this.getSecretSantaAdmin(activity.id)
  }

  /** One random gift cycle among everyone signed up. Closes sign-ups; idempotent. */
  drawSecretSanta(idOrSlug: string, actor?: SantaAdminActor, now = Date.now()) {
    const { activity, config } = this.requireSecretSanta(idOrSlug)
    if (!this.getSetting(`santa-draw:${activity.id}`)) {
      const ids = this.listResponses(activity.id).map(({ userId }) => userId)
      if (ids.length < 2) throw new StoreError(409, "At least two people must sign up first")
      const draw: SecretSantaDraw = {
        drawnAt: now,
        assignments: buildCycle(ids, (size) => randomInt(size)),
        held:
          !revealDueAt(config, now) ||
          (Boolean(config.revealAt) && draftMissedConfirmationWindow(config, now)),
      }
      this.db.exec("BEGIN")
      try {
        this.setSetting(`santa-draw:${activity.id}`, draw)
        if (actor) {
          const people = this.listResponses(activity.id)
          this.recordSantaAdminAction(
            activity.id,
            actor,
            "Estrazione regali",
            "Estrazione manuale dal pannello admin",
            people.map((p) => ({
              userId: p.userId,
              name: p.userName,
              field: "Destinatario",
              before: null,
              after: people.find((r) => r.userId === draw.assignments[p.userId])?.userName ?? null,
            })),
          )
        }
        this.db.exec("COMMIT")
      } catch (error) {
        this.db.exec("ROLLBACK")
        throw error
      }
      this.events.emit("results", activity.id)
    }
    return this.getResults(activity.id)
  }

  /**
   * Admin: throws the gift draw away and reopens sign-ups (per the config dates), keeping everyone's
   * letter. Emails already sent stay sent; after the next draw everyone is emailed again.
   */
  undoSecretSantaDraw(idOrSlug: string, actor?: SantaAdminActor) {
    const { activity } = this.requireSecretSanta(idOrSlug)
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
    const people = this.listResponses(activity.id)
    this.db.exec("BEGIN")
    try {
      this.db.prepare("DELETE FROM settings WHERE key = ?").run(`santa-draw:${activity.id}`)
      this.db.prepare("DELETE FROM settings WHERE key = ?").run(`santa-mail:${activity.id}`)
      this.db.prepare("DELETE FROM settings WHERE key = ?").run(`santa-reassign:${activity.id}`)
      // The archive of former participants survives, so they can still be readmitted.
      for (const key of ["confirmed", "warnings", "removed", "letter-edited"]) {
        this.db.prepare("DELETE FROM settings WHERE key = ?").run(`santa-${key}:${activity.id}`)
      }
      if (actor && draw)
        this.recordSantaAdminAction(
          activity.id,
          actor,
          "Annullamento estrazione",
          "Annullamento richiesto dal pannello admin",
          people.map((p) => ({
            userId: p.userId,
            name: p.userName,
            field: "Destinatario",
            before: people.find((r) => r.userId === draw.assignments[p.userId])?.userName ?? null,
            after: null,
          })),
        )
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.events.emit("results", activity.id)
    return this.getSecretSantaAdmin(activity.id)
  }

  /**
   * Admin: sends the draw emails now instead of waiting for `revealAt`, and shows everyone who
   * they give a gift to. Idempotent.
   */
  releaseSecretSantaDraw(idOrSlug: string, actor: SantaAdminActor) {
    const { activity, config } = this.requireSecretSanta(idOrSlug)
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
    if (!draw) throw new StoreError(409, "Prima esegui l'estrazione dei regali")
    if (draw.held) {
      if (draftMissedConfirmationWindow(config, Date.now()))
        throw new StoreError(409, "Imposta una nuova scadenza di conferma prima di inviare l'estrazione")
      this.db.exec("BEGIN")
      try {
        this.setSetting(`santa-draw:${activity.id}`, { ...draw, held: false })
        this.recordSantaAdminAction(
          activity.id,
          actor,
          "Invio estrazione",
          "Invio anticipato dal pannello admin",
          [],
        )
        this.db.exec("COMMIT")
      } catch (error) {
        this.db.exec("ROLLBACK")
        throw error
      }
      this.events.emit("results", activity.id)
    }
    return this.getSecretSantaAdmin(activity.id)
  }

  /** Gadget entries are retained, but extraction is paused. */
  drawSecretSantaGadget(idOrSlug: string): never {
    this.requireSecretSanta(idOrSlug)
    throw new StoreError(409, "L'estrazione del gadget è sospesa: per ora raccogliamo solo le adesioni")
  }

  /** Complete operational view, returned only through the admin-authenticated routes. */
  getSecretSantaAdmin(idOrSlug: string) {
    const { activity } = this.requireSecretSanta(idOrSlug)
    const responses = this.listResponses(activity.id) as StoredResponse<SecretSantaEntry>[]
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
    const gadget = this.getSetting<SecretSantaGadgetDraw>(`santa-gadget:${activity.id}`)
    const nameOf = (userId: string) => responses.find((r) => r.userId === userId)?.userName ?? "(withdrawn)"
    const emails = this.secretSantaEmails(activity.id)
    const sent = new Set(this.getSetting<string[]>(`santa-mail:${activity.id}`) ?? [])
    const confirmations = this.getSetting<Record<string, number>>(`santa-confirmed:${activity.id}`) ?? {}
    const removed = this.getSetting<Record<string, SantaRemoval>>(`santa-removed:${activity.id}`) ?? {}
    const participants = responses
      .map(({ userId, userName, response }) => {
        const receiverId = draw?.assignments[userId]
        const giver = draw && responses.find((p) => draw.assignments[p.userId] === userId)
        return {
          userId,
          name: userName,
          email: emails.get(userId) ?? null,
          entry: response,
          gadget: response.gadget,
          giftConfirmedAt: confirmations[userId] ?? null,
          hasMatch: draw ? Boolean(receiverId) : null,
          match: receiverId ? { userId: receiverId, name: nameOf(receiverId) } : null,
          giver: giver ? { userId: giver.userId, name: giver.userName } : null,
          drawEmailSent: sent.has(userId),
        }
      })
      .sort((a, b) => a.name.localeCompare(b.name))
    const archived = this.getSetting<Record<string, SantaArchived>>(`santa-archived:${activity.id}`) ?? {}
    const letterEdited = this.getSetting<Record<string, number>>(`santa-letter-edited:${activity.id}`) ?? {}
    const active = new Set(responses.map((r) => r.userId))
    const formerParticipants = [
      ...Object.entries(archived).map(([userId, p]) => ({
        userId,
        name: p.name,
        email: p.email ?? null,
        reason: p.reason,
        at: p.at,
        entry: p.entry as SecretSantaEntry | null,
      })),
      // Removals recorded before the archive existed: the letter was not kept.
      ...Object.entries(removed)
        .filter(([userId]) => !Object.hasOwn(archived, userId))
        .map(([userId, p]) => ({
          userId,
          name: p.name,
          email: p.email ?? null,
          reason: "unconfirmed" as SantaLeaveReason,
          at: p.at,
          entry: null,
        })),
    ]
      .filter((p) => !active.has(p.userId))
      .sort((a, b) => b.at - a.at || a.name.localeCompare(b.name))
    const revision = createHash("sha256")
      .update(
        JSON.stringify({
          config: activity.config,
          participants: participants.map(({ drawEmailSent: _, ...p }) => p),
          draw,
          removed: Object.fromEntries(
            Object.entries(removed).map(([id, { sentAt: _, ...person }]) => [id, person]),
          ),
          archived,
          letterEdited,
        }),
      )
      .digest("hex")
    const history = this.db
      .prepare(
        "SELECT * FROM secret_santa_admin_actions WHERE activity_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 50",
      )
      .all(activity.id) as {
      id: string
      actor_name: string
      kind: string
      reason: string
      changes: string
      created_at: number
    }[]
    return {
      revision,
      counters: {
        active: participants.length,
        confirmed: participants.filter((p) => p.giftConfirmedAt !== null).length,
        pending: participants.filter((p) => p.hasMatch && p.giftConfirmedAt === null).length,
        unmatched: participants.filter((p) => p.hasMatch === false).length,
        removed: Object.keys(removed).length,
        former: formerParticipants.length,
        gadget: participants.filter((p) => p.gadget).length,
      },
      history: history.map((row) => ({
        id: row.id,
        actor: row.actor_name,
        kind: row.kind,
        reason: row.reason,
        at: row.created_at,
        changes: JSON.parse(row.changes) as SantaAdminChange[],
      })),
      drawnAt: draw?.drawnAt ?? null,
      /** The pairings are a draft: no email has gone out and participants cannot see them yet. */
      held: Boolean(draw?.held),
      removed: Object.entries(removed).map(([userId, p]) => ({ userId, name: p.name, at: p.at })),
      /** Who withdrew or was removed and is not active now, newest first: they can be readmitted. */
      formerParticipants,
      /** How many signed-up people have no email address, and how many draw emails went out. */
      withoutEmail: responses.filter(({ userId }) => !emails.get(userId)).length,
      emailsSent: responses.filter(({ userId }) => sent.has(userId)).length,
      participants,
      gadget: gadget
        ? { drawnAt: gadget.drawnAt, winners: gadget.winners.map((id) => ({ userId: id, name: nameOf(id) })) }
        : null,
    }
  }

  private assertSantaAdminRevision(activityId: string, revision: string) {
    if (this.getSecretSantaAdmin(activityId).revision !== revision)
      throw new StoreError(409, "La situazione è cambiata. Ricarica i dati prima di salvare la correzione.")
  }

  private recordSantaAdminAction(
    activityId: string,
    actor: SantaAdminActor,
    kind: string,
    reason: string,
    changes: SantaAdminChange[],
  ) {
    this.db
      .prepare(
        "INSERT INTO secret_santa_admin_actions (id, activity_id, actor_id, actor_name, kind, reason, changes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(randomUUID(), activityId, actor.id, actor.name, kind, reason, JSON.stringify(changes), Date.now())
  }

  updateSecretSantaAssignments(
    idOrSlug: string,
    actor: SantaAdminActor,
    input: { revision: string; reason: string; assignments: Record<string, string | null> },
  ) {
    const { activity } = this.requireSecretSanta(idOrSlug)
    this.assertSantaAdminRevision(activity.id, input.revision)
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
    if (!draw) throw new StoreError(409, "Prima esegui l'estrazione dei regali")
    const people = this.listResponses(activity.id)
    const ids = people.map((p) => p.userId)
    const keys = Object.keys(input.assignments)
    if (keys.length !== ids.length || keys.some((id) => !ids.includes(id)))
      throw new StoreError(400, "Devi includere esattamente tutti i partecipanti attivi")
    if (ids.length <= 1) {
      if (ids.some((id) => input.assignments[id] !== null))
        throw new StoreError(400, "Non puoi assegnare una persona a sé stessa")
    } else {
      const seen = new Set<string>()
      let current = ids[0] as string
      while (!seen.has(current)) {
        if (!ids.includes(current)) throw new StoreError(400, "Il destinatario non partecipa a questo giro")
        seen.add(current)
        const next = input.assignments[current]
        if (!next || next === current)
          throw new StoreError(400, "Ogni persona deve avere un destinatario diverso da sé")
        current = next
      }
      if (seen.size !== ids.length || current !== ids[0])
        throw new StoreError(400, "Gli abbinamenti devono formare un unico giro, senza destinatari duplicati")
    }
    const changes = people
      .filter((p) => draw.assignments[p.userId] !== input.assignments[p.userId])
      .map((p) => ({
        userId: p.userId,
        name: p.userName,
        field: "Destinatario",
        before: people.find((r) => r.userId === draw.assignments[p.userId])?.userName ?? null,
        after: people.find((r) => r.userId === input.assignments[p.userId])?.userName ?? null,
      }))
    if (!changes.length) return this.getSecretSantaAdmin(activity.id)
    const notices = this.getSetting<SecretSantaReassignNotice[]>(`santa-reassign:${activity.id}`) ?? []
    const sent = new Set(this.getSetting<string[]>(`santa-mail:${activity.id}`) ?? [])
    for (const change of changes) {
      const old = notices.find((n) => n.giverId === change.userId)
      const index = notices.findIndex((n) => n.giverId === change.userId)
      if (index >= 0) notices.splice(index, 1)
      if (sent.has(change.userId))
        notices.push({
          giverId: change.userId,
          withdrawnName: old?.withdrawnName ?? change.before ?? "",
          reason: "admin",
          at: Math.max(Date.now(), (old?.at ?? 0) + 1),
        })
    }
    this.db.exec("BEGIN")
    try {
      this.setSetting(`santa-draw:${activity.id}`, { ...draw, assignments: input.assignments })
      this.setSetting(`santa-reassign:${activity.id}`, notices)
      this.recordSantaAdminAction(activity.id, actor, "Abbinamenti", input.reason, changes)
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.events.emit("results", activity.id)
    return this.getSecretSantaAdmin(activity.id)
  }

  updateSecretSantaConfirmation(
    idOrSlug: string,
    userId: string,
    actor: SantaAdminActor,
    input: { revision: string; reason: string; confirmed: boolean },
  ) {
    const { activity } = this.requireSecretSanta(idOrSlug)
    this.assertSantaAdminRevision(activity.id, input.revision)
    const person = this.listResponses(activity.id).find((p) => p.userId === userId)
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
    if (!person) throw new StoreError(404, "La persona non partecipa a questo giro")
    if (!draw?.assignments[userId]) throw new StoreError(409, "Questa persona non ha un regalo da confermare")
    const confirmations = this.getSetting<Record<string, number>>(`santa-confirmed:${activity.id}`) ?? {}
    const wasConfirmed = confirmations[userId] !== undefined
    if (wasConfirmed === input.confirmed) return this.getSecretSantaAdmin(activity.id)
    if (input.confirmed) confirmations[userId] = Date.now()
    else delete confirmations[userId]
    this.db.exec("BEGIN")
    try {
      this.setSetting(`santa-confirmed:${activity.id}`, confirmations)
      this.recordSantaAdminAction(activity.id, actor, "Conferma regalo", input.reason, [
        {
          userId,
          name: person.userName,
          field: "Conferma regalo",
          before: wasConfirmed ? "Confermato" : "Da confermare",
          after: input.confirmed ? "Confermato" : "Da confermare",
        },
      ])
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.events.emit("results", activity.id)
    return this.getSecretSantaAdmin(activity.id)
  }

  /**
   * Admin: brings back someone who withdrew or was removed. After the draw they join the cycle right
   * after `giverId`, who now gives them a gift; they give one to whoever `giverId` had. Nobody else changes.
   */
  readmitSecretSantaParticipant(
    idOrSlug: string,
    userId: string,
    actor: SantaAdminActor,
    input: { revision: string; reason: string; entry: unknown; giverId?: string | null; confirmed: boolean },
  ) {
    const { activity, config } = this.requireSecretSanta(idOrSlug)
    this.assertSantaAdminRevision(activity.id, input.revision)
    const now = Date.now()
    const people = this.listResponses(activity.id)
    if (people.some((p) => p.userId === userId))
      throw new StoreError(409, "Questa persona partecipa già a questo giro")
    const archived = this.getSetting<Record<string, SantaArchived>>(`santa-archived:${activity.id}`) ?? {}
    const removed = this.getSetting<Record<string, SantaRemoval>>(`santa-removed:${activity.id}`) ?? {}
    // Plain objects from JSON: an id like "constructor" must not resolve to an inherited member.
    const archivedRecord = Object.hasOwn(archived, userId) ? archived[userId] : undefined
    const removal = Object.hasOwn(removed, userId) ? removed[userId] : undefined
    const former = archivedRecord ?? removal
    if (!former) throw new StoreError(404, "Questa persona non risulta tra i rimossi o ritirati")
    const formerReason: SantaLeaveReason = archivedRecord?.reason ?? "unconfirmed"
    const parsed = secretSanta.responseSchema(config).safeParse(input.entry)
    if (!parsed.success) throw new StoreError(400, "Letterina non valida", parsed.error.issues)
    const entry = parsed.data
    const giverId = input.giverId ?? null
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
    const nameOf = (id: string | null | undefined) =>
      id === userId ? former.name : (people.find((p) => p.userId === id)?.userName ?? null)

    let assignments: Record<string, string | null> | null = null
    let previousReceiver: string | null = null
    if (!draw) {
      if (giverId !== null)
        throw new StoreError(400, "Prima dell'estrazione non si sceglie chi farà il regalo a questa persona")
    } else if (!people.length) {
      if (giverId !== null)
        throw new StoreError(400, "Non ci sono partecipanti attivi che possano fare il regalo")
      assignments = { ...draw.assignments, [userId]: null }
    } else {
      if (giverId === null) throw new StoreError(400, "Scegli chi farà il regalo a questa persona")
      if (!people.some((p) => p.userId === giverId))
        throw new StoreError(400, "Chi fa il regalo deve partecipare a questo giro")
      previousReceiver = draw.assignments[giverId] ?? null
      assignments = { ...draw.assignments, [giverId]: userId, [userId]: previousReceiver ?? giverId }
      if (!isSingleCycle([...people.map((p) => p.userId), userId], assignments))
        throw new StoreError(
          409,
          "Gli abbinamenti attuali non formano un unico giro: correggili prima di riammettere questa persona",
        )
    }
    const willMatch = Boolean(assignments?.[userId])
    if (input.confirmed && !willMatch)
      throw new StoreError(409, "Questa persona non ha un regalo da confermare")
    const closesAt = confirmationClosesAt(config.confirmationDueAt)
    const deadlinePassed = closesAt !== null && now >= closesAt
    if (deadlinePassed && willMatch && !input.confirmed)
      throw new StoreError(
        409,
        "La scadenza per confermare il regalo è passata: per riammettere questa persona segna il regalo come già preso",
      )

    const confirmations = this.getSetting<Record<string, number>>(`santa-confirmed:${activity.id}`) ?? {}
    if (input.confirmed) confirmations[userId] = now
    else delete confirmations[userId]
    // A Santa who had nobody gains a match too and could never have confirmed: after the deadline the
    // midnight job would remove them, so the organizer's confirmation covers both of them.
    const confirmGiver =
      deadlinePassed &&
      giverId !== null &&
      previousReceiver === null &&
      !Object.hasOwn(confirmations, giverId)
        ? giverId
        : null
    if (confirmGiver !== null) confirmations[confirmGiver] = now
    const warnings = this.getSetting<Record<string, SantaWarning>>(`santa-warnings:${activity.id}`) ?? {}
    delete warnings[userId]
    delete removed[userId]
    delete archived[userId]
    const letterEdited = this.getSetting<Record<string, number>>(`santa-letter-edited:${activity.id}`) ?? {}
    delete letterEdited[userId]

    const notices = this.getSetting<SecretSantaReassignNotice[]>(`santa-reassign:${activity.id}`) ?? []
    const sent = new Set(this.getSetting<string[]>(`santa-mail:${activity.id}`) ?? [])
    const notify = (id: string, withdrawnName: string) => {
      const index = notices.findIndex((n) => n.giverId === id)
      const old = index >= 0 ? notices[index] : undefined
      if (index >= 0) notices.splice(index, 1)
      if (sent.has(id))
        notices.push({
          giverId: id,
          withdrawnName: old?.withdrawnName ?? withdrawnName,
          reason: "admin",
          at: Math.max(now, (old?.at ?? 0) + 1),
        })
    }
    // Someone never emailed gets the ordinary draw email instead, from pendingSecretSantaMails.
    if (giverId !== null) notify(giverId, nameOf(previousReceiver) ?? "")
    if (willMatch) notify(userId, "")

    const changes: SantaAdminChange[] = [
      {
        userId,
        name: former.name,
        field: "Partecipazione",
        before: LEAVE_LABELS[formerReason],
        after: "Attivo",
      },
    ]
    if (assignments && giverId !== null)
      changes.push({
        userId: giverId,
        name: nameOf(giverId) ?? "",
        field: "Destinatario",
        before: nameOf(previousReceiver),
        after: former.name,
      })
    if (assignments?.[userId])
      changes.push({
        userId,
        name: former.name,
        field: "Destinatario",
        before: null,
        after: nameOf(assignments[userId]),
      })
    changes.push(...entryChanges(userId, former.name, archivedRecord?.entry ?? null, entry))
    if (input.confirmed)
      changes.push({
        userId,
        name: former.name,
        field: "Conferma regalo",
        before: "Da confermare",
        after: "Confermato",
      })
    if (confirmGiver !== null)
      changes.push({
        userId: confirmGiver,
        name: nameOf(confirmGiver) ?? "",
        field: "Conferma regalo",
        before: "Da confermare",
        after: "Confermato",
      })

    this.db.exec("BEGIN")
    try {
      this.db
        .prepare(
          `INSERT INTO responses (activity_id, user_id, user_name, response, updated_at, user_email)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .run(activity.id, userId, former.name, JSON.stringify(entry), now, former.email ?? null)
      if (draw && assignments) {
        this.setSetting(`santa-draw:${activity.id}`, { ...draw, assignments })
        this.setSetting(`santa-reassign:${activity.id}`, notices)
      }
      this.setSetting(`santa-confirmed:${activity.id}`, confirmations)
      this.setSetting(`santa-warnings:${activity.id}`, warnings)
      this.setSetting(`santa-removed:${activity.id}`, removed)
      this.setSetting(`santa-archived:${activity.id}`, archived)
      this.setSetting(`santa-letter-edited:${activity.id}`, letterEdited)
      this.recordSantaAdminAction(activity.id, actor, "Riammissione", input.reason, changes)
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.events.emit("results", activity.id)
    return this.getSecretSantaAdmin(activity.id)
  }

  /** Admin: corrects an active participant's letter. Their Santa sees that it was updated, no email. */
  updateSecretSantaEntry(
    idOrSlug: string,
    userId: string,
    actor: SantaAdminActor,
    input: { revision: string; reason: string; entry: unknown },
  ) {
    const { activity, config } = this.requireSecretSanta(idOrSlug)
    this.assertSantaAdminRevision(activity.id, input.revision)
    const person = (this.listResponses(activity.id) as StoredResponse<SecretSantaEntry>[]).find(
      (p) => p.userId === userId,
    )
    if (!person) throw new StoreError(404, "La persona non partecipa a questo giro")
    const parsed = secretSanta.responseSchema(config).safeParse(input.entry)
    if (!parsed.success) throw new StoreError(400, "Letterina non valida", parsed.error.issues)
    const changes = entryChanges(userId, person.userName, person.response, parsed.data)
    if (!changes.length) return this.getSecretSantaAdmin(activity.id)
    const now = Date.now()
    const drawn = Boolean(this.getSetting(`santa-draw:${activity.id}`))
    const letterEdited = this.getSetting<Record<string, number>>(`santa-letter-edited:${activity.id}`) ?? {}
    letterEdited[userId] = now
    this.db.exec("BEGIN")
    try {
      this.db
        .prepare("UPDATE responses SET response = ?, updated_at = ? WHERE activity_id = ? AND user_id = ?")
        .run(JSON.stringify(parsed.data), now, activity.id, userId)
      if (drawn) this.setSetting(`santa-letter-edited:${activity.id}`, letterEdited)
      this.recordSantaAdminAction(activity.id, actor, "Letterina", input.reason, changes)
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.events.emit("results", activity.id)
    return this.getSecretSantaAdmin(activity.id)
  }

  private requireSecretSanta(idOrSlug: string) {
    const activity = this.requireActivity(idOrSlug)
    if (activity.type !== secretSanta.type) throw new StoreError(400, "This activity is not a Secret Santa")
    return { activity, config: secretSanta.configSchema.parse(activity.config) }
  }

  private requireVisibleSecretSanta(idOrSlug: string) {
    const found = this.requireSecretSanta(idOrSlug)
    if (!found.config.visible || this.isArchived(found.activity))
      throw new StoreError(404, `No activity "${idOrSlug}"`)
    return found
  }

  private removeSecretSantaEntry(activityId: string, userId: string) {
    if (!this.getResponse(activityId, userId)) throw new StoreError(404, "Non risulti iscritto")
    this.removeSecretSantaEntries(activityId, [userId], "withdrawn", Date.now())
  }

  private removeSecretSantaEntries(
    activityId: string,
    userIds: string[],
    reason: "withdrawn" | "unconfirmed" | "admin",
    now: number,
    manual?: { actor: SantaAdminActor; reason: string },
  ) {
    const responses = this.listResponses(activityId)
    const removedIds = new Set(userIds)
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activityId}`)
    const gadget = this.getSetting<SecretSantaGadgetDraw>(`santa-gadget:${activityId}`)
    let assignments = draw?.assignments ?? {}
    for (const id of userIds) assignments = withdrawFromCycle(assignments, id)
    const previousNotices = this.getSetting<SecretSantaReassignNotice[]>(`santa-reassign:${activityId}`) ?? []
    const notices = previousNotices.filter((notice) => !removedIds.has(notice.giverId))
    const sent = new Set(this.getSetting<string[]>(`santa-mail:${activityId}`) ?? [])
    for (const [giverId, target] of Object.entries(assignments)) {
      const oldTarget = draw?.assignments[giverId]
      if (oldTarget === target || !sent.has(giverId)) continue
      const oldNotice = notices.find((n) => n.giverId === giverId)
      const at = Math.max(now, (oldNotice?.at ?? 0) + 1)
      const withdrawnName =
        oldNotice?.withdrawnName ?? responses.find((r) => r.userId === oldTarget)?.userName ?? "Una persona"
      const noticeReason = oldNotice ? (oldNotice.reason ?? "withdrawn") : reason
      const index = notices.findIndex((n) => n.giverId === giverId)
      if (index >= 0) notices.splice(index, 1)
      notices.push({
        giverId,
        withdrawnName,
        at,
        ...(noticeReason !== "withdrawn" ? { reason: noticeReason } : {}),
      })
    }
    const emails = this.secretSantaEmails(activityId)
    const archived = this.getSetting<Record<string, SantaArchived>>(`santa-archived:${activityId}`) ?? {}
    for (const person of responses) {
      if (!removedIds.has(person.userId)) continue
      archived[person.userId] = {
        name: person.userName,
        email: emails.get(person.userId),
        entry: person.response as SecretSantaEntry,
        reason,
        at: now,
      }
    }
    const removed = this.getSetting<Record<string, SantaRemoval>>(`santa-removed:${activityId}`) ?? {}
    if (reason === "unconfirmed") {
      const { config } = this.requireSecretSanta(activityId)
      const closesAt = confirmationClosesAt(config.confirmationDueAt)
      if (closesAt === null) throw new StoreError(409, "Manca la scadenza di conferma")
      for (const userId of userIds) {
        const person = responses.find((r) => r.userId === userId)
        if (person)
          removed[userId] = {
            closesAt,
            at: now,
            name: person.userName,
            email: emails.get(userId),
            deadline: config.confirmationDueAt,
            sentAt: null,
          }
      }
    }
    this.db.exec("BEGIN")
    try {
      for (const id of userIds)
        this.db.prepare("DELETE FROM responses WHERE activity_id = ? AND user_id = ?").run(activityId, id)
      if (draw) {
        this.setSetting(`santa-draw:${activityId}`, { ...draw, assignments })
        this.setSetting(`santa-reassign:${activityId}`, notices)
      }
      if (reason === "unconfirmed") this.setSetting(`santa-removed:${activityId}`, removed)
      this.setSetting(`santa-archived:${activityId}`, archived)
      if (gadget)
        this.setSetting(`santa-gadget:${activityId}`, {
          ...gadget,
          winners: gadget.winners.filter((id) => !removedIds.has(id)),
        })
      if (manual)
        this.recordSantaAdminAction(
          activityId,
          manual.actor,
          "Rimozione",
          manual.reason,
          responses
            .filter((p) => removedIds.has(p.userId))
            .map((p) => ({
              userId: p.userId,
              name: p.userName,
              field: "Partecipazione",
              before: "Attivo",
              after: "Rimosso",
            })),
        )
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.events.emit("results", activityId)
  }

  private secretSantaView(activity: Activity, config: SecretSantaConfig, userId: string): SecretSantaView {
    const responses = this.listResponses(activity.id) as StoredResponse<SecretSantaEntry>[]
    const mine = responses.find((r) => r.userId === userId)
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
    // A held draw is a draft for the admins: participants keep waiting as if nothing was drawn.
    const out = Boolean(draw && !draw.held)
    const receiverId = mine && draw && out ? (draw.assignments[userId] ?? null) : null
    const receiver = receiverId ? responses.find((r) => r.userId === receiverId) : undefined
    const removed = this.getSetting<Record<string, SantaRemoval>>(`santa-removed:${activity.id}`)?.[userId]
    return {
      id: activity.id,
      title: activity.title,
      config,
      participants: responses.length,
      drawn: out,
      gadgetDrawn: false,
      canJoin: signupsOpenAt(config, Date.now()) && !draw,
      hasEmail: Boolean(this.secretSantaEmails(activity.id).get(userId)),
      entry: mine?.response ?? null,
      match: receiver
        ? {
            name: receiver.userName,
            likes: receiver.response.likes,
            dislikes: receiver.response.dislikes,
            editedAt:
              this.getSetting<Record<string, number>>(`santa-letter-edited:${activity.id}`)?.[
                receiver.userId
              ] ?? null,
          }
        : null,
      gadgetWon: null,
      giftConfirmedAt:
        this.getSetting<Record<string, number>>(`santa-confirmed:${activity.id}`)?.[userId] ?? null,
      confirmationClosesAt: confirmationClosesAt(config.confirmationDueAt),
      removed: removed ? { at: removed.at, reason: "unconfirmed" } : null,
    }
  }

  private secretSantaEmails(activityId: string): Map<string, string> {
    const rows = this.db
      .prepare("SELECT user_id, user_email FROM responses WHERE activity_id = ? AND user_email IS NOT NULL")
      .all(activityId) as { user_id: string; user_email: string }[]
    return new Map(rows.map((row) => [row.user_id, row.user_email]))
  }

  /** Runs the gift draws whose time has come. Returns the ids of the activities it drew. */
  runSecretSantaSchedule(now = Date.now()): string[] {
    const drawn: string[] = []
    for (const activity of this.runningSecretSantas()) {
      if (this.getSetting(`santa-draw:${activity.id}`)) continue
      const config = secretSanta.configSchema.safeParse(activity.config)
      if (!config.success || !drawDueAt(config.data, now)) continue
      if (this.listResponses(activity.id).length < 2) continue
      this.drawSecretSanta(activity.id, undefined, now)
      drawn.push(activity.id)
    }
    return drawn
  }

  /** Releases due drafts that still have time before the confirmation reminder. */
  releaseDueSecretSantaDraws(now = Date.now()): string[] {
    const released: string[] = []
    for (const activity of this.runningSecretSantas()) {
      const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
      const config = secretSanta.configSchema.safeParse(activity.config)
      if (!draw?.held || !config.success || !revealDueAt(config.data, now)) continue
      if (draftMissedConfirmationWindow(config.data, now)) continue
      this.setSetting(`santa-draw:${activity.id}`, { ...draw, held: false })
      this.events.emit("results", activity.id)
      released.push(activity.id)
    }
    return released
  }

  /** Queues the final reminder, then atomically removes non-confirmed participants at midnight. */
  runSecretSantaConfirmationSchedule(now = Date.now()) {
    for (const activity of this.runningSecretSantas()) {
      const config = secretSanta.configSchema.parse(activity.config)
      const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
      const closesAt = confirmationClosesAt(config.confirmationDueAt)
      if (!draw || draw.held || closesAt === null || now < Date.parse(config.confirmationDueAt)) continue
      const confirmed = this.getSetting<Record<string, number>>(`santa-confirmed:${activity.id}`) ?? {}
      const missing = this.listResponses(activity.id).filter(
        (r) => draw.assignments[r.userId] && !Object.hasOwn(confirmed, r.userId),
      )
      if (now >= closesAt) {
        if (missing.length)
          this.removeSecretSantaEntries(
            activity.id,
            missing.map((r) => r.userId),
            "unconfirmed",
            now,
          )
      } else {
        const warnings = this.getSetting<Record<string, SantaWarning>>(`santa-warnings:${activity.id}`) ?? {}
        for (const { userId } of missing) {
          if (warnings[userId]?.deadline !== config.confirmationDueAt)
            warnings[userId] = { deadline: config.confirmationDueAt, sentAt: null }
        }
        this.setSetting(`santa-warnings:${activity.id}`, warnings)
      }
    }
  }

  pendingSecretSantaStatusMails(now = Date.now()): SecretSantaStatusMail[] {
    const mails: SecretSantaStatusMail[] = []
    for (const activity of this.runningSecretSantas()) {
      const config = secretSanta.configSchema.parse(activity.config)
      const confirmed = this.getSetting<Record<string, number>>(`santa-confirmed:${activity.id}`) ?? {}
      const warnings = this.getSetting<Record<string, SantaWarning>>(`santa-warnings:${activity.id}`) ?? {}
      const closesAt = confirmationClosesAt(config.confirmationDueAt)
      const emails = this.secretSantaEmails(activity.id)
      const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
      if (
        draw &&
        !draw.held &&
        closesAt !== null &&
        now >= Date.parse(config.confirmationDueAt) &&
        now < closesAt
      ) {
        for (const { userId, userName } of this.listResponses(activity.id)) {
          const warning = warnings[userId]
          const to = emails.get(userId)
          if (
            to &&
            draw.assignments[userId] &&
            !Object.hasOwn(confirmed, userId) &&
            warning?.deadline === config.confirmationDueAt &&
            warning.sentAt === null
          ) {
            mails.push({
              activityId: activity.id,
              userId,
              to,
              name: userName.split(" ")[0] || userName,
              kind: "confirmation-reminder",
              deadline: warning.deadline,
              closesAt,
            })
          }
        }
      }
      const removed = this.getSetting<Record<string, SantaRemoval>>(`santa-removed:${activity.id}`) ?? {}
      for (const [userId, person] of Object.entries(removed)) {
        if (person.email && person.sentAt === null)
          mails.push({
            activityId: activity.id,
            userId,
            to: person.email,
            name: person.name.split(" ")[0] || person.name,
            kind: "removed",
            deadline: person.deadline,
            closesAt: person.closesAt,
          })
      }
    }
    return mails
  }

  markSecretSantaStatusMailSent(mail: SecretSantaStatusMail) {
    const key = `santa-${mail.kind === "removed" ? "removed" : "warnings"}:${mail.activityId}`
    const records = this.getSetting<Record<string, SantaWarning | SantaRemoval>>(key) ?? {}
    const record = records[mail.userId]
    if (record?.deadline === mail.deadline) {
      record.sentAt = Date.now()
      this.setSetting(key, records)
    }
  }

  /** Draw emails still to send: one per participant with an address and a match, once each. */
  pendingSecretSantaMails(): SecretSantaMail[] {
    const mails: SecretSantaMail[] = []
    for (const activity of this.runningSecretSantas()) {
      const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
      if (!draw || draw.held) continue
      const config = secretSanta.configSchema.parse(activity.config)
      const sent = new Set(this.getSetting<string[]>(`santa-mail:${activity.id}`) ?? [])
      const emails = this.secretSantaEmails(activity.id)
      for (const { userId, userName } of this.listResponses(activity.id)) {
        const email = emails.get(userId)
        if (!email || sent.has(userId) || !draw.assignments[userId]) continue
        mails.push({
          activityId: activity.id,
          userId,
          to: email,
          name: userName.split(" ")[0] || userName,
          exchange: config.exchange,
          budget: config.budget,
          drawnAt: draw.drawnAt,
        })
      }
    }
    return mails
  }

  /** "Your person withdrew, you have a new one" emails still to send. */
  pendingSecretSantaReassignMails(): SecretSantaReassignMail[] {
    const mails: SecretSantaReassignMail[] = []
    for (const activity of this.runningSecretSantas()) {
      const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activity.id}`)
      const notices = this.getSetting<SecretSantaReassignNotice[]>(`santa-reassign:${activity.id}`) ?? []
      if (!draw || !notices.length) continue
      const emails = this.secretSantaEmails(activity.id)
      const responses = this.listResponses(activity.id)
      for (const notice of notices) {
        const giver = responses.find((r) => r.userId === notice.giverId)
        const to = emails.get(notice.giverId)
        if (!giver || !to) continue
        mails.push({
          activityId: activity.id,
          userId: notice.giverId,
          to,
          name: giver.userName.split(" ")[0] || giver.userName,
          withdrawnName: notice.withdrawnName,
          hasNewMatch: Boolean(draw.assignments[notice.giverId]),
          at: notice.at,
          ...(notice.reason ? { reason: notice.reason } : {}),
        })
      }
    }
    return mails
  }

  markSecretSantaReassignSent(activityId: string, giverId: string, at: number) {
    const notices = this.getSetting<SecretSantaReassignNotice[]>(`santa-reassign:${activityId}`) ?? []
    this.setSetting(
      `santa-reassign:${activityId}`,
      notices.filter((notice) => !(notice.giverId === giverId && notice.at === at)),
    )
  }

  markSecretSantaMailSent(activityId: string, userId: string, drawnAt: number) {
    const draw = this.getSetting<SecretSantaDraw>(`santa-draw:${activityId}`)
    if (!draw || draw.drawnAt !== drawnAt) return
    const sent = this.getSetting<string[]>(`santa-mail:${activityId}`) ?? []
    if (!sent.includes(userId)) this.setSetting(`santa-mail:${activityId}`, [...sent, userId])
    this.events.emit("results", activityId)
  }

  private deleteSecretSantaDraws(activityId: string) {
    for (const key of ["confirmed", "warnings", "removed", "archived", "letter-edited"])
      this.db.prepare("DELETE FROM settings WHERE key = ?").run(`santa-${key}:${activityId}`)
    this.db.prepare("DELETE FROM settings WHERE key = ?").run(`santa-reassign:${activityId}`)
    this.db.prepare("DELETE FROM settings WHERE key = ?").run(`santa-mail:${activityId}`)
    this.db.prepare("DELETE FROM settings WHERE key = ?").run(`santa-draw:${activityId}`)
    this.db.prepare("DELETE FROM settings WHERE key = ?").run(`santa-gadget:${activityId}`)
  }

  // ---- stages ----------------------------------------------------------------------------

  listStages(): NamedStage[] {
    const rows = this.db.prepare("SELECT * FROM stages ORDER BY position, created_at, id").all()
    return (rows as unknown as StageRow[]).map(toNamedStage)
  }

  getNamedStage(id: string): NamedStage | undefined {
    const row = this.db.prepare("SELECT * FROM stages WHERE id = ?").get(id)
    return row ? toNamedStage(row as unknown as StageRow) : undefined
  }

  requireNamedStage(id: string): NamedStage {
    const stage = this.getNamedStage(id)
    if (!stage) throw new StoreError(404, `No stage "${id}"`)
    return stage
  }

  /** The stage `activityId` is on, if any: an activity is on one stage at a time. */
  stageShowing(activityId: string): NamedStage | undefined {
    const row = this.db.prepare("SELECT * FROM stages WHERE activity_id = ?").get(activityId)
    return row ? toNamedStage(row as unknown as StageRow) : undefined
  }

  /** A new stage, empty, above all the others: a narrower audience usually comes first. */
  createStage(input: { name: string; audience: StageAudience }): NamedStage {
    const { top } = this.db.prepare("SELECT MIN(position) AS top FROM stages").get() as { top: number | null }
    const stage: NamedStage = {
      id: randomUUID(),
      name: requireStageName(input.name),
      position: (top ?? 1) - 1,
      audience: this.checkAudience(input.audience, null),
      activityId: null,
      status: "closed",
      changedAt: Date.now(),
      createdAt: Date.now(),
    }
    this.db
      .prepare(
        "INSERT INTO stages (id, name, position, audience, audience_activity_id, audience_emails, activity_id, status, changed_at, created_at) VALUES (?, ?, ?, ?, ?, ?, NULL, 'closed', ?, ?)",
      )
      .run(
        stage.id,
        stage.name,
        stage.position,
        ...audienceColumns(stage.audience),
        stage.changedAt,
        stage.createdAt,
      )
    this.events.emit("stages")
    return stage
  }

  /** Renames a stage or changes its audience. The main one is for everybody, always. */
  updateStage(id: string, patch: { name?: string; audience?: StageAudience }): NamedStage {
    const stage = this.requireNamedStage(id)
    if (id === MAIN_STAGE && patch.audience && patch.audience.kind !== "everyone")
      throw new StoreError(409, "The main stage is for everybody: make a new stage for a narrower audience")
    const updated: NamedStage = {
      ...stage,
      name: patch.name === undefined ? stage.name : requireStageName(patch.name),
      audience: patch.audience ? this.checkAudience(patch.audience, stage.audience) : stage.audience,
    }
    this.db
      .prepare(
        "UPDATE stages SET name = ?, audience = ?, audience_activity_id = ?, audience_emails = ? WHERE id = ?",
      )
      .run(updated.name, ...audienceColumns(updated.audience), id)
    this.events.emit("stages")
    return updated
  }

  /** Puts the stages in this order, first first. Every stage must be listed once. */
  orderStages(ids: string[]): NamedStage[] {
    const current = this.listStages().map((stage) => stage.id)
    if (
      ids.length !== current.length ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !current.includes(id))
    )
      throw new StoreError(400, "List every stage once, in the new order")
    const move = this.db.prepare("UPDATE stages SET position = ? WHERE id = ?")
    this.db.exec("BEGIN")
    try {
      for (const [index, id] of ids.entries()) move.run(index, id)
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.events.emit("stages")
    return this.listStages()
  }

  /** Deletes a stage; what was on it just leaves. The main stage stays. */
  deleteStage(id: string): void {
    const stage = this.requireNamedStage(id)
    if (id === MAIN_STAGE) throw new StoreError(409, "The main stage cannot be deleted")
    this.db.prepare("DELETE FROM stages WHERE id = ?").run(stage.id)
    this.events.emit("stages")
  }

  private checkAudience(audience: StageAudience, before: StageAudience | null): StageAudience {
    if (audience.kind !== "people") return { kind: audience.kind }
    const source = audience.activityId ? this.requireActivity(audience.activityId) : null
    // A new source must be in use; one the stage already had may stay, archived or not.
    const kept = before?.kind === "people" && before.activityId === source?.id
    if (source && !kept) this.assertNotArchived(source)
    const activityId = source?.id ?? null
    const emails = normalizeEmails(audience.emails)
    if (!activityId && emails.length === 0)
      throw new StoreError(400, "Choose whose participants see this stage, or list some emails")
    return { kind: "people", activityId, emails }
  }

  /** Whether `viewer` is in the audience of `stage`. */
  canSeeStage(stage: NamedStage, viewer: Viewer): boolean {
    const { audience } = stage
    if (audience.kind === "everyone") return true
    if (audience.kind === "members") return viewer.canParticipate === true || viewer.isAdmin === true
    if (
      viewer.email &&
      viewer.emailVerified === true &&
      audience.emails.includes(normalizeEmail(viewer.email))
    )
      return true
    if (audience.activityId === null) return false
    return Boolean(
      this.db
        .prepare("SELECT 1 FROM responses WHERE activity_id = ? AND user_id = ?")
        .get(audience.activityId, viewer.id),
    )
  }

  /** The stages `viewer` sees with something on them, first the one that comes first. */
  stagesFor(viewer: Viewer): { stage: NamedStage; activity: Activity }[] {
    return this.listStages().flatMap((stage) => {
      const activity = stage.activityId ? this.getActivity(stage.activityId) : undefined
      // An activity's own audience (a Secret Santa's, or one saved before stages) narrows it further.
      return activity && this.canSeeStage(stage, viewer) && this.canSee(activity, viewer)
        ? [{ stage, activity }]
        : []
    })
  }

  /** The main stage, as presentations know it, with the running presentation. */
  getStage(): Stage {
    const main = this.getNamedStage(MAIN_STAGE)
    return {
      activityId: main?.activityId ?? null,
      status: main?.status ?? "closed",
      changedAt: main?.changedAt ?? 0,
      presentationId: this.getSetting<string | null>("presentation") ?? null,
    }
  }

  /** Puts an activity on the main stage. */
  setStage(idOrSlug: string, status: StageStatus): Stage {
    this.putOnStage(MAIN_STAGE, idOrSlug, status)
    return this.getStage()
  }

  /**
   * Puts an activity on a stage (replacing whatever was there) and opens or closes it. It leaves
   * the stage it was on: one place at a time. On the main stage, a presentation group's activity
   * makes it the running presentation; a live group's, or any on another stage, leaves that be.
   */
  putOnStage(stageId: string, idOrSlug: string, status: StageStatus, from?: string | null): NamedStage {
    const stage = this.requireNamedStage(stageId)
    const activity = this.requireActivity(idOrSlug)
    // `from`: the stage the caller saw it on (null: none). Refused if it moved meanwhile.
    if (from !== undefined && (this.stageShowing(activity.id)?.id ?? null) !== from)
      throw new StoreError(409, "This activity moved to another stage meanwhile: look again before acting")
    this.assertNotArchived(activity)
    // Not even closed: a stage's audience would see it, whoever its own audience is.
    if (activity.type === secretSanta.type)
      throw new StoreError(409, "Secret Santa runs off stage: make it visible on the home page instead")
    const group = activity.presentationId ? this.getPresentation(activity.presentationId) : undefined
    if (status === "open") this.assertCanOpen(activity)
    const now = Date.now()
    const before = this.stageShowing(activity.id)
    // Both are written before either is announced, so phones never see it on neither or on both.
    this.db.exec("BEGIN")
    try {
      if (status === "open") this.markOpened(activity.id)
      if (before && before.id !== stage.id) this.writeStageRow(before.id, null, "closed", now)
      this.writeStageRow(stage.id, activity.id, status, now)
      // Only the main stage, the one slides drive, starts a presentation for every phone.
      if (stage.id === MAIN_STAGE && group?.mode === "presentation") this.setSetting("presentation", group.id)
      this.db.exec("COMMIT")
    } catch (error) {
      this.db.exec("ROLLBACK")
      throw error
    }
    this.announceStages(stage.id === MAIN_STAGE || before?.id === MAIN_STAGE)
    return this.requireNamedStage(stage.id)
  }

  /** Starts (or with null, ends) a presentation: the audience sees its leaderboard between activities. */
  setStagePresentation(idOrSlug: string | null): Stage {
    const group = idOrSlug ? this.requirePresentation(idOrSlug) : null
    if (group?.archivedAt)
      throw new StoreError(409, `"${group.title}" is archived: restore it before starting it`)
    if (group?.mode === "live")
      throw new StoreError(409, `"${group.title}" runs live from the admin page, not as a presentation`)
    this.setSetting("presentation", group?.id ?? null)
    this.announceStages(true)
    return this.getStage()
  }

  /** Opens or closes what is on the main stage, without changing it. */
  setStageStatus(status: StageStatus): Stage {
    this.setStatusOn(MAIN_STAGE, status)
    return this.getStage()
  }

  /** Opens or closes what is on a stage, without changing it. */
  setStatusOn(stageId: string, status: StageStatus, expected?: string): NamedStage {
    const stage = this.requireNamedStage(stageId)
    if (!stage.activityId) throw new StoreError(409, "Nothing is on this stage")
    this.assertOccupant(stage, expected)
    return this.putOnStage(stage.id, stage.activityId, status)
  }

  /**
   * With `expected` (an activity id or slug), refuses to act if something else is on the stage now:
   * another admin may have changed it since the button was drawn.
   */
  private assertOccupant(stage: NamedStage, expected: string | undefined) {
    if (expected === undefined) return
    const wanted = this.getActivity(expected)?.id
    if (!wanted || wanted !== stage.activityId)
      throw new StoreError(409, "Something else is on this stage now: look again before acting")
  }

  /** Back to the idle screen on the main stage. */
  clearStage(): Stage {
    this.clearStageOn(MAIN_STAGE)
    return this.getStage()
  }

  /** Takes what is on a stage off it. */
  clearStageOn(stageId: string, expected?: string): NamedStage {
    const stage = this.requireNamedStage(stageId)
    this.assertOccupant(stage, expected)
    this.writeStageRow(stage.id, null, "closed", Date.now())
    this.announceStages(stage.id === MAIN_STAGE)
    return this.requireNamedStage(stage.id)
  }

  /** The main stage as phones received it before named stages; kept for the API's `results`. */
  getAudienceStage(): AudienceStage {
    const stage = this.getStage()
    const activity = stage.activityId ? this.getActivity(stage.activityId) : undefined
    return {
      status: stage.status,
      changedAt: stage.changedAt,
      activity: activity ? this.toAudienceActivity(activity) : null,
    }
  }

  /** `activity` as phones receive it, null for an unknown type. */
  toAudienceActivity(activity: Activity): AudienceActivity | null {
    const definition = getActivityDefinition(activity.type)
    if (!definition) return null
    return {
      id: activity.id,
      type: activity.type,
      name: activity.publicName,
      config: definition.audienceConfig ? definition.audienceConfig(activity.config) : activity.config,
      membersOnly: activity.membersOnly,
      countsToLeaderboard: activity.countsToLeaderboard,
    }
  }

  /**
   * Whether a stage with something on it is reserved to the participants of `activityId`: then
   * their sign-ups and withdrawals change what phones show.
   */
  isShownAudienceSource(activityId: string): boolean {
    return Boolean(
      this.db
        .prepare(
          `SELECT 1 FROM stages WHERE audience = 'people' AND audience_activity_id = ?1 AND activity_id IS NOT NULL
           UNION ALL
           SELECT 1 FROM stages JOIN activities ON activities.id = stages.activity_id
             WHERE activities.audience_activity_id = ?1`,
        )
        .get(activityId),
    )
  }

  /** Whether answers are open on `activity`: it is on a stage, open. */
  acceptsAnswers(activity: Activity): boolean {
    return this.stageShowing(activity.id)?.status === "open"
  }

  /** Draws and reveals need the activity in front of people: on a stage. */
  private assertLive(activity: Activity) {
    if (!this.stageShowing(activity.id)) throw new StoreError(409, "Put this activity on a stage first")
  }

  /**
   * Closes answers on `activity` wherever it is, inside the transaction that decides it. Returns
   * what announces the change, to call once committed.
   */
  private closeAnswers(activity: Activity, at: number): () => void {
    const stage = this.stageShowing(activity.id)
    if (!stage) return () => {}
    this.writeStageRow(stage.id, activity.id, "closed", at)
    return () => this.announceStages(stage.id === MAIN_STAGE)
  }

  /** Tells phones and admins that what `activityId` shows changed, if it is on a stage. */
  private announceStageOf(activityId: string) {
    const stage = this.stageShowing(activityId)
    if (stage) this.announceStages(stage.id === MAIN_STAGE)
  }

  /** `stages` for everybody, and `stage` too when the main stage or the presentation changed. */
  private announceStages(main: boolean) {
    if (main) this.events.emit("stage", this.getStage())
    this.events.emit("stages")
  }

  /** Speed points count from the first time answers open in a round. */
  private markOpened(activityId: string) {
    if (this.getSetting(`opened-at:${activityId}`) === undefined)
      this.setSetting(`opened-at:${activityId}`, Date.now())
  }

  private writeStageRow(id: string, activityId: string | null, status: StageStatus, changedAt: number) {
    this.db
      .prepare("UPDATE stages SET activity_id = ?, status = ?, changed_at = ? WHERE id = ?")
      .run(activityId, status, changedAt, id)
  }

  // ---- presence -------------------------------------------------------------------------

  /** Counts `userId` as having the audience page open until the returned function is called. */
  join(userId: string): () => void {
    this.present.set(userId, (this.present.get(userId) ?? 0) + 1)
    this.events.emit("presence")
    let left = false
    return () => {
      if (left) return
      left = true
      const remaining = (this.present.get(userId) ?? 1) - 1
      if (remaining > 0) this.present.set(userId, remaining)
      else this.present.delete(userId)
      this.events.emit("presence")
    }
  }

  getAudienceCounts(): AudienceCounts {
    const activityId = this.getStage().activityId
    const activity = activityId ? this.getActivity(activityId) : undefined
    const answered = activity
      ? (
          this.db
            .prepare("SELECT COUNT(*) AS answered FROM responses WHERE activity_id = ?")
            .get(activity.id) as { answered: number }
        ).answered
      : 0
    return { connected: this.present.size, answered, activity: activity?.slug ?? null }
  }

  // ---- api key ---------------------------------------------------------------------------

  getApiKey(): string {
    return this.getSetting<string>("apiKey") ?? this.regenerateApiKey()
  }

  regenerateApiKey(): string {
    const key = `la_${randomBytes(24).toString("base64url")}`
    this.setSetting("apiKey", key)
    return key
  }

  // ---- theme -----------------------------------------------------------------------------

  /**
   * What the admins chose for the audience page: a theme (see `src/shared/themes.ts`), or "auto",
   * the theme of the time of year (see `src/shared/theme-calendar.ts`). Automatic unless set.
   */
  getThemeChoice(): ThemeChoice {
    const theme = this.getSetting<string>("theme")
    return isReadyTheme(theme) ? theme : "auto"
  }

  /** The look of the audience page right now: the chosen theme, or the one of the day in Milan. */
  getTheme(now = new Date()): Theme {
    const choice = this.getThemeChoice()
    return choice === "auto" ? seasonalTheme(now, this.getThemeCalendar()) : choice
  }

  /**
   * The automatic choice's calendar: the admins' own (Settings), or the default one. Anything
   * unreadable in it is skipped.
   */
  getThemeCalendar(): CalendarPeriod[] {
    const saved = this.getSetting<unknown>("themeCalendar")
    return Array.isArray(saved) ? saved.filter(isCalendarPeriod) : DEFAULT_CALENDAR
  }

  /** Whether the admins changed the calendar (otherwise it is the default one). */
  hasOwnThemeCalendar(): boolean {
    return Array.isArray(this.getSetting<unknown>("themeCalendar"))
  }

  /** Saves the admins' calendar, in their order (the higher a period, the more it wins); null resets it. */
  setThemeCalendar(periods: CalendarPeriod[] | null): CalendarPeriod[] {
    if (periods === null) {
      this.db.prepare("DELETE FROM settings WHERE key = 'themeCalendar'").run()
      return DEFAULT_CALENDAR
    }
    const wrong = periods.findIndex((period) => !isCalendarPeriod(period))
    if (wrong >= 0) throw new StoreError(400, `Calendar period ${wrong + 1} is not valid`)
    this.setSetting("themeCalendar", periods)
    return periods
  }

  /** The wishes shown on the day of a feast: the admins' own (Settings), or the default ones. */
  getGreetings(): Greeting[] {
    const saved = this.getSetting<unknown>("themeGreetings")
    return Array.isArray(saved) ? saved.filter(isGreeting) : DEFAULT_GREETINGS
  }

  /** Whether the admins changed the wishes (otherwise they are the default ones). */
  hasOwnGreetings(): boolean {
    return Array.isArray(this.getSetting<unknown>("themeGreetings"))
  }

  /** Saves the admins' wishes, in their order (the higher one wins); null resets them. */
  setGreetings(greetings: Greeting[] | null): Greeting[] {
    if (greetings === null) {
      this.db.prepare("DELETE FROM settings WHERE key = 'themeGreetings'").run()
      return DEFAULT_GREETINGS
    }
    const wrong = greetings.findIndex((greeting) => !isGreeting(greeting))
    if (wrong >= 0) throw new StoreError(400, `Greeting ${wrong + 1} is not valid`)
    this.setSetting("themeGreetings", greetings)
    return greetings
  }

  setTheme(choice: ThemeChoice): ThemeChoice {
    // Only themes the audience page can draw: anything else would read back as automatic.
    if (choice !== "auto" && !isReadyTheme(choice))
      throw new StoreError(400, `Theme "${choice}" is not available`)
    this.setSetting("theme", choice)
    return choice
  }

  /** Audience rankings are opt-in, independently of scoring and presentation results. */
  getShowLeaderboard(): boolean {
    return this.getSetting<boolean>("showLeaderboard") === true
  }

  setShowLeaderboard(show: boolean): boolean {
    this.setSetting("showLeaderboard", show)
    this.events.emit("stage", this.getStage())
    return show
  }

  // ---- settings --------------------------------------------------------------------------

  private getSetting<T>(key: string): T | undefined {
    const row = this.db.prepare("SELECT value FROM settings WHERE key = ?").get(key) as
      | { value: string }
      | undefined
    return row ? (JSON.parse(row.value) as T) : undefined
  }

  private setSetting(key: string, value: unknown) {
    this.db
      .prepare(
        "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value",
      )
      .run(key, JSON.stringify(value))
  }
}

/**
 * Secret Santa runs off stage for weeks and never scores: it belongs to no presentation, so a
 * presentation's reset or leaderboard never reaches its letters and draw.
 */
/** Whether only some people see `activity`. */
export function isRestricted(activity: Activity): boolean {
  return activity.audienceActivityId !== null || activity.audienceEmails.length > 0
}

/** Trimmed; blank means none. */
function normalizeName(name: string | null | undefined): string | null {
  return name?.trim() || null
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/** Trimmed, lower case, without blanks or repeats. */
function normalizeEmails(emails: string[]): string[] {
  return [...new Set(emails.map(normalizeEmail).filter(Boolean))]
}

/** A Secret Santa never scores: it may sit in a group, but stays off its leaderboard. */
function offStageFields(type: string): Partial<Pick<Activity, "countsToLeaderboard">> {
  return type === secretSanta.type ? { countsToLeaderboard: false } : {}
}

/**
 * Only a Secret Santa takes a new audience of its own: everything else reaches people through a
 * stage's. An audience saved before stages still applies, and can be kept as is or removed.
 */
function assertOwnAudience(type: string, before: Activity | null, after: Activity) {
  if (type === secretSanta.type || !isRestricted(after)) return
  if (
    before &&
    before.audienceActivityId === after.audienceActivityId &&
    JSON.stringify(before.audienceEmails) === JSON.stringify(after.audienceEmails)
  )
    return
  throw new StoreError(
    400,
    "Only a Secret Santa has an audience of its own: put the activity on a stage for the people who should see it",
  )
}

/** A config without what only changes how phones show it (the reveal animation). */
function gameRules(config: unknown): unknown {
  if (!config || typeof config !== "object") return config
  const { reveal: _, ...rules } = config as Record<string, unknown>
  return rules
}

function publicDraw(draw: AnySavedDraw | undefined): object | null {
  if (!draw) return null
  const { winnerUserId: _, ...rest } = draw
  return rest
}

interface PresentationRow {
  id: string
  slug: string
  title: string
  mode: string
  archived_at: number | null
  created_at: number
}

function toPresentation(row: PresentationRow): Presentation {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    mode: row.mode === "live" ? "live" : "presentation",
    archivedAt: row.archived_at,
    createdAt: row.created_at,
  }
}

interface StageRow {
  id: string
  name: string
  position: number
  audience: string
  audience_activity_id: string | null
  audience_emails: string
  activity_id: string | null
  status: StageStatus
  changed_at: number
  created_at: number
}

function toNamedStage(row: StageRow): NamedStage {
  const audience: StageAudience =
    row.audience === "members"
      ? { kind: "members" }
      : row.audience === "people"
        ? { kind: "people", activityId: row.audience_activity_id, emails: JSON.parse(row.audience_emails) }
        : { kind: "everyone" }
  return {
    id: row.id,
    name: row.name,
    position: row.position,
    audience,
    activityId: row.activity_id,
    status: row.status === "open" ? "open" : "closed",
    changedAt: row.changed_at,
    createdAt: row.created_at,
  }
}

/** The `audience`, `audience_activity_id` and `audience_emails` columns of a stage. */
function audienceColumns(audience: StageAudience): [string, string | null, string] {
  return audience.kind === "people"
    ? ["people", audience.activityId, JSON.stringify(audience.emails)]
    : [audience.kind, null, "[]"]
}

function requireStageName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) throw new StoreError(400, "Give the stage a name")
  if (trimmed.length > 60) throw new StoreError(400, "Keep the stage name within 60 characters")
  return trimmed
}

function toActivity(row: ActivityRow): Activity {
  return {
    id: row.id,
    slug: row.slug,
    type: row.type,
    title: row.title,
    config: JSON.parse(row.config),
    presentationId: row.presentation_id,
    membersOnly: row.members_only === 1,
    audienceActivityId: row.audience_activity_id,
    audienceEmails: JSON.parse(row.audience_emails),
    publicName: row.public_name,
    countsToLeaderboard: row.counts_to_leaderboard === 1,
    archivedAt: row.archived_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

const LEAVE_LABELS: Record<SantaLeaveReason, string> = {
  withdrawn: "Ritirato",
  unconfirmed: "Non confermato",
  admin: "Rimosso",
}

/**
 * One audit change per letter field that differs; `before` is null when the old letter is unknown.
 * The audit history outlives a reset, so it never keeps the letter text, only that it changed.
 */
function entryChanges(
  userId: string,
  name: string,
  before: SecretSantaEntry | null,
  after: SecretSantaEntry,
): SantaAdminChange[] {
  const yesNo = (value: boolean) => (value ? "Sì" : "No")
  const text = (value: string, label: string) => (value.trim() ? label : "Vuoto")
  const changes: SantaAdminChange[] = []
  for (const [field, key] of [
    ["Cose che ama", "likes"],
    ["Meglio di no", "dislikes"],
  ] as const)
    if (before?.[key] !== after[key])
      changes.push({
        userId,
        name,
        field,
        before: before ? text(before[key], "Testo precedente") : null,
        after: text(after[key], "Testo aggiornato"),
      })
  if (before?.gadget !== after.gadget)
    changes.push({
      userId,
      name,
      field: "Adesione gadget",
      before: before ? yesNo(before.gadget) : null,
      after: yesNo(after.gadget),
    })
  return changes
}

/** Whether `assignments` takes everybody in `ids` around one cycle, nobody to themselves. */
function isSingleCycle(ids: string[], assignments: Record<string, string | null>) {
  if (ids.length < 2) return ids.every((id) => assignments[id] === null)
  const seen = new Set<string>()
  let current = ids[0] as string
  while (!seen.has(current)) {
    seen.add(current)
    const next = assignments[current]
    if (!next || next === current || !ids.includes(next)) return false
    current = next
  }
  return seen.size === ids.length && current === ids[0]
}
