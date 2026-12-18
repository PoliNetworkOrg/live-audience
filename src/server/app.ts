import { timingSafeEqual } from "node:crypto"
import { EventEmitter } from "node:events"
import { Hono, type MiddlewareHandler } from "hono"
import { cors } from "hono/cors"
import { HTTPException } from "hono/http-exception"
import { z } from "zod"
import { activityDefinitions } from "../activities/registry.ts"
import {
  CALENDAR_THEMES,
  dayInMilan,
  EASTER_REACH,
  GREETING_MAX,
  greetingOfDay,
  isMonthDay,
  sameList,
  seasonalTheme,
  WEEKDAY_NTHS,
  WEEKDAY_REACH,
} from "../shared/theme-calendar.ts"
import { READY_THEMES, type ThemeId } from "../shared/themes.ts"
import type { AuthVariables, SessionUser } from "./auth.ts"
import { sse, throttleByKey } from "./sse.ts"
import {
  GROUP_MODES,
  isRestricted,
  MAIN_STAGE,
  type NamedStage,
  type Stage,
  type Store,
  StoreError,
} from "./store.ts"

type AppEnv = { Variables: AuthVariables }

const stageBody = z.object({
  activity: z.string().min(1),
  status: z.enum(["open", "closed"]).default("open"),
  /** Optional: the stage the caller saw the activity on (null: none), refused if it moved since. */
  from: z.string().min(1).nullable().optional(),
})
const stagePresentationBody = z.object({ presentation: z.string().min(1).nullable() })
const stageAudienceBody = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("everyone") }),
  z.object({ kind: z.literal("members") }),
  z.object({
    kind: z.literal("people"),
    /** The activity whose participants see the stage, by id or slug. */
    activity: z.string().min(1).nullable().default(null),
    emails: z.array(z.email().max(320)).max(2000).default([]),
  }),
])
const stageNameBody = z.string().trim().min(1, "Give the stage a name").max(60)
const createStageBody = z.object({ name: stageNameBody, audience: stageAudienceBody })
const updateStageBody = z.object({ name: stageNameBody.optional(), audience: stageAudienceBody.optional() })
// No count limit: every stage must be listed, however many were created or migrated.
const orderStagesBody = z.object({ order: z.array(z.string().min(1)).min(1) })
/** Optional: the activity the caller sees on the stage, so a stale button does not hit another. */
const occupantBody = z.object({ activity: z.string().min(1).optional() })
const createActivityBody = z.object({
  type: z.string(),
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(80),
  // Every activity belongs to a group (a "presentation" in the API).
  presentationId: z.string().min(1, "Choose a group"),
  membersOnly: z.boolean().optional(),
  audienceActivityId: z.string().nullable().optional(),
  audienceEmails: z.array(z.email().max(320)).max(2000).optional(),
  publicName: z.string().trim().max(120).nullable().optional(),
  countsToLeaderboard: z.boolean().optional(),
})
const updateActivityBody = z.object({
  type: z.string().optional(),
  presentationId: z.string().min(1, "Choose a group").optional(),
  membersOnly: z.boolean().optional(),
  audienceActivityId: z.string().nullable().optional(),
  audienceEmails: z.array(z.email().max(320)).max(2000).optional(),
  publicName: z.string().trim().max(120).nullable().optional(),
  countsToLeaderboard: z.boolean().optional(),
  title: z.string().trim().min(1).max(200).optional(),
  slug: z.string().trim().min(1).max(80).optional(),
  config: z.unknown().optional(),
})
const presentationBody = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(80),
  mode: z.enum(GROUP_MODES).optional(),
})
const archiveBody = z.object({ archived: z.boolean() })
// `theme` picks one of the ready themes; `{ christmas }` is the older on/off switch, still accepted.
const themeBody = z.union([
  z.object({ theme: z.enum(["auto", ...READY_THEMES] as ["auto", ...ThemeId[]]) }),
  z.object({ christmas: z.boolean() }),
])
const calendarTheme = z.enum(CALENDAR_THEMES as [ThemeId, ...ThemeId[]])
const monthDay = z.string().refine(isMonthDay, "Expected a date as MM-DD")
const easterDays = z.number().int().min(-EASTER_REACH).max(EASTER_REACH)
const weekdayDays = z.number().int().min(-WEEKDAY_REACH).max(WEEKDAY_REACH)
/** The days of a period or a wish (see `CalendarDays`), each with `extra` fields of its own. */
function calendarDays<T extends z.ZodRawShape>(extra: T) {
  return z.discriminatedUnion("kind", [
    z.object({ ...extra, kind: z.literal("fixed"), from: monthDay, to: monthDay }),
    z.object({ ...extra, kind: z.literal("easter"), from: easterDays, to: easterDays }),
    z.object({
      ...extra,
      kind: z.literal("weekday"),
      month: z.number().int().min(1).max(12),
      nth: z.union(
        WEEKDAY_NTHS.map((n) => z.literal(n)) as [z.ZodLiteral<number>, ...z.ZodLiteral<number>[]],
      ),
      weekday: z.number().int().min(0).max(6),
      from: weekdayDays,
      to: weekdayDays,
    }),
  ])
}
/** A list of periods or wishes, at most 100; spans counted from a day must end after they start. */
function calendarList<T extends z.ZodRawShape>(extra: T) {
  return z
    .array(calendarDays(extra))
    .max(100)
    .refine(
      (items) =>
        (items as { kind: string; from: unknown; to: unknown }[]).every(
          (item) => item.kind === "fixed" || (item.from as number) <= (item.to as number),
        ),
      "A period counted from Easter or a weekday must end after it starts",
    )
}
const calendarReset = z.object({ previous: z.array(z.unknown()).optional() })
const calendarBody = z.object({
  /** The calendar the editor started from, if it says: the save is refused if it changed since. */
  previous: z.array(z.unknown()).optional(),
  periods: calendarList({ theme: calendarTheme }),
})
const greetingText = z.string().trim().min(1).max(GREETING_MAX)
const greetingsBody = z.object({
  /** The wishes the editor started from, if it says: the save is refused if they changed since. */
  previous: z.array(z.unknown()).optional(),
  greetings: calendarList({ text: greetingText }),
})
const respondBody = z.object({ activityId: z.string(), response: z.unknown() })
const santaAdminEdit = z.object({
  revision: z.string().regex(/^[a-f0-9]{64}$/),
  reason: z.string().trim().min(1).max(500),
})
const santaAssignments = santaAdminEdit.extend({
  assignments: z.record(z.string().min(1).max(200), z.string().min(1).max(200).nullable()),
})
const santaConfirmation = santaAdminEdit.extend({ confirmed: z.boolean() })
/** The letter itself is validated by the store against the activity's response schema. */
const santaEntryEdit = santaAdminEdit.extend({ entry: z.unknown() })
const santaReadmission = santaEntryEdit.extend({
  giverId: z.string().min(1).max(200).nullable().optional(),
  confirmed: z.boolean().default(false),
})
const santaRemoval = z.object({
  reason: z.string().trim().min(1).max(500).default("Rimozione dagli organizzatori"),
  revision: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
})

