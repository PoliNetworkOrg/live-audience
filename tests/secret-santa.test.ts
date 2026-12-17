import type { MiddlewareHandler } from "hono"
import { describe, expect, it } from "vitest"
import {
  buildCycle,
  pickWinners,
  secretSanta,
  withdrawFromCycle,
} from "../src/activities/secret-santa/definition.ts"
import { createApp } from "../src/server/app.ts"
import type { AuthVariables, SessionUser } from "../src/server/auth.ts"
import { openDatabase } from "../src/server/db.ts"
import {
  runSecretSantaJobs,
  type SecretSantaMailWithLink,
  type SecretSantaReassignMailWithLink,
} from "../src/server/jobs.ts"
import { Store } from "../src/server/store.ts"

const people: Record<string, SessionUser> = {
  admin: { id: "admin", name: "Ada", canParticipate: true, isAdmin: true },
  ...Object.fromEntries(
    ["a", "b", "c", "d"].map((id) => [
      id,
      {
        id,
        name: `Name ${id}`,
        email: `${id}@example.test`,
        emailVerified: true,
        canParticipate: false,
        isAdmin: false,
      },
    ]),
  ),
  socio: { id: "socio", name: "Sara", canParticipate: true, isAdmin: false },
}

const session: MiddlewareHandler<{ Variables: AuthVariables }> = async (c, next) => {
  c.set("user", people[c.req.header("x-test-user") ?? ""] ?? null)
  await next()
}

const entry = (likes: string, gadget = true) => ({ likes, dislikes: "", gadget })

function setup(config: Record<string, unknown> = {}) {
  const store = new Store(openDatabase(":memory:"))
  const app = createApp({ store, session })
  const activity = store.createActivity({ type: "secret-santa", title: "Natale 2026", slug: "santa" })
  store.updateActivity(activity.id, {
    config: { ...(activity.config as object), visible: true, ...config },
  })
  const call = async (path: string, as?: string, method = "GET", body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: {
        ...(as ? { "x-test-user": as } : {}),
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return {
      status: res.status,
      // biome-ignore lint/suspicious/noExplicitAny: response shapes are asserted by each test
      json: (await res.json().catch(() => null)) as any,
    }
  }
  const join = (as: string, likes = `likes of ${as}`, gadget = true) =>
    call(`/api/secret-santa/${activity.id}/entry`, as, "PUT", entry(likes, gadget))
  return { store, activity, call, join }
}

/** Follows the gift cycle from `start`, as seen by each participant through the API. */
async function cycleFrom(call: ReturnType<typeof setup>["call"], ids: string[]) {
  const matches: Record<string, string | null> = {}
  for (const id of ids) {
    const [view] = (await call("/api/secret-santa", id)).json
    matches[id] = view.match ? (ids.find((other) => `Name ${other}` === view.match.name) ?? null) : null
  }
  return matches
}

describe("secret santa helpers", () => {
  it("builds one cycle through everyone with no self-gifts", () => {
    for (let seed = 0; seed < 50; seed++) {
      let x = seed
      const ids = ["a", "b", "c", "d", "e"]
      const cycle = buildCycle(ids, (n) => {
        x = (x * 7 + 3) % 101
        return x % n
      })
      expect(Object.keys(cycle).sort()).toEqual(ids)
      expect(Object.values(cycle).sort()).toEqual(ids)
      let current = "a"
      const seen = new Set<string>()
      for (const _ of ids) {
        expect(cycle[current]).not.toBe(current)
        seen.add(current)
        current = cycle[current] as string
      }
      expect(seen.size).toBe(ids.length)
      expect(current).toBe("a")
    }
  })

  it("withdrawing only rewires the withdrawn person's Santa", () => {
    expect(withdrawFromCycle({ a: "b", b: "c", c: "d", d: "a" }, "b")).toEqual({ a: "c", c: "d", d: "a" })
    expect(withdrawFromCycle({ a: "b", b: "c", c: "a" }, "c")).toEqual({ a: "b", b: "a" })
    expect(withdrawFromCycle({ a: "b", b: "a" }, "b")).toEqual({ a: null })
  })

  it("picks distinct winners, never more than there are entrants", () => {
    expect(pickWinners(["a", "b", "c"], 2, () => 0)).toEqual(["a", "b"])
    expect(pickWinners(["a"], 3, () => 0)).toEqual(["a"])
  })
})

describe("secret santa", () => {
  it("is open to anyone signed in, off stage, but hidden until made visible", async () => {
    const { call, join, activity, store } = setup({ visible: false })
    expect((await call("/api/secret-santa")).status).toBe(401)
    expect((await call("/api/secret-santa", "a")).json).toEqual([])
    expect((await join("a")).status).toBe(404)
    store.updateActivity(activity.id, {
      config: { ...(store.requireActivity(activity.id).config as object), visible: true },
    })
    const joined = await join("a")
    expect(joined.status).toBe(200)
    expect(joined.json).toMatchObject({ entry: entry("likes of a"), participants: 1, canJoin: true })
    expect(store.getStage().activityId).toBeNull()
    expect(() => store.setStage(activity.id, "open")).toThrow("off stage")
    expect((await join("b", " ")).status).toBe(400)
  })

  it("takes Soci alone when marked Soci only", async () => {
    const { call, join, activity, store } = setup()
    store.updateActivity(activity.id, { membersOnly: true })
    expect((await call("/api/secret-santa", "a")).json).toEqual([])
    expect((await join("a")).status).toBe(403)
    expect((await call("/api/secret-santa", "socio")).json).toHaveLength(1)
    expect((await join("socio")).status).toBe(200)
  })

  it("keeps people who already joined when Soci only is switched on later", async () => {
    const { call, join, activity, store } = setup()
    for (const id of ["a", "b", "socio"]) expect((await join(id)).status).toBe(200)
    store.drawSecretSanta(activity.id)
    store.updateActivity(activity.id, { membersOnly: true })
    const [view] = (await call("/api/secret-santa", "a")).json
    expect(view).toMatchObject({ id: activity.id, drawn: true })
    expect(view.match).not.toBeNull()
    expect((await call(`/api/secret-santa/${activity.id}/confirm-gift`, "a", "POST", {})).status).toBe(200)
    // Newcomers who are not Soci still stay out.
    expect((await call("/api/secret-santa", "c")).json).toEqual([])
    expect((await join("c")).status).toBe(403)
  })

  it("shows a stage reserved to its participants to them alone, admins included", async () => {
    const { call, join, activity, store } = setup()
    for (const id of ["a", "b"]) expect((await join(id)).status).toBe(200)
    const poll = store.createActivity({ type: "poll", title: "Presenza", slug: "presenza" })
    store.updateActivity(poll.id, {
      config: {
        question: "Ci sei?",
        options: [
          { id: "y", label: "Sì" },
          { id: "n", label: "No" },
        ],
        maxChoices: 1,
      },
    })
    const stage = store.createStage({
      name: "Iscritti",
      audience: { kind: "people", activityId: activity.slug, emails: [] },
    })
    expect(stage.audience).toEqual({ kind: "people", activityId: activity.id, emails: [] })
    store.putOnStage(stage.id, poll.id, "open")
    const vote = (as: string) =>
      call("/api/audience/respond", as, "POST", { activityId: poll.id, response: { choices: ["y"] } })

    expect((await call("/api/audience/stage", "a")).json).toMatchObject({
      stages: [{ activity: { id: poll.id } }],
    })
    expect((await vote("a")).status).toBe(200)
    // Everybody else sees nothing and cannot answer, admins too.
    for (const id of ["c", "socio", "admin"]) {
      expect((await call("/api/audience/stage", id)).json).toMatchObject({ stages: [] })
      expect((await vote(id)).status).toBe(409)
    }
    // Withdrawing from the Secret Santa takes it away.
    expect((await call(`/api/secret-santa/${activity.id}/entry`, "b", "DELETE")).status).toBe(200)
    expect((await call("/api/audience/stage", "b")).json).toMatchObject({ stages: [] })
    // The presentation API tells which activity, never who.
    const listed = (await call(`/api/v1/stages?key=${store.getApiKey()}`)).json
    expect(listed.find((s: { id: string }) => s.id === stage.id)).toMatchObject({
      audience: { kind: "people", activity: { slug: "santa" }, emailCount: 0 },
    })
    // Back to everyone.
    store.updateStage(stage.id, { audience: { kind: "everyone" } })
    expect((await call("/api/audience/stage", "c")).json).toMatchObject({
      stages: [{ activity: { id: poll.id } }],
    })
  })

  it("shows a reserved stage live to whoever signs up while something is on it", async () => {
    const { join, activity, store } = setup()
    const poll = store.createActivity({ type: "poll", title: "Presenza", slug: "presenza" })
    const stage = store.createStage({
      name: "Iscritti",
      audience: { kind: "people", activityId: activity.id, emails: [] },
    })
    store.putOnStage(stage.id, poll.id, "open")
    const controller = new AbortController()
    const res = await createApp({ store, session }).request("/api/audience/events", {
      headers: { "x-test-user": "c" },
      signal: controller.signal,
    })
    const reader = (res.body as ReadableStream<Uint8Array>).getReader()
    const decoder = new TextDecoder()
    let text = ""
    /** The `stage` events received so far, waiting (at most 2 s) until there are `count`. */
    const views = async (count: number) => {
      const deadline = Date.now() + 2000
      for (;;) {
        const found = [...text.matchAll(/event: stage\ndata: (.*)\n/g)].map((m) => JSON.parse(m[1] as string))
        if (found.length >= count || Date.now() > deadline) return found
        const chunk = await Promise.race([
          reader.read(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), deadline - Date.now())),
        ])
        if (chunk && !chunk.done) text += decoder.decode(chunk.value, { stream: true })
      }
    }
    try {
      expect((await views(1))[0]).toMatchObject({ stages: [] })
      expect((await join("c")).status).toBe(200)
      expect((await views(2))[1]).toMatchObject({ stages: [{ activity: { id: poll.id } }] })
    } finally {
      controller.abort()
      await reader.cancel().catch(() => {})
    }
  })

  it("shows a stage to listed emails, alone or on top of a Secret Santa's participants", async () => {
    const { call, join, activity, store } = setup()
    expect((await join("a")).status).toBe(200)
    const poll = store.createActivity({ type: "poll", title: "Presenza", slug: "presenza" })
    const stage = store.createStage({
      name: "Lista",
      audience: { kind: "people", activityId: null, emails: ["  C@Example.TEST ", "c@example.test", " "] },
    })
    expect(stage.audience).toMatchObject({ emails: ["c@example.test"] })
    store.putOnStage(stage.id, poll.id, "open")
    const sees = async (as: string) =>
      (await call("/api/audience/stage", as)).json.stages.some(
        (item: { activity: { id: string } }) => item.activity.id === poll.id,
      )
    const vote = (as: string) =>
      call("/api/audience/respond", as, "POST", { activityId: poll.id, response: { choices: ["y"] } })

    // Emails alone: the Secret Santa does not count, and people without an email see nothing.
    expect(await sees("c")).toBe(true)
    expect(await sees("a")).toBe(false)
    expect(await sees("socio")).toBe(false)
    expect((await vote("a")).status).toBe(409)
    // Both: participants or listed emails.
    store.updateStage(stage.id, {
      audience: { kind: "people", activityId: activity.id, emails: ["c@example.test"] },
    })
    expect(await sees("a")).toBe(true)
    expect(await sees("c")).toBe(true)
    expect(await sees("b")).toBe(false)
    // The source deleted, the emails still see it.
    store.deleteActivity(activity.id)
    expect(await sees("c")).toBe(true)
    expect(await sees("a")).toBe(false)
    // The presentation API counts the emails, never shows them.
    const listed = (await call(`/api/v1/stages?key=${store.getApiKey()}`)).json
    const entry = listed.find((s: { id: string }) => s.id === stage.id)
    expect(entry).toMatchObject({ audience: { activity: null, activityDeleted: true, emailCount: 1 } })
    expect(JSON.stringify(entry)).not.toContain("example.test")
    expect(JSON.stringify((await call("/api/audience/stage", "c")).json)).not.toContain("example.test")
  })

  it("refuses malformed emails from the admin page", async () => {
    const { call, store } = setup()
    const santa = store.createActivity({ type: "secret-santa", title: "Altro", slug: "altro" })
    const patch = (audienceEmails: unknown) =>
      call(`/api/admin/activities/${santa.id}`, "admin", "PATCH", { audienceEmails })
    expect((await patch(["not an email"])).status).toBe(400)
    expect((await patch(["c@example.test"])).json).toMatchObject({ audienceEmails: ["c@example.test"] })
    expect((await patch([])).json).toMatchObject({ audienceEmails: [] })
    const stage = (emails: unknown) =>
      call("/api/admin/stages", "admin", "POST", { name: "Lista", audience: { kind: "people", emails } })
    expect((await stage(["not an email"])).status).toBe(400)
    expect((await stage(["c@example.test"])).status).toBe(201)
  })

  it("hides a reserved stage from everybody but its emails once its source is deleted", async () => {
    const { call, join, activity, store } = setup()
    expect((await join("a")).status).toBe(200)
    const poll = store.createActivity({ type: "poll", title: "Presenza", slug: "presenza" })
    const stage = store.createStage({
      name: "Iscritti",
      audience: { kind: "people", activityId: activity.id, emails: [] },
    })
    store.putOnStage(stage.id, poll.id, "open")
    store.deleteActivity(activity.id)
    expect((await call("/api/audience/stage", "a")).json).toMatchObject({ stages: [] })
  })

  it("refuses to restrict an activity to itself or to a missing one", () => {
    const { activity, store } = setup()
    expect(() => store.updateActivity(activity.id, { audienceActivityId: activity.id })).toThrow("its own")
    expect(() => store.updateActivity(activity.id, { audienceActivityId: "nope" })).toThrow("No activity")
  })

  it("may sit in a group but never scores, and a group reset leaves it alone", () => {
    const db = openDatabase(":memory:")
    const store = new Store(db)
    const presentation = store.createPresentation({ title: "Assemblea", slug: "assemblea" })
    const santa = store.createActivity({
      type: "secret-santa",
      title: "Natale 2026",
      slug: "santa",
      presentationId: presentation.id,
    })
    expect(santa).toMatchObject({ presentationId: presentation.id, countsToLeaderboard: false })
    expect(
      store.updateActivity(santa.id, {
        config: { ...(santa.config as object), visible: true },
        countsToLeaderboard: true,
      }),
    ).toMatchObject({ presentationId: presentation.id, countsToLeaderboard: false })
    // A poll switched to Secret Santa stays in its group, off the leaderboard.
    const poll = store.createActivity({
      type: "poll",
      title: "Poll",
      slug: "poll",
      presentationId: presentation.id,
    })
    expect(store.updateActivity(poll.id, { type: "secret-santa" })).toMatchObject({
      presentationId: presentation.id,
      countsToLeaderboard: false,
    })
    for (const id of ["a", "b"])
      store.joinSecretSanta(santa.id, people[id] as SessionUser, entry(`likes of ${id}`))
    store.drawSecretSanta(santa.id)
    // Letters and the draw are not a game round: resetting the group keeps them.
    store.resetPresentation(presentation.id)
    expect(store.listResponses(santa.id)).toHaveLength(2)
    expect(store.listSecretSantas("a")[0]).toMatchObject({ drawn: true, participants: 2 })
    // Archiving the group pauses it: off the home page, no sign-ups, until it is restored.
    store.setPresentationArchived(presentation.id, true)
    expect(store.listSecretSantas("a")).toEqual([])
    expect(() => store.joinSecretSanta(santa.id, people.c as SessionUser, entry("c"))).toThrow(/No activity/)
    store.setPresentationArchived(presentation.id, false)
    expect(store.listSecretSantas("a")).toHaveLength(1)
  })

  it("shows each person only their own match and keeps pairings out of the API key", async () => {
    const { call, join, activity, store } = setup()
    for (const id of ["a", "b", "c", "d"]) await join(id)
    const results = (await call(`/api/admin/secret-santa/${activity.id}/draw`, "admin", "POST")).json
    expect(results.drawnAt).toEqual(expect.any(Number))
    expect(
      results.participants.every(
        (p: { match: unknown; entry: { likes: string } }) => p.match && p.entry.likes,
      ),
    ).toBe(true)

    const matches = await cycleFrom(call, ["a", "b", "c", "d"])
    expect(Object.values(matches).sort()).toEqual(["a", "b", "c", "d"])
    for (const [giver, receiver] of Object.entries(matches)) expect(receiver).not.toBe(giver)
    const [view] = (await call("/api/secret-santa", "a")).json
    expect(view.match.likes).toBe(`likes of ${matches.a}`)

    const viaKey = JSON.stringify(store.getResults(activity.id))
    expect(viaKey).not.toMatch(/Name |likes of/)
    expect(store.getResults(activity.id).results).toMatchObject({ participants: 4, drawn: true })

    // Sign-ups close with the draw, and drawing again changes nothing.
    expect((await join("socio")).status).toBe(409)
    await call(`/api/admin/secret-santa/${activity.id}/draw`, "admin", "POST")
    expect(await cycleFrom(call, ["a", "b", "c", "d"])).toEqual(matches)
  })

  it("after a withdrawal only the withdrawn person's Santa gets a new match", async () => {
    const { call, join, activity } = setup()
    for (const id of ["a", "b", "c", "d"]) await join(id)
    await call(`/api/admin/secret-santa/${activity.id}/draw`, "admin", "POST")
    const before = await cycleFrom(call, ["a", "b", "c", "d"])
    const leaving = "b"
    const santaOfLeaving = Object.keys(before).find((g) => before[g] === leaving) as string

    const left = await call(`/api/secret-santa/${activity.id}/entry`, leaving, "DELETE")
    expect(left.json).toMatchObject({ entry: null, match: null, canJoin: false })
    const remaining = ["a", "c", "d"]
    const after = await cycleFrom(call, remaining)
    for (const id of remaining) {
      expect(after[id]).toBe(id === santaOfLeaving ? before[leaving] : before[id])
    }
    expect((await join(leaving)).status).toBe(409)
  })

  it("keeps gadget sign-ups but pauses extraction without selecting or showing winners", async () => {
    const { call, join, activity, store } = setup({ gadget: { enabled: true, winners: 1 } })
    await join("a", "x", false)
    await join("b", "x", true)
    const draw = await call(`/api/admin/secret-santa/${activity.id}/gadget-draw`, "admin", "POST")
    expect(draw.status).toBe(409)
    expect((await call("/api/secret-santa", "b")).json[0]).toMatchObject({
      gadgetWon: null,
      gadgetDrawn: false,
      entry: { gadget: true },
    })
    await join("a", "x", true)
    expect((await call("/api/secret-santa", "a")).json[0].entry.gadget).toBe(true)
    expect(store.getResults(activity.id).results).toMatchObject({ gadgetEntries: 2, gadgetDrawn: false })
  })

  it("is admin-only to draw, list or remove participants", async () => {
    const { call, join, activity } = setup()
    await join("a")
    await join("b")
    expect((await call(`/api/admin/secret-santa/${activity.id}`, "socio")).status).toBe(403)
    expect((await call(`/api/admin/secret-santa/${activity.id}/draw`, "a", "POST")).status).toBe(403)
    const removed = await call(`/api/admin/secret-santa/${activity.id}/participants/b`, "admin", "DELETE")
    expect(removed.json.participants.map((p: { name: string }) => p.name)).toEqual(["Name a"])
    expect((await call(`/api/admin/secret-santa/${activity.id}/draw`, "admin", "POST")).status).toBe(409)
  })
})