async function parseBody<T>(c: { req: { json: () => Promise<unknown> } }, schema: z.ZodType<T>): Promise<T> {
  const body = await c.req.json().catch(() => ({}))
  const parsed = schema.safeParse(body)
  if (!parsed.success) throw new StoreError(400, "Invalid request body", parsed.error.issues)
  return parsed.data
}

/**
 * A body that may be left out: none at all reads as `{}`, but one that is there and is not JSON is
 * refused, so a broken conditional request never passes as an unconditional one.
 */
async function parseOptionalBody<T>(
  c: { req: { text: () => Promise<string> } },
  schema: z.ZodType<T>,
): Promise<T> {
  const text = await c.req.text()
  let body: unknown = {}
  if (text.trim() !== "") {
    try {
      body = JSON.parse(text)
    } catch {
      throw new StoreError(400, "Invalid request body")
    }
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) throw new StoreError(400, "Invalid request body", parsed.error.issues)
  return parsed.data
}

export function createApp({ store, session }: { store: Store; session: MiddlewareHandler<AppEnv> }) {
  const app = new Hono<AppEnv>()

  app.onError((error, c) => {
    if (error instanceof StoreError)
      return c.json({ error: error.message, details: error.details }, error.status)
    if (error instanceof HTTPException) return c.json({ error: error.message }, error.status)
    console.error(error)
    return c.json({ error: "Internal error" }, 500)
  })

  app.get("/healthz", (c) => c.text("ok"))

  // ---- guards ----------------------------------------------------------------------------

  const requireUser =
    (check: (user: SessionUser) => boolean): MiddlewareHandler<AppEnv> =>
    async (c, next) => {
      const user = c.get("user")
      if (!user) throw new HTTPException(401, { message: "Sign in first" })
      if (!check(user)) throw new HTTPException(403, { message: "You do not have access" })
      await next()
    }

  const requireApiKey: MiddlewareHandler = async (c, next) => {
    // EventSource cannot send headers, so the key is also accepted as ?key=
    const header = c.req.header("authorization")
    const provided = header?.startsWith("Bearer ") ? header.slice(7) : c.req.query("key")
    const expected = Buffer.from(store.getApiKey())
    if (
      !provided ||
      provided.length !== expected.length ||
      !timingSafeEqual(Buffer.from(provided), expected)
    ) {
      throw new HTTPException(401, { message: "Missing or wrong API key" })
    }
    await next()
  }

  // ---- stage control: the same routes for the admin page and for presentations ------------

  /**
   * Presentations run only the stages for everybody: those for a narrower audience are the
   * admins', so a slide can neither show something there nor release what an admin put there and
   * hand it to everybody. From one stage for everybody to another, moving widens nothing.
   */
  const viaKey = (c: { req: { path: string } }) => c.req.path.startsWith("/api/v1/")
  const assertKeyMayRun = (c: { req: { path: string } }, stageId: string) => {
    if (viaKey(c) && store.requireNamedStage(stageId).audience.kind !== "everyone")
      throw new StoreError(409, "Only admins run a stage for a narrower audience than everybody")
  }
  const assertKeyMayMove = (c: { req: { path: string } }, idOrSlug: string, stageId: string) => {
    assertKeyMayRun(c, stageId)
    if (!viaKey(c)) return
    const activity = store.getActivity(idOrSlug)
    const current = activity ? store.stageShowing(activity.id) : undefined
    if (current && current.id !== stageId && current.audience.kind !== "everyone")
      throw new StoreError(
        409,
        `It is on the stage "${current.name}", for a narrower audience: an admin moves it from there`,
      )
  }

  const control = new Hono()
    .get("/stage", (c) => c.json(describeStage(store, store.getStage())))
    /** Put an activity on stage. `status` defaults to "open". */
    .post("/stage", async (c) => {
      const body = await parseBody(c, stageBody)
      assertKeyMayMove(c, body.activity, MAIN_STAGE)
      return c.json(describeStage(store, store.setStage(body.activity, body.status)))
    })
    .post("/stage/open", (c) => c.json(describeStage(store, store.setStageStatus("open"))))
    .post("/stage/close", (c) => c.json(describeStage(store, store.setStageStatus("closed"))))
    .post("/stage/clear", (c) => c.json(describeStage(store, store.clearStage())))
    /** Starts a presentation (`{ presentation: "<slug>" }`) or ends it (`{ presentation: null }`). */
    .post("/stage/presentation", async (c) => {
      const body = await parseBody(c, stagePresentationBody)
      return c.json(describeStage(store, store.setStagePresentation(body.presentation)))
    })
    .post("/stage/leaderboard", async (c) => {
      const body = await parseBody(c, z.object({ showLeaderboard: z.boolean() }))
      store.setShowLeaderboard(body.showLeaderboard)
      return c.json(describeStage(store, store.getStage()))
    })
    /** Every stage in order, with what is on it. Audiences as counts: emails never leave. */
    .get("/stages", (c) => c.json(describeStages(store, false)))
    /** Put an activity on this stage (`{ activity, status }`), taking it off any other. */
    .post("/stages/:id", async (c) => {
      const body = await parseBody(c, stageBody)
      assertKeyMayMove(c, body.activity, c.req.param("id"))
      return c.json(
        describeOne(store, store.putOnStage(c.req.param("id"), body.activity, body.status, body.from), false),
      )
    })
    .post("/stages/:id/open", async (c) => {
      const { activity } = await parseBody(c, occupantBody)
      assertKeyMayRun(c, c.req.param("id"))
      return c.json(describeOne(store, store.setStatusOn(c.req.param("id"), "open", activity), false))
    })
    .post("/stages/:id/close", async (c) => {
      const { activity } = await parseBody(c, occupantBody)
      assertKeyMayRun(c, c.req.param("id"))
      return c.json(describeOne(store, store.setStatusOn(c.req.param("id"), "closed", activity), false))
    })
    .post("/stages/:id/clear", async (c) => {
      const { activity } = await parseBody(c, occupantBody)
      assertKeyMayRun(c, c.req.param("id"))
      return c.json(describeOne(store, store.clearStageOn(c.req.param("id"), activity), false))
    })
    .get("/activities", (c) => {
      const answers = store.answerCounts()
      return c.json(
        store.listActivities().map((activity) => {
          const {
            id,
            slug,
            type,
            title,
            config,
            presentationId,
            membersOnly,
            audienceActivityId,
            audienceEmails,
            publicName,
            countsToLeaderboard,
            archivedAt,
          } = activity
          return {
            id,
            slug,
            type,
            title,
            publicName,
            config,
            membersOnly,
            /** The stage it is on, with answers open or closed; null: on none. */
            stage: stageOf(store, id),
            // Secret Santa only: who may see it, as a slug and a count, never who they are.
            audienceActivity: audienceActivityId
              ? (store.getActivity(audienceActivityId)?.slug ?? null)
              : null,
            audienceEmailCount: audienceEmails.length,
            restricted: isRestricted(activity),
            countsToLeaderboard,
            presentation: presentationId ? (store.getPresentation(presentationId)?.slug ?? null) : null,
            presentationId,
            /** Archived by itself; `archived` in /presentations tells whether its group is. */
            archived: archivedAt !== null,
            answers: answers.get(id) ?? 0,
          }
        }),
      )
    })
    .get("/presentations", (c) =>
      c.json(
        store.listPresentations().map(({ id, slug, title, mode, archivedAt }) => ({
          id,
          slug,
          title,
          mode,
          archived: archivedAt !== null,
        })),
      ),
    )
    /** How many people have the audience page open, and how many answered what is on stage. */
    .get("/audience", (c) => c.json(store.getAudienceCounts()))
    .get("/presentations/:id/leaderboard", (c) => c.json(store.getLeaderboard(c.req.param("id"))))
    .get("/activities/:id/results", (c) => c.json(store.getResults(c.req.param("id"))))
    .post("/activities/:id/draw", (c) => c.json(store.drawActivity(c.req.param("id"))))
    /** A wheel only: spins it again for one more winner, `after` naming the spin it replaces. */
    .post("/activities/:id/respin", async (c) => {
      const { after } = await parseBody(c, z.object({ after: z.number().int() }))
      return c.json(store.respinWheel(c.req.param("id"), after))
    })
    .post("/activities/:id/reset", (c) => {
      store.resetResponses(c.req.param("id"))
      return c.json(store.getResults(c.req.param("id")))
    })
    /**
     * Live feed: `stage` whenever the main stage changes, `results` whenever an activity's results
     * change (at most a few times per second). Pass ?activity=<slug> to receive results for
     * that activity only; otherwise you get results for whatever is on the main stage.
     * `leaderboard` follows the current presentation's points. `audience` counts who has the
     * audience page open and who answered what is on the main stage. `stages` lists every stage
     * (as `GET /stages`) whenever one changes or its answers do.
     */
    .get("/events", (c) => {
      const only = c.req.query("activity")
      const onlyId = only ? store.requireActivity(only).id : undefined
      return sse(c, (send) => {
        const results = throttleByKey(250, (id) => {
          if (store.getActivity(id)) send("results", store.getResults(id))
        })
        const leaderboard = throttleByKey(250, (id) => {
          if (store.getPresentation(id)) send("leaderboard", store.getLeaderboard(id))
        })
        const audience = throttleByKey(250, () => send("audience", store.getAudienceCounts()))
        const onPresence = () => audience.call("")
        let presentationId = store.getStage().presentationId
        const onStage = (stage: Stage) => {
          send("stage", describeStage(store, stage))
          audience.call("")
          if (!onlyId && stage.activityId) results.call(stage.activityId)
          if (stage.presentationId && stage.presentationId !== presentationId)
            leaderboard.call(stage.presentationId)
          presentationId = stage.presentationId
        }
        const onLeaderboard = (id: string) => {
          if (id === store.getStage().presentationId) leaderboard.call(id)
        }
        const onResults = (id: string) => {
          if (onlyId ? id === onlyId : id === store.getStage().activityId) results.call(id)
          if (id === store.getStage().activityId) audience.call("")
        }
        const stages = throttleByKey(250, () => send("stages", describeStages(store, false)))
        const onStages = () => stages.call("")
        const onStageResults = (id: string) => {
          if (store.stageShowing(id)) stages.call("")
        }
        const stage = store.getStage()
        send("stage", describeStage(store, stage))
        const initial = onlyId ?? stage.activityId
        if (initial) send("results", store.getResults(initial))
        if (stage.presentationId) send("leaderboard", store.getLeaderboard(stage.presentationId))
        send("audience", store.getAudienceCounts())
        // Also on reconnecting: what changed meanwhile is not missed.
        send("stages", describeStages(store, false))
        store.events.on("stage", onStage)
        store.events.on("results", onResults)
        store.events.on("results", onStageResults)
        store.events.on("leaderboard", onLeaderboard)
        store.events.on("presence", onPresence)
        store.events.on("stages", onStages)
        return () => {
          results.cancel()
          leaderboard.cancel()
          audience.cancel()
          stages.cancel()
          store.events.off("stage", onStage)
          store.events.off("results", onResults)
          store.events.off("results", onStageResults)
          store.events.off("leaderboard", onLeaderboard)
          store.events.off("presence", onPresence)
          store.events.off("stages", onStages)
        }
      })
    })

  // ---- public API for presentations (API key) -------------------------------------------

  app.use("/api/v1/*", cors({ origin: "*", allowHeaders: ["Authorization", "Content-Type"] }))
  app.use("/api/v1/*", requireApiKey)
  app.route("/api/v1", control)

  // ---- signed-in routes -------------------------------------------------------------------

  app.use("/api/*", session)
  // Personal answers: per person, and stage audiences with their emails. No cache may keep them.
  app.use("/api/*", async (c, next) => {
    await next()
    if (!c.res.headers.has("Cache-Control")) c.header("Cache-Control", "no-store")
  })

  app.get("/api/me", (c) => c.json({ user: c.get("user") }))

  // Public: the sign-in screen is themed too.
  app.get("/api/theme", (c) => c.json(describeTheme(store)))

  // Live results for phones (words arriving, people joining the wheel): worked out at most once a
  // second per activity, however many phones show it, then forwarded to each of them.
  type PhoneResults = { activityId: string; results: unknown }
  const phoneResults = new EventEmitter<{ changed: [update: PhoneResults] }>()
  phoneResults.setMaxListeners(0)
  const phoneResultsTick = throttleByKey(1000, (activityId) => {
    const activity = store.getActivity(activityId)
    const stage = store.stageShowing(activityId)
    // Off stage, no phone shows it: the stage update that took it off says so.
    if (!activity || !stage) return
    phoneResults.emit("changed", {
      activityId,
      results: store.getAudienceResults(activity, stage.status === "open"),
    })
  })
  store.events.on("results", (activityId) => {
    if (phoneResults.listenerCount("changed") > 0) phoneResultsTick.call(activityId)
  })

  // Anyone with a PoliNetwork account may play; activities marked members only take Soci alone.
  const audience = new Hono<AppEnv>()
    .use(requireUser(() => true))
    .get("/stage", (c) => c.json(audienceView(store, c.get("user") as SessionUser)))
    .post("/respond", async (c) => {
      const user = c.get("user") as SessionUser
      const body = await parseBody(c, respondBody)
      const target = store.getActivity(body.activityId)
      // Not on a stage this person sees: answered as for anything closed, so it does not even tell
      // it exists.
      if (target && !store.stagesFor(user).some(({ activity }) => activity.id === target.id))
        throw new StoreError(409, "This activity is not accepting answers right now")
      if (target?.membersOnly && !isMember(user))
        throw new HTTPException(403, { message: "This one is reserved to Soci" })
      const response = store.respond(body.activityId, user, body.response)
      // The new stage comes along, so a winning answer shows as won without waiting for the event.
      return c.json({ response, stage: audienceView(store, user) })
    })
    .get("/events", (c) => {
      const user = c.get("user") as SessionUser
      return sse(c, (send) => {
        /** The activities this phone shows: their results changing changes what it draws. */
        let shownIds = new Set<string>()
        const update = () => {
          const view = audienceView(store, user)
          shownIds = new Set(view.stages.flatMap((item) => (item.results === null ? [] : [item.activity.id])))
          send("stage", view)
        }
        // A change often fires both `stage` and `stages`: one update per tick is enough.
        const changed = throttleByKey(0, update)
        const onStage = () => changed.call("")
        // Points only matter to phones for the presentation running now.
        const onLeaderboard = (id: string) => {
          if (id === store.getStage().presentationId) onStage()
        }
        // Someone signing up to (or leaving) the activity whose participants alone see a stage may
        // now see it, or no longer. Answers arrive in bursts: coalesced.
        const visibilityChanged = throttleByKey(250, update)
        const onVisibility = () => visibilityChanged.call("")
        // Only the results, not the whole view: the phone merges them into what it shows.
        const onResults = (update: PhoneResults) => {
          if (!shownIds.has(update.activityId)) return
          // `shownIds` comes from the last view, which may lag behind a change of audience: check
          // again that this person still sees it, unlocked, before sending what it holds.
          const still = store
            .stagesFor(user)
            .some(
              ({ activity }) =>
                activity.id === update.activityId && !(activity.membersOnly && !isMember(user)),
            )
          if (still) send("results", update)
        }
        // A wheel spun again: the phones showing it learn the new outcome.
        const onOutcome = (activityId: string) => {
          if (shownIds.has(activityId)) onStage()
        }
        update()
        const leave = store.join(user.id)
        store.events.on("stage", onStage)
        store.events.on("stages", onStage)
        store.events.on("leaderboard", onLeaderboard)
        store.events.on("visibility", onVisibility)
        store.events.on("outcome", onOutcome)
        phoneResults.on("changed", onResults)
        return () => {
          leave()
          changed.cancel()
          visibilityChanged.cancel()
          phoneResults.off("changed", onResults)
          store.events.off("stage", onStage)
          store.events.off("stages", onStage)
          store.events.off("leaderboard", onLeaderboard)
          store.events.off("visibility", onVisibility)
          store.events.off("outcome", onOutcome)
        }
      })
    })
  app.route("/api/audience", audience)

  // Secret Santa runs off stage and is open to anyone signed in; one marked members only takes new
  // sign-ups from Soci alone. Whoever already took part keeps it, even if "Soci only" came later:
  // their match and gift confirmation live there.
  const santa = new Hono<AppEnv>()
    .use(requireUser(() => true))
    .get("/", (c) => {
      const user = c.get("user") as SessionUser
      return c.json(
        store.listSecretSantas(user.id).filter((view) => {
          if (view.entry !== null || view.removed !== null) return true
          const activity = store.getActivity(view.id)
          if (activity && !store.canSee(activity, user)) return false
          return isMember(user) || !activity?.membersOnly
        }),
      )
    })
    .post("/:id/confirm-gift", (c) => {
      // JSON requests cannot be submitted by cross-site forms.
      if (!/^application\/json(?:\s*;|$)/i.test(c.req.header("content-type") ?? "")) {
        throw new HTTPException(415, { message: "Use application/json" })
      }
      return c.json(store.confirmSecretSantaGift(c.req.param("id"), (c.get("user") as SessionUser).id))
    })
    .put("/:id/entry", async (c) => {
      const user = c.get("user") as SessionUser
      const activity = store.getActivity(c.req.param("id"))
      const joined = activity !== undefined && store.getResponse(activity.id, user.id) !== null
      if (activity && !joined && !store.canSee(activity, user))
        throw new StoreError(404, `No activity "${c.req.param("id")}"`)
      if (activity?.membersOnly && !isMember(user) && !joined)
        throw new HTTPException(403, { message: "This one is reserved to Soci" })
      const body = await c.req.json().catch(() => null)
      return c.json(store.joinSecretSanta(c.req.param("id"), user, body))
    })
    .delete("/:id/entry", (c) =>
      c.json(store.withdrawSecretSanta(c.req.param("id"), (c.get("user") as SessionUser).id)),
    )
  app.route("/api/secret-santa", santa)

  const admin = new Hono<AppEnv>()
    .use(requireUser((u) => u.isAdmin))
    .get("/types", (c) =>
      c.json(
        Object.values(activityDefinitions).map(({ type, label, description }) => ({
          type,
          label,
          description,
        })),
      ),
    )
    .get("/activities/:id", (c) => c.json(store.requireActivity(c.req.param("id"))))
    .post("/activities", async (c) =>
      c.json(store.createActivity(await parseBody(c, createActivityBody)), 201),
    )
    .patch("/activities/:id", async (c) =>
      c.json(store.updateActivity(c.req.param("id"), await parseBody(c, updateActivityBody))),
    )
    .post("/activities/:id/archive", async (c) => {
      const body = await parseBody(c, archiveBody)
      return c.json(store.setActivityArchived(c.req.param("id"), body.archived))
    })
    .post("/presentations/:id/archive", async (c) => {
      const body = await parseBody(c, archiveBody)
      return c.json(store.setPresentationArchived(c.req.param("id"), body.archived))
    })
    .delete("/activities/:id", (c) => {
      store.deleteActivity(c.req.param("id"))
      return c.body(null, 204)
    })
    .post("/presentations", async (c) =>
      c.json(store.createPresentation(await parseBody(c, presentationBody)), 201),
    )
    .get("/presentations/:id", (c) => c.json(store.requirePresentation(c.req.param("id"))))
    .patch("/presentations/:id", async (c) =>
      c.json(store.updatePresentation(c.req.param("id"), await parseBody(c, presentationBody.partial()))),
    )
    .delete("/presentations/:id", (c) => {
      store.deletePresentation(c.req.param("id"))
      return c.body(null, 204)
    })
    .post("/presentations/:id/reset", (c) => {
      store.resetPresentation(c.req.param("id"))
      return c.json(store.getLeaderboard(c.req.param("id")))
    })
    .get("/secret-santa/:id", (c) => c.json(store.getSecretSantaAdmin(c.req.param("id"))))
    .patch("/secret-santa/:id/assignments", async (c) =>
      c.json(
        store.updateSecretSantaAssignments(
          c.req.param("id"),
          c.get("user") as SessionUser,
          await parseBody(c, santaAssignments),
        ),
      ),
    )
    .patch("/secret-santa/:id/participants/:userId/confirmation", async (c) =>
      c.json(
        store.updateSecretSantaConfirmation(
          c.req.param("id"),
          c.req.param("userId"),
          c.get("user") as SessionUser,
          await parseBody(c, santaConfirmation),
        ),
      ),
    )
    .post("/secret-santa/:id/participants/:userId/readmit", async (c) =>
      c.json(
        store.readmitSecretSantaParticipant(
          c.req.param("id"),
          c.req.param("userId"),
          c.get("user") as SessionUser,
          await parseBody(c, santaReadmission),
        ),
      ),
    )
    .patch("/secret-santa/:id/participants/:userId/entry", async (c) =>
      c.json(
        store.updateSecretSantaEntry(
          c.req.param("id"),
          c.req.param("userId"),
          c.get("user") as SessionUser,
          await parseBody(c, santaEntryEdit),
        ),
      ),
    )
    .post("/secret-santa/:id/draw", (c) => {
      store.drawSecretSanta(c.req.param("id"), c.get("user") as SessionUser)
      return c.json(store.getSecretSantaAdmin(c.req.param("id")))
    })
    .post("/secret-santa/:id/release", (c) =>
      c.json(store.releaseSecretSantaDraw(c.req.param("id"), c.get("user") as SessionUser)),
    )
    .post("/secret-santa/:id/undo-draw", (c) =>
      c.json(store.undoSecretSantaDraw(c.req.param("id"), c.get("user") as SessionUser)),
    )
    .post("/secret-santa/:id/gadget-draw", (c) => {
      store.drawSecretSantaGadget(c.req.param("id"))
      return c.json(store.getSecretSantaAdmin(c.req.param("id")))
    })
    .delete("/secret-santa/:id/participants/:userId", async (c) =>
      c.json(
        store.removeSecretSantaParticipant(
          c.req.param("id"),
          c.req.param("userId"),
          c.get("user") as SessionUser,
          await parseBody(c, santaRemoval),
        ),
      ),
    )
    .put("/theme", async (c) => {
      const body = await parseBody(c, themeBody)
      store.setTheme("theme" in body ? body.theme : body.christmas ? "christmas" : "default")
      return c.json(describeTheme(store))
    })
    // The automatic theme's calendar, in order: the higher a period, the more it wins.
    .get("/theme-calendar", (c) => c.json(describeCalendar(store)))
    .put("/theme-calendar", async (c) => {
      const body = await parseBody(c, calendarBody)
      if (body.previous && !sameList(body.previous, store.getThemeCalendar()))
        throw new StoreError(409, "The calendar was changed meanwhile: reload it before saving")
      store.setThemeCalendar(body.periods)
      return c.json(describeCalendar(store))
    })
    .delete("/theme-calendar", async (c) => {
      // An empty body resets unconditionally; `previous` makes it refuse if the calendar changed since.
      const body = await parseOptionalBody(c, calendarReset)
      if (body.previous && !sameList(body.previous, store.getThemeCalendar()))
        throw new StoreError(
          409,
          "The calendar was changed meanwhile: reload it before restoring the default",
        )
      store.setThemeCalendar(null)
      return c.json(describeCalendar(store))
    })
    // The wishes of the feast days, in order: the higher one wins.
    .get("/theme-greetings", (c) => c.json(describeGreetings(store)))
    .put("/theme-greetings", async (c) => {
      const body = await parseBody(c, greetingsBody)
      if (body.previous && !sameList(body.previous, store.getGreetings()))
        throw new StoreError(409, "The wishes were changed meanwhile: reload them before saving")
      store.setGreetings(body.greetings)
      return c.json(describeGreetings(store))
    })
    .delete("/theme-greetings", async (c) => {
      const body = await parseOptionalBody(c, calendarReset)
      if (body.previous && !sameList(body.previous, store.getGreetings()))
        throw new StoreError(
          409,
          "The wishes were changed meanwhile: reload them before restoring the default",
        )
      store.setGreetings(null)
      return c.json(describeGreetings(store))
    })
    .get("/api-key", (c) => c.json({ apiKey: store.getApiKey() }))
    .post("/api-key", (c) => c.json({ apiKey: store.regenerateApiKey() }))
    // Stages with their emails, for editing them: admins only, never through the API key.
    .get("/stages", (c) => c.json(describeStages(store, true)))
    .post("/stages", async (c) => {
      const body = await parseBody(c, createStageBody)
      const stage = store.createStage({ name: body.name, audience: toAudience(body.audience) })
      return c.json(describeOne(store, stage, true), 201)
    })
    .put("/stages", async (c) => {
      const body = await parseBody(c, orderStagesBody)
      store.orderStages(body.order)
      return c.json(describeStages(store, true))
    })
    .patch("/stages/:id", async (c) => {
      const body = await parseBody(c, updateStageBody)
      const stage = store.updateStage(c.req.param("id"), {
        name: body.name,
        audience: body.audience ? toAudience(body.audience) : undefined,
      })
      return c.json(describeOne(store, stage, true))
    })
    .delete("/stages/:id", (c) => {
      store.deleteStage(c.req.param("id"))
      return c.body(null, 204)
    })
    .route("/", control)
  app.route("/api/admin", admin)

  app.all("/api/*", (c) => c.json({ error: "Not found" }, 404))

  return app
}