describe("secret santa schedule and emails", () => {
  const minute = 60_000
  const at = (offset: number) => new Date(Date.now() + offset).toISOString()

  it("rejects a draw set before sign-ups close", () => {
    const config = { ...secretSanta.defaultConfig(), signupsCloseAt: at(10 * minute), drawAt: at(5 * minute) }
    expect(secretSanta.configSchema.safeParse(config).success).toBe(false)
    expect(secretSanta.configSchema.safeParse({ ...config, drawAt: at(20 * minute) }).success).toBe(true)
  })

  it("closes sign-ups on its own at the closing time, but lets people edit their letter", async () => {
    const { join, activity, store, call } = setup({ signupsCloseAt: at(-minute) })
    expect((await join("a")).status).toBe(409)
    store.updateActivity(activity.id, {
      config: { ...(store.requireActivity(activity.id).config as object), signupsCloseAt: at(minute) },
    })
    expect((await join("a")).status).toBe(200)
    store.updateActivity(activity.id, {
      config: { ...(store.requireActivity(activity.id).config as object), signupsCloseAt: at(-minute) },
    })
    expect((await join("b")).status).toBe(409)
    expect((await join("a", "new likes")).json.entry.likes).toBe("new likes")
    expect((await call("/api/secret-santa", "a")).json[0].canJoin).toBe(false)
  })

  it("draws on its own when due, then emails everyone once, without revealing matches", async () => {
    const { join, activity, store, call } = setup({ drawAt: at(10 * minute) })
    for (const id of ["a", "b", "c"]) await join(id)
    const sent: SecretSantaMailWithLink[] = []
    const mailer = {
      sendSecretSanta: async (mail: SecretSantaMailWithLink) => void sent.push(mail),
      sendSecretSantaReassigned: async () => {},
    }

    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(store.getResults(activity.id).results).toMatchObject({ drawn: false })
    expect(sent).toEqual([])

    expect(store.runSecretSantaSchedule(Date.now() + 11 * minute)).toEqual([activity.id])
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent.map((m) => m.to).sort()).toEqual(["a@example.test", "b@example.test", "c@example.test"])
    expect(sent[0]).toMatchObject({ url: "https://live.example/secret-santa", name: "Name" })
    expect(JSON.stringify(sent)).not.toMatch(/likes of/)

    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent).toHaveLength(3)
    const admin = (await call(`/api/admin/secret-santa/${activity.id}`, "admin")).json
    expect(admin).toMatchObject({ emailsSent: 3, withoutEmail: 0 })
    expect(JSON.stringify(store.getResults(activity.id))).not.toContain("@example.test")
  })

  it("retries an email that failed and skips people without an address", async () => {
    const { join, activity, store } = setup()
    await join("a")
    await join("b")
    store.joinSecretSanta(activity.id, { id: "x", name: "No Mail" }, entry("x"))
    store.drawSecretSanta(activity.id)
    let fail = true
    const sent: string[] = []
    const mailer = {
      sendSecretSantaReassigned: async () => {},
      sendSecretSanta: async (mail: SecretSantaMailWithLink) => {
        if (fail && mail.to === "a@example.test") throw new Error("SMTP down")
        sent.push(mail.to)
      },
    }
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent).toEqual(["b@example.test"])
    fail = false
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent).toEqual(["b@example.test", "a@example.test"])
  })

  it("does not draw automatically with fewer than two people", async () => {
    const { join, activity, store } = setup({ drawAt: at(-minute) })
    await join("a")
    expect(store.runSecretSantaSchedule()).toEqual([])
    expect(store.getResults(activity.id).results).toMatchObject({ drawn: false })
  })

  it("undoing the draw keeps the letters, reopens sign-ups and emails everyone again after the new draw", async () => {
    const { join, activity, store, call } = setup()
    for (const id of ["a", "b"]) await join(id)
    store.drawSecretSanta(activity.id)
    const sent: string[] = []
    const mailer = {
      sendSecretSanta: async (mail: SecretSantaMailWithLink) => void sent.push(mail.to),
      sendSecretSantaReassigned: async () => {},
    }
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect((await join("c")).status).toBe(409)

    const undone = await call(`/api/admin/secret-santa/${activity.id}/undo-draw`, "admin", "POST")
    expect(undone.json).toMatchObject({ drawnAt: null, emailsSent: 0 })
    expect((await call("/api/secret-santa", "a")).json[0]).toMatchObject({
      drawn: false,
      match: null,
      canJoin: true,
    })
    expect((await join("c")).status).toBe(200)
    expect((await call(`/api/admin/secret-santa/${activity.id}/undo-draw`, "a", "POST")).status).toBe(403)

    store.drawSecretSanta(activity.id)
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent.sort()).toEqual([
      "a@example.test",
      "a@example.test",
      "b@example.test",
      "b@example.test",
      "c@example.test",
    ])
  })

  it("locks the letter after the draw, but still lets people withdraw", async () => {
    const { join, activity, store, call } = setup()
    for (const id of ["a", "b", "c"]) await join(id)
    expect((await join("a", "changed before the draw")).status).toBe(200)
    store.drawSecretSanta(activity.id)
    const locked = await join("a", "changed after the draw")
    expect(locked.status).toBe(409)
    expect((await call("/api/secret-santa", "a")).json[0].entry.likes).toBe("changed before the draw")
    expect((await call(`/api/secret-santa/${activity.id}/entry`, "a", "DELETE")).status).toBe(200)
  })

  it("emails the reassigned Santa once when their person withdraws after the draw email", async () => {
    const { join, activity, store, call } = setup()
    for (const id of ["a", "b", "c", "d"]) await join(id)
    store.drawSecretSanta(activity.id)
    const drawMails: string[] = []
    const reassigned: SecretSantaReassignMailWithLink[] = []
    const mailer = {
      sendSecretSanta: async (mail: SecretSantaMailWithLink) => void drawMails.push(mail.to),
      sendSecretSantaReassigned: async (mail: SecretSantaReassignMailWithLink) => void reassigned.push(mail),
    }
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(drawMails).toHaveLength(4)

    const before = await cycleFrom(call, ["a", "b", "c", "d"])
    const santaOfB = Object.keys(before).find((g) => before[g] === "b") as string
    await call(`/api/secret-santa/${activity.id}/entry`, "b", "DELETE")
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(reassigned).toEqual([
      expect.objectContaining({
        to: `${santaOfB}@example.test`,
        withdrawnName: "Name b",
        hasNewMatch: true,
        url: "https://live.example/secret-santa",
      }),
    ])
    expect(JSON.stringify(reassigned)).not.toContain(`Name ${before.b}`)

    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(reassigned).toHaveLength(1)
    expect(drawMails).toHaveLength(4)
  })

  it("does not send a reassignment email to someone who has not had the draw email yet", async () => {
    const { join, activity, store } = setup()
    for (const id of ["a", "b", "c"]) await join(id)
    store.drawSecretSanta(activity.id)
    store.withdrawSecretSanta(activity.id, "b")
    const drawMails: string[] = []
    const reassigned: string[] = []
    await runSecretSantaJobs(
      store,
      {
        sendSecretSanta: async (mail) => void drawMails.push(mail.to),
        sendSecretSantaReassigned: async (mail) => void reassigned.push(mail.to),
      },
      "https://live.example",
    )
    expect(drawMails.sort()).toEqual(["a@example.test", "c@example.test"])
    expect(reassigned).toEqual([])
  })
})