/** Soci, and admins, who can always take part. */
function isMember(user: SessionUser) {
  return user.canParticipate || user.isAdmin
}

/** The stage as presentations and the admin see it: ids resolved to slugs. */
function describeStage(store: Store, stage: Stage) {
  const activity = stage.activityId ? store.getActivity(stage.activityId) : undefined
  const presentation = stage.presentationId ? store.getPresentation(stage.presentationId) : undefined
  return {
    status: stage.status,
    changedAt: stage.changedAt,
    showLeaderboard: store.getShowLeaderboard(),
    activity: activity
      ? { id: activity.id, slug: activity.slug, type: activity.type, title: activity.title }
      : null,
    presentation: presentation
      ? { id: presentation.id, slug: presentation.slug, title: presentation.title }
      : null,
  }
}

/**
 * What one audience member sees: the stages in their audience with something on them, first the
 * one that comes first (phones show it, and the others a tap away), each with their own answer.
 */
function audienceView(store: Store, user: SessionUser) {
  return {
    stages: store.stagesFor(user).flatMap(({ stage, activity }) => {
      const shown = store.toAudienceActivity(activity)
      if (!shown) return []
      const locked = activity.membersOnly && !isMember(user)
      return [
        {
          /** Which stage, to keep showing it: its name stays with the admins. */
          stage: stage.id,
          status: stage.status,
          changedAt: stage.changedAt,
          // Locked: what it asks stays with the Soci, the phone only says why it cannot be seen.
          activity: locked ? { ...shown, name: null, config: {} } : shown,
          /** Reserved to Soci, and this person is not one: they see why, not the activity. */
          locked,
          myResponse: locked ? null : store.getResponse(activity.id, user.id),
          outcome: locked ? null : store.getAudienceOutcome(activity.id, user.id),
          /** The live results phones animate (a word cloud, the wheel), for the types that share them. */
          results: locked ? null : store.getAudienceResults(activity, stage.status === "open"),
        },
      ]
    }),
    leaderboard: store.getShowLeaderboard() ? store.getAudienceLeaderboard(user.id) : null,
    /** For pages still open from before stages, which read it: they show the idle screen until reloaded. */
    board: [],
  }
}

/** The stage `activityId` is on, as activity lists show it. */
function stageOf(store: Store, activityId: string) {
  const stage = store.stageShowing(activityId)
  return stage ? { id: stage.id, name: stage.name, status: stage.status } : null
}

/** Every stage, in order. With `emails` the listed addresses come along: admins only. */
function describeStages(store: Store, emails: boolean) {
  const stages = store.listStages()
  // Only what is on a stage: counting every answer ever given would grow with the history.
  const answers = store.answerCountsFor(
    stages.flatMap((stage) => (stage.activityId ? [stage.activityId] : [])),
  )
  return stages.map((stage) => describeOne(store, stage, emails, answers))
}

function describeOne(
  store: Store,
  stage: NamedStage,
  emails: boolean,
  answers = store.answerCountsFor(stage.activityId ? [stage.activityId] : []),
) {
  const activity = stage.activityId ? store.getActivity(stage.activityId) : undefined
  const { audience } = stage
  const source =
    audience.kind === "people" && audience.activityId ? store.getActivity(audience.activityId) : undefined
  return {
    id: stage.id,
    name: stage.name,
    main: stage.id === MAIN_STAGE,
    audience:
      audience.kind === "people"
        ? {
            kind: audience.kind,
            activity: source ? { id: source.id, slug: source.slug, title: source.title } : null,
            /** Its activity was deleted: only the emails see the stage. */
            activityDeleted: audience.activityId !== null && !source,
            emailCount: audience.emails.length,
            ...(emails ? { emails: audience.emails } : {}),
          }
        : { kind: audience.kind },
    status: stage.status,
    changedAt: stage.changedAt,
    activity: activity
      ? { id: activity.id, slug: activity.slug, type: activity.type, title: activity.title }
      : null,
    /** How many answered what is on it. */
    answered: activity ? (answers.get(activity.id) ?? 0) : 0,
  }
}