describe("secret santa draft before the emails", () => {
  const minute = 60_000
  const at = (offset: number) => new Date(Date.now() + offset).toISOString()
  const mailerFor = (sent: SecretSantaMailWithLink[], reassigned: SecretSantaReassignMailWithLink[]) => ({
    sendSecretSanta: async (mail: SecretSantaMailWithLink) => void sent.push(mail),
    sendSecretSantaReassigned: async (mail: SecretSantaReassignMailWithLink) => void reassigned.push(mail),
  })

  it("rejects emails set before the draw, and a confirmation deadline before the emails", () => {
    const config = { ...secretSanta.defaultConfig(), drawAt: at(10 * minute), revealAt: at(5 * minute) }
    expect(secretSanta.configSchema.safeParse(config).success).toBe(false)
    const valid = { ...config, revealAt: at(20 * minute) }
    expect(secretSanta.configSchema.safeParse(valid).success).toBe(true)
    expect(secretSanta.configSchema.safeParse({ ...valid, confirmationDueAt: at(15 * minute) }).success).toBe(
      false,
    )
  })

  it("holds the draw as an admin-only draft until revealAt, so corrections send no email", async () => {
    const { join, activity, store, call } = setup({ drawAt: at(10 * minute), revealAt: at(60 * minute) })
    const ids = ["a", "b", "c", "d"]
    for (const id of ids) await join(id)
    const sent: SecretSantaMailWithLink[] = []
    const reassigned: SecretSantaReassignMailWithLink[] = []
    const mailer = mailerFor(sent, reassigned)

    expect(store.runSecretSantaSchedule(Date.now() + 11 * minute)).toEqual([activity.id])
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent).toEqual([])
    const [view] = (await call("/api/secret-santa", "a")).json
    expect(view).toMatchObject({ drawn: false, match: null, canJoin: false })
    // Nobody has read the letters yet: they can still be fixed.
    expect((await join("a", "better likes")).status).toBe(200)
    expect((await join("socio")).status).toBe(409)

    const admin = (await call(`/api/admin/secret-santa/${activity.id}`, "admin")).json
    expect(admin.held).toBe(true)
    // biome-ignore lint/suspicious/noExplicitAny: admin payload
    const current = Object.fromEntries(admin.participants.map((p: any) => [p.userId, p.match.userId]))
    const reversed = Object.fromEntries(Object.entries(current).map(([giver, receiver]) => [receiver, giver]))
    const patch = await call(`/api/admin/secret-santa/${activity.id}/assignments`, "admin", "PATCH", {
      revision: admin.revision,
      reason: "Coppia da evitare",
      assignments: reversed,
    })
    expect(patch.status).toBe(200)
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent).toEqual([])
    expect(reassigned).toEqual([])

    expect(store.releaseDueSecretSantaDraws(Date.now() + 61 * minute)).toEqual([activity.id])
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent.map((m) => m.to).sort()).toEqual(ids.map((id) => `${id}@example.test`))
    expect(reassigned).toEqual([])
    expect(await cycleFrom(call, ids)).toEqual(reversed)
    expect((await join("a", "too late")).status).toBe(409)
  })

  it("lets an admin send the draft out early", async () => {
    const { join, activity, store, call } = setup({ revealAt: at(60 * minute) })
    for (const id of ["a", "b", "c"]) await join(id)
    const sent: SecretSantaMailWithLink[] = []
    const mailer = mailerFor(sent, [])

    expect((await call(`/api/admin/secret-santa/${activity.id}/draw`, "admin", "POST")).json.held).toBe(true)
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent).toEqual([])
    expect((await call(`/api/admin/secret-santa/${activity.id}/release`, "a", "POST")).status).toBe(403)
    expect((await call(`/api/admin/secret-santa/${activity.id}/release`, "admin", "POST")).json.held).toBe(
      false,
    )
    await runSecretSantaJobs(store, mailer, "https://live.example")
    expect(sent).toHaveLength(3)
    expect((await call("/api/secret-santa", "a")).json[0].drawn).toBe(true)
  })

  it("sends right after the draw when no email time is set", async () => {
    const { join, activity, store, call } = setup()
    for (const id of ["a", "b"]) await join(id)
    expect((await call(`/api/admin/secret-santa/${activity.id}/draw`, "admin", "POST")).json.held).toBe(false)
    const sent: SecretSantaMailWithLink[] = []
    await runSecretSantaJobs(store, mailerFor(sent, []), "https://live.example")
    expect(sent).toHaveLength(2)
  })
})