/** A stage audience from the HTTP body: the activity is given by id or slug. */
function toAudience(body: z.infer<typeof stageAudienceBody>) {
  return body.kind === "people"
    ? { kind: body.kind, activityId: body.activity, emails: body.emails }
    : { kind: body.kind }
}

/** The automatic theme's calendar, and whether it is the admins' own or the default one. */
function describeCalendar(store: Store) {
  return { periods: store.getThemeCalendar(), custom: store.hasOwnThemeCalendar() }
}

/** The wishes of the feast days, and whether they are the admins' own or the default ones. */
function describeGreetings(store: Store) {
  return { greetings: store.getGreetings(), custom: store.hasOwnGreetings() }
}

/**
 * The audience theme now, today's wish if it is a feast day (null otherwise), what the admins chose
 * (`auto`: the time of year's), the time of year's theme and today's date in Milan (for Settings,
 * so it does not trust the browser's clock), and `christmas` for pages that only know the older
 * on/off switch.
 */
function describeTheme(store: Store) {
  const now = new Date()
  const theme = store.getTheme(now)
  const today = dayInMilan(now)
  return {
    theme,
    greeting: greetingOfDay(today, store.getGreetings()),
    choice: store.getThemeChoice(),
    seasonal: seasonalTheme(now, store.getThemeCalendar()),
    today,
    christmas: theme === "christmas",
  }
}
