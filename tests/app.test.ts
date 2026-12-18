import type { MiddlewareHandler } from "hono"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { wheel } from "../src/activities/wheel/definition.ts"
import { createApp } from "../src/server/app.ts"
import type { AuthVariables, SessionUser } from "../src/server/auth.ts"
import { openDatabase } from "../src/server/db.ts"
import { Store } from "../src/server/store.ts"
import { DEFAULT_CALENDAR, DEFAULT_GREETINGS } from "../src/shared/theme-calendar.ts"

const admin: SessionUser = { id: "admin", name: "Ada", canParticipate: true, isAdmin: true }
const socio: SessionUser = { id: "socio", name: "Sara", canParticipate: true, isAdmin: false }
const guest: SessionUser = { id: "guest", name: "Nico", canParticipate: false, isAdmin: false }
const users: Record<string, SessionUser> = { admin, socio, guest }

/** Tests pick the signed-in user with an `x-test-user` header instead of a session cookie. */
const session: MiddlewareHandler<{ Variables: AuthVariables }> = async (c, next) => {
  c.set("user", users[c.req.header("x-test-user") ?? ""] ?? null)
  await next()
}

let store: Store
let storeDb: ReturnType<typeof openDatabase>
let app: ReturnType<typeof createApp>

function call(path: string, init: { as?: string; key?: string; method?: string; body?: unknown } = {}) {
  const headers: Record<string, string> = {}
  if (init.as) headers["x-test-user"] = init.as
  if (init.key) headers.authorization = `Bearer ${init.key}`
  if (init.body !== undefined) headers["content-type"] = "application/json"
  return app.request(path, {
    method: init.method ?? (init.body === undefined ? "GET" : "POST"),
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  })
}

/** Every activity belongs to a group: the id of one for tests that do not care which. */
function groupId() {
  const existing = store.getPresentation("test-group")
  return (existing ?? store.createPresentation({ title: "Test group", slug: "test-group" })).id
}

async function createPoll() {
  await call("/api/admin/activities", {
    as: "admin",
    body: { type: "poll", title: "Dinner", slug: "dinner", presentationId: groupId() },
  })
  const res = await call("/api/admin/activities/dinner", {
    as: "admin",
    method: "PATCH",
    body: {
      config: {
        question: "What for dinner?",
        options: [
          { id: "a", label: "Pizza" },
          { id: "b", label: "Sushi" },
          { id: "c", label: "Kebab" },
        ],
        maxChoices: 1,
      },
    },
  })
  expect(res.status).toBe(200)
  return (await res.json()) as { id: string }
}

beforeEach(() => {
  storeDb = openDatabase(":memory:")
  store = new Store(storeDb)
  app = createApp({ store, session })
})

describe("a word cloud, driven by a presentation", () => {
  it("validates free answers, replaces them, publishes counts and supports close/reset", async () => {
    const created = await call("/api/admin/activities", {
      as: "admin",
      body: {
        type: "word-cloud",
        title: "Gadgets",
        slug: "gadget-ideas",
        membersOnly: true,
        presentationId: groupId(),
      },
    })
    expect(created.status).toBe(201)
    const { id } = await created.json()
    expect(
      (
        await call(`/api/admin/activities/${id}`, {
          as: "admin",
          method: "PATCH",
          body: { config: { prompt: "Your ideas?", maxWords: 3 } },
        })
      ).status,
    ).toBe(200)
    const key = store.getApiKey()
    const respond = (as: string, words: string[]) =>
      call("/api/audience/respond", {
        as,
        body: { activityId: id, response: { words } },
      })
    expect((await respond("socio", ["felpa"])).status).toBe(409)
    await call("/api/v1/stage", { key, body: { activity: "gadget-ideas" } })
    expect((await respond("guest", ["felpa"])).status).toBe(403)
    expect((await respond("socio", ["Felpa", " FELPA "])).status).toBe(200)
    expect((await respond("admin", ["FELPA", "sticker"])).status).toBe(200)
    expect((await respond("socio", [" "])).status).toBe(400)
    const readResults = async () =>
      (await (await call("/api/v1/activities/gadget-ideas/results", { key })).json()).results
    expect(await readResults()).toEqual({
      prompt: "Your ideas?",
      totalRespondents: 2,
      words: [
        { text: "felpa", count: 2 },
        { text: "sticker", count: 1 },
      ],
    })
    expect((await respond("socio", ["sticker"])).status).toBe(200)
    expect((await readResults()).words).toEqual([
      { text: "sticker", count: 2 },
      { text: "felpa", count: 1 },
    ])
    expect(await (await call("/api/audience/stage", { as: "socio" })).json()).toMatchObject({
      stages: [
        {
          activity: { type: "word-cloud", config: { prompt: "Your ideas?" } },
          myResponse: { words: ["sticker"] },
        },
      ],
    })
    await call("/api/v1/stage/close", { key, method: "POST" })
    expect((await respond("socio", ["felpa"])).status).toBe(409)
    const answers = async () =>
      (await (await call("/api/admin/activities", { as: "admin" })).json())[0].answers
    expect(await answers()).toBe(2)
    await call("/api/v1/activities/gadget-ideas/reset", { key, method: "POST" })
    expect(await readResults()).toEqual({ prompt: "Your ideas?", totalRespondents: 0, words: [] })
    expect(await answers()).toBe(0)
  })

  it("streams new words to the phones that may see them, and to no one else", async () => {
    const { id } = await (
      await call("/api/admin/activities", {
        as: "admin",
        body: {
          type: "word-cloud",
          title: "Live",
          slug: "live-words",
          membersOnly: true,
          presentationId: groupId(),
        },
      })
    ).json()
    await call("/api/v1/stage", { key: store.getApiKey(), body: { activity: "live-words" } })
    /** A phone's event stream, and the `results` events it got within `ms`. */
    const phone = async (as: string) => {
      const controller = new AbortController()
      const res = await app.request("/api/audience/events", {
        headers: { "x-test-user": as },
        signal: controller.signal,
      })
      const reader = (res.body as ReadableStream<Uint8Array>).getReader()
      const decoder = new TextDecoder()
      let text = ""
      // A read still waiting when time runs out is kept for next time: dropping it loses its chunk.
      let pending: Promise<ReadableStreamReadResult<Uint8Array>> | null = null
      const results = async (ms: number) => {
        const deadline = Date.now() + ms
        while (Date.now() < deadline) {
          pending ??= reader.read()
          const chunk = await Promise.race([
            pending,
            new Promise<null>((resolve) => setTimeout(() => resolve(null), deadline - Date.now())),
          ])
          if (!chunk) continue
          pending = null
          if (!chunk.done) text += decoder.decode(chunk.value, { stream: true })
        }
        return [...text.matchAll(/event: results\ndata: (.*)\n/g)].map((m) => JSON.parse(m[1] as string))
      }
      const close = async () => {
        controller.abort()
        await reader.cancel().catch(() => {})
      }
      return { results, close }
    }
    const socio = await phone("socio")
    const guest = await phone("guest")
    try {
      // Let both streams send their first view, so each knows what it shows.
      await Promise.all([socio.results(50), guest.results(50)])
      await call("/api/audience/respond", {
        as: "admin",
        body: { activityId: id, response: { words: ["felpa"] } },
      })
      // At most one update a second, so wait a little longer than that.
      const [seen, hidden] = await Promise.all([socio.results(1500), guest.results(1500)])
      expect(seen).toEqual([
        { activityId: id, results: { totalRespondents: 1, words: [{ text: "felpa", count: 1 }] } },
      ])
      // Soci only: the guest's phone shows a padlock, not the words.
      expect(hidden).toEqual([])
    } finally {
      await Promise.all([socio.close(), guest.close()])
    }
  })
})

describe("wheel entries", () => {
  it("puts each member on the wheel once, under their IdP name, and closes entries", async () => {
    const created = await call("/api/admin/activities", {
      as: "admin",
      body: {
        type: "wheel",
        title: "Draw",
        slug: "fortune-wheel",
        membersOnly: true,
        presentationId: groupId(),
      },
    })
    expect(created.status).toBe(201)
    const { id } = await created.json()
    const key = store.getApiKey()
    const join = (as: string, response: unknown = {}) =>
      call("/api/audience/respond", { as, body: { activityId: id, response } })
    expect((await join("socio")).status).toBe(409)
    await call("/api/v1/stage", { key, body: { activity: "fortune-wheel" } })
    expect((await join("guest")).status).toBe(403)
    expect((await join("socio", { name: "Typed name" })).status).toBe(200) // the typed name is ignored
    expect((await join("socio")).status).toBe(200) // joining twice is still one entry
    expect((await join("admin")).status).toBe(200)
    const results = await (await call("/api/v1/activities/fortune-wheel/results", { key })).json()
    expect(results.results).toEqual({
      prompt: "Join the wheel for a chance to win",
      totalParticipants: 2,
      // In the order they joined: the draw's index points into it.
      names: ["Sara", "Ada"],
      draw: null,
    })
    expect(JSON.stringify(results)).not.toContain("Typed name")
    expect(JSON.stringify(results)).not.toContain("userId")
    await call("/api/v1/stage/close", { key, method: "POST" })
    expect((await join("socio")).status).toBe(409)
    expect(await (await call("/api/audience/stage", { as: "socio" })).json()).toMatchObject({
      stages: [{ status: "closed", myResponse: {} }],
    })
    await call("/api/v1/activities/fortune-wheel/reset", { key, method: "POST" })
    expect(store.getResults(id).results).toMatchObject({ totalParticipants: 0, names: [] })
  })

  it("spins on the server, so the big screen and every phone stop on the same winner", async () => {
    const { id } = await (
      await call("/api/admin/activities", {
        as: "admin",
        body: { type: "wheel", title: "Spin", slug: "spin-wheel", presentationId: groupId() },
      })
    ).json()
    const key = store.getApiKey()
    const draw = () => call("/api/v1/activities/spin-wheel/draw", { key, method: "POST" })
    expect((await draw()).status).toBe(409) // not on a stage
    await call("/api/v1/stage", { key, body: { activity: "spin-wheel" } })
    expect((await draw()).status).toBe(409) // nobody on the wheel
    for (const as of ["socio", "admin"])
      await call("/api/audience/respond", { as, body: { activityId: id, response: {} } })
    // Phones see the names joining, before any draw.
    const before = await (await call("/api/audience/stage", { as: "socio" })).json()
    expect(before.stages[0].results).toEqual({
      total: 2,
      names: ["Sara", "Ada"],
      winner: null,
      winnerAt: null,
      earlier: [],
    })

    const drawn = await (await draw()).json()
    const { winner, index } = drawn.results.draw
    expect(drawn.results.names[index]).toBe(winner.name)
    expect(JSON.stringify(drawn)).not.toContain("winnerUserId")
    // Again: the same winner, never a new spin.
    expect((await (await draw()).json()).results.draw).toEqual(drawn.results.draw)

    const phones = await Promise.all(
      ["socio", "admin"].map(async (as) => (await call("/api/audience/stage", { as })).json()),
    )
    for (const phone of phones) {
      expect(phone.stages[0]).toMatchObject({ status: "closed", results: { winner: winner.name } })
      expect(phone.stages[0].outcome.draw.winner.name).toBe(winner.name)
    }
    expect(phones.filter((phone) => phone.stages[0].outcome.youWon)).toHaveLength(1)
    expect(phones[index].stages[0].outcome.youWon).toBe(true)

    expect((await call("/api/v1/stage/open", { key, method: "POST" })).status).toBe(409)
    await call("/api/v1/activities/spin-wheel/reset", { key, method: "POST" })
    expect(store.getResults(id).results).toMatchObject({ totalParticipants: 0, draw: null })
    expect((await call("/api/v1/stage/open", { key, method: "POST" })).status).toBe(200)
  })

  it("spins again without a reset, for one more prize, never on someone who already won", async () => {
    vi.useFakeTimers({ toFake: ["Date"] })
    try {
      const later = () => vi.setSystemTime(Date.now() + 10_000)
      const { id } = await (
        await call("/api/admin/activities", {
          as: "admin",
          body: { type: "wheel", title: "Prizes", slug: "prize-wheel", presentationId: groupId() },
        })
      ).json()
      const key = store.getApiKey()
      const respin = (after: unknown) =>
        call("/api/v1/activities/prize-wheel/respin", { key, body: { after } })
      await call("/api/v1/stage", { key, body: { activity: "prize-wheel" } })
      for (const as of ["socio", "admin"])
        await call("/api/audience/respond", { as, body: { activityId: id, response: {} } })
      for (const n of [3, 4]) store.respond(id, { id: `extra-${n}`, name: `Extra ${n}` }, {})
      expect((await respin(0)).status).toBe(409) // not spun yet
      const first = (
        await (await call("/api/v1/activities/prize-wheel/draw", { key, method: "POST" })).json()
      ).results.draw
      expect((await respin("soon")).status).toBe(400)
      expect((await respin(first.drawnAt)).status).toBe(409) // still spinning
      later()

      const second = (await (await respin(first.drawnAt)).json()).results.draw
      expect(second.winner.name).not.toBe(first.winner.name)
      expect(second.drawnAt).toBeGreaterThan(first.drawnAt)
      expect(second.earlier).toEqual([{ name: first.winner.name, index: first.index }])
      // A retried request names a spin already replaced: nothing spins again.
      later()
      expect((await (await respin(first.drawnAt)).json()).results.draw).toEqual(second)

      const third = (await (await respin(second.drawnAt)).json()).results.draw
      const winners = [first.index, second.index, third.index]
      expect(new Set(winners).size).toBe(3)
      expect(third.earlier.map(({ index }: { index: number }) => index)).toEqual([first.index, second.index])
      later()
      const fourth = (await (await respin(third.drawnAt)).json()).results.draw
      expect(new Set([...winners, fourth.index]).size).toBe(4)
      later()
      expect((await respin(fourth.drawnAt)).status).toBe(409) // everyone has won
      // Earlier winners' ids are saved apart from the draw: no release, older ones included, sends them.
      const saved = (store as unknown as { getSetting(key: string): object }).getSetting(`wheel-draw:${id}`)
      expect(Object.keys(saved).sort()).toEqual(["drawnAt", "earlier", "index", "winner", "winnerUserId"])

      const phones = await Promise.all(
        ["socio", "admin"].map(async (as) => (await call("/api/audience/stage", { as })).json()),
      )
      for (const phone of phones) {
        const results = phone.stages[0].results
        expect(results).toMatchObject({
          winner: fourth.winner.name,
          earlier: third.earlier.map(({ name }: { name: string }) => name).concat(third.winner.name),
        })
        expect(results.names[results.winnerAt]).toBe(fourth.winner.name)
        expect(JSON.stringify(phone)).not.toContain("userIds")
        expect(JSON.stringify(phone)).not.toContain("extra-")
      }
      const outcomes = phones.map((phone) => phone.stages[0].outcome)
      // socio and admin are entries 0 and 1, so both have won by now, one of them just now or before.
      for (const outcome of outcomes) expect(outcome.youWon || outcome.youWonBefore).toBe(true)

      await call("/api/v1/activities/prize-wheel/reset", { key, method: "POST" })
      expect(store.getResults(id).results).toMatchObject({ draw: null })
    } finally {
      vi.useRealTimers()
    }
  })

  it("spins again only a wheel that is on a stage", async () => {
    const key = store.getApiKey()
    for (const [type, slug] of [
      ["poll", "not-a-wheel"],
      ["wheel", "offstage-wheel"],
    ] as const)
      await call("/api/admin/activities", {
        as: "admin",
        body: { type, title: slug, slug, presentationId: groupId() },
      })
    const respin = (slug: string) => call(`/api/v1/activities/${slug}/respin`, { key, body: { after: 1 } })
    expect((await respin("not-a-wheel")).status).toBe(400)
    expect((await respin("offstage-wheel")).status).toBe(409)
  })

  it("lets the reveal animation change after answers, unlike the game itself", async () => {
    const { id } = await (
      await call("/api/admin/activities", {
        as: "admin",
        body: { type: "number-estimate", title: "Guess", slug: "guess-reveal", presentationId: groupId() },
      })
    ).json()
    const key = store.getApiKey()
    const patch = (config: unknown) =>
      call(`/api/admin/activities/${id}`, { as: "admin", method: "PATCH", body: { config } })
    expect((await patch({ prompt: "How many?", target: 42 })).status).toBe(200)
    await call("/api/v1/stage", { key, body: { activity: "guess-reveal" } })
    await call("/api/audience/respond", { as: "socio", body: { activityId: id, response: { number: 40 } } })
    expect((await patch({ prompt: "How many?", target: 42, reveal: "potion" })).status).toBe(200)
    expect((await patch({ prompt: "How many?", target: 43, reveal: "potion" })).status).toBe(409)
    // Phones learn the reveal, never the target.
    const phone = await (await call("/api/audience/stage", { as: "socio" })).json()
    expect(phone.stages[0].activity.config).toEqual({ prompt: "How many?", reveal: "potion" })
  })

  it("keeps people with the same name as separate entries", () => {
    const entry = (userId: string) => ({ userId, userName: "Same name", response: {}, updatedAt: 0 })
    expect(wheel.aggregate({ prompt: "Join" }, [entry("one"), entry("two")]).names).toEqual([
      "Same name",
      "Same name",
    ])
  })
})

describe("access", () => {
  it("keeps the admin API to admins", async () => {
    expect((await call("/api/admin/activities")).status).toBe(401)
    expect((await call("/api/admin/activities", { as: "socio" })).status).toBe(403)
    expect((await call("/api/admin/activities", { as: "admin" })).status).toBe(200)
  })

  it("lets anyone signed in play, and only Soci answer activities marked Soci only", async () => {
    expect((await call("/api/audience/stage")).status).toBe(401)
    expect((await call("/api/audience/stage", { as: "guest" })).status).toBe(200)
    const { id } = await createPoll()
    const key = store.getApiKey()
    await call("/api/v1/stage", { key, body: { activity: "dinner" } })
    const vote = (as: string) =>
      call("/api/audience/respond", { as, body: { activityId: id, response: { choices: ["a"] } } })
    // Open to everyone by default.
    expect(await (await call("/api/audience/stage", { as: "guest" })).json()).toMatchObject({
      stages: [{ activity: { id, membersOnly: false, countsToLeaderboard: true }, locked: false }],
    })
    expect((await vote("guest")).status).toBe(200)
    await call("/api/admin/activities/dinner", { as: "admin", method: "PATCH", body: { membersOnly: true } })
    expect(await (await call("/api/audience/stage", { as: "guest" })).json()).toMatchObject({
      stages: [{ activity: { id, membersOnly: true }, locked: true }],
    })
    expect((await vote("guest")).status).toBe(403)
    expect((await vote("socio")).status).toBe(200)
    expect((await vote("admin")).status).toBe(200)
  })

  it("requires the current API key", async () => {
    expect((await call("/api/v1/stage")).status).toBe(401)
    expect((await call("/api/v1/stage", { key: "nope" })).status).toBe(401)
    const key = store.getApiKey()
    expect((await call("/api/v1/stage", { key })).status).toBe(200)
    expect((await call(`/api/v1/stage?key=${key}`)).status).toBe(200)
    store.regenerateApiKey()
    expect((await call("/api/v1/stage", { key })).status).toBe(401)
  })
})

describe("the audience theme", () => {
  const read = async (as?: string) => {
    const res = await call("/api/theme", { as })
    expect(res.status).toBe(200)
    return res.json()
  }
  const put = (body: unknown, as?: string) => call("/api/admin/theme", { as, method: "PUT", body })
  /** A summer day, unless a test moves the clock. */
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date("2026-08-01T10:00:00Z"))
  })
  afterEach(() => vi.useRealTimers())
  const summer = {
    theme: "summer",
    greeting: null,
    choice: "auto",
    seasonal: "summer",
    today: "2026-08-01",
    christmas: false,
  }

  it("follows the time of year by default, and is public to read, signed in or not", async () => {
    expect(await read()).toEqual(summer)
    expect(await read("guest")).toEqual(summer)
    expect(await read("admin")).toEqual(summer)
    // Milan's day, not the server's: 23:30 UTC on 30 November is already 1 December there.
    vi.setSystemTime(new Date("2026-11-30T23:30:00Z"))
    expect(await read()).toEqual({
      theme: "christmas",
      greeting: null,
      choice: "auto",
      seasonal: "christmas",
      today: "2026-12-01",
      christmas: true,
    })
    // So is the wish: 23:30 UTC on 24 December is already Christmas Day there.
    vi.setSystemTime(new Date("2026-12-24T23:30:00Z"))
    expect(await read()).toMatchObject({ theme: "christmas", greeting: "Buon Natale!" })
    vi.setSystemTime(new Date("2026-12-31T12:00:00Z"))
    expect(await read()).toMatchObject({ theme: "new-year", choice: "auto" })
  })

  it("can only be changed by admins, with a valid body", async () => {
    expect((await put({ christmas: true })).status).toBe(401)
    expect((await put({ christmas: true }, "socio")).status).toBe(403)
    expect((await put({ christmas: true }, "guest")).status).toBe(403)
    expect((await put({ christmas: "yes" }, "admin")).status).toBe(400)
    expect((await put({}, "admin")).status).toBe(400)
    expect(await read()).toEqual(summer)
  })

  it("is switched by an admin, seen by everyone and persisted", async () => {
    const on = await put({ christmas: true }, "admin")
    expect(on.status).toBe(200)
    const christmas = { theme: "christmas", choice: "christmas", seasonal: "summer", christmas: true }
    expect(await on.json()).toMatchObject(christmas)
    expect(await read()).toMatchObject(christmas)
    expect(await read("socio")).toMatchObject(christmas)

    // Survives a restart: a new store and app over the same database read it back.
    app = createApp({ store: new Store(storeDb), session })
    expect(await read()).toMatchObject(christmas)

    // The older off switch picks "Nessuno": no theme, even when the calendar has one.
    expect(await (await put({ christmas: false }, "admin")).json()).toMatchObject({
      theme: "default",
      choice: "default",
      christmas: false,
    })
  })

  it("takes a theme by name, only among the ready ones, or goes back to automatic", async () => {
    const set = await put({ theme: "carnival" }, "admin")
    expect(set.status).toBe(200)
    // Picked by hand: it stays whatever the day.
    expect(await set.json()).toMatchObject({ theme: "carnival", choice: "carnival", christmas: false })
    expect((await put({ theme: "nope" }, "admin")).status).toBe(400)
    expect(await read()).toMatchObject({ theme: "carnival" })
    vi.setSystemTime(new Date("2027-01-04T12:00:00Z"))
    expect(await (await put({ theme: "auto" }, "admin")).json()).toMatchObject({
      theme: "epiphany",
      choice: "auto",
      christmas: false,
    })
  })
})

describe("the automatic theme's calendar", () => {
  const path = "/api/admin/theme-calendar"
  const get = async () => (await call(path, { as: "admin" })).json()
  const put = (periods: unknown, as = "admin") => call(path, { as, method: "PUT", body: { periods } })
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date("2026-08-01T10:00:00Z"))
  })
  afterEach(() => vi.useRealTimers())

  it("is the default one until admins change it, and only admins see or change it", async () => {
    expect(await get()).toEqual({ periods: DEFAULT_CALENDAR, custom: false })
    expect((await call(path)).status).toBe(401)
    expect((await call(path, { as: "socio" })).status).toBe(403)
    expect((await put([], "socio")).status).toBe(403)
  })

  it("takes the admins' periods, the same theme many times, and drives the automatic theme", async () => {
    const periods = [
      { theme: "christmas", kind: "fixed", from: "08-01", to: "08-01" },
      { theme: "winter", kind: "fixed", from: "07-20", to: "08-10" },
      { theme: "winter", kind: "fixed", from: "12-01", to: "01-31" },
      { theme: "carnival", kind: "easter", from: -59, to: -41 },
    ]
    const saved = await put(periods)
    expect(saved.status).toBe(200)
    expect(await saved.json()).toEqual({ periods, custom: true })
    expect(await (await call("/api/theme")).json()).toMatchObject({
      theme: "christmas",
      seasonal: "christmas",
    })
    vi.setSystemTime(new Date("2026-08-02T10:00:00Z"))
    expect(await (await call("/api/theme")).json()).toMatchObject({ theme: "winter" })
    // Survives a restart.
    app = createApp({ store: new Store(storeDb), session })
    expect(await get()).toEqual({ periods, custom: true })
    // Back to the default one.
    const reset = await call(path, { as: "admin", method: "DELETE" })
    expect(await reset.json()).toEqual({ periods: DEFAULT_CALENDAR, custom: false })
    expect(await (await call("/api/theme")).json()).toMatchObject({ theme: "summer" })
  })

  it("refuses periods it cannot hold", async () => {
    const bad = [
      [{ theme: "winter", kind: "fixed", from: "02-30", to: "03-01" }],
      [{ theme: "winter", kind: "fixed", from: "1-5", to: "03-01" }],
      [{ theme: "default", kind: "fixed", from: "10-31", to: "10-31" }],
      [{ theme: "nope", kind: "fixed", from: "10-31", to: "10-31" }],
      [{ theme: "carnival", kind: "easter", from: 2, to: 1 }],
      [{ theme: "carnival", kind: "easter", from: -100, to: 1 }],
      [{ theme: "carnival", kind: "weekly", from: 1, to: 2 }],
      [{ theme: "mothers-day", kind: "weekday", month: 5, nth: 6, weekday: 0, from: 0, to: 0 }],
      [{ theme: "mothers-day", kind: "weekday", month: 5, nth: 2, weekday: 0, from: 1, to: 0 }],
      Array.from({ length: 101 }, () => ({ theme: "winter", kind: "fixed", from: "01-01", to: "01-02" })),
    ]
    for (const periods of bad) expect((await put(periods)).status, JSON.stringify(periods[0])).toBe(400)
    // A save from an editor that loaded an older calendar is refused.
    const first = [{ theme: "winter", kind: "fixed", from: "01-01", to: "01-31" }]
    expect((await put(first)).status).toBe(200)
    const stale = await call(path, {
      as: "admin",
      method: "PUT",
      body: { periods: [], previous: DEFAULT_CALENDAR },
    })
    expect(stale.status).toBe(409)
    const fresh = await call(path, { as: "admin", method: "PUT", body: { periods: [], previous: first } })
    expect(fresh.status).toBe(200)
    // So is a reset from an editor that loaded an older calendar; one from the current one goes through.
    const staleReset = await call(path, { as: "admin", method: "DELETE", body: { previous: first } })
    expect(staleReset.status).toBe(409)
    expect((await call(path, { as: "admin", method: "DELETE", body: { previous: [] } })).status).toBe(200)
    expect(await get()).toEqual({ periods: DEFAULT_CALENDAR, custom: false })
    // The default calendar saves as it is.
    expect((await put(DEFAULT_CALENDAR)).status).toBe(200)
    await call(path, { as: "admin", method: "DELETE" })
    expect(await get()).toEqual({ periods: DEFAULT_CALENDAR, custom: false })
  })
})

describe("the feast-day wishes", () => {
  const path = "/api/admin/theme-greetings"
  const get = async () => (await call(path, { as: "admin" })).json()
  const put = (greetings: unknown, as = "admin") => call(path, { as, method: "PUT", body: { greetings } })
  const greeting = async () => (await (await call("/api/theme")).json()).greeting
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date("2026-12-25T10:00:00Z"))
  })
  afterEach(() => vi.useRealTimers())

  it("are the default ones until admins change them, and only admins see or change them", async () => {
    expect(await get()).toEqual({ greetings: DEFAULT_GREETINGS, custom: false })
    expect(await greeting()).toBe("Buon Natale!")
    vi.setSystemTime(new Date("2026-12-27T10:00:00Z"))
    expect(await greeting()).toBeNull()
    expect((await call(path)).status).toBe(401)
    expect((await call(path, { as: "socio" })).status).toBe(403)
    expect((await put([], "socio")).status).toBe(403)
  })

  it("show whatever the theme, follow the admins' list and come back on reset", async () => {
    expect(
      (await call("/api/admin/theme", { as: "admin", method: "PUT", body: { theme: "default" } })).status,
    ).toBe(200)
    expect(await greeting()).toBe("Buon Natale!")
    const greetings = [
      { text: "Auguri da PoliNetwork!", kind: "fixed", from: "12-24", to: "12-26" },
      { text: "Buona Pasqua!", kind: "easter", from: 0, to: 0 },
    ]
    const saved = await put(greetings)
    expect(saved.status).toBe(200)
    expect(await saved.json()).toEqual({ greetings, custom: true })
    expect(await greeting()).toBe("Auguri da PoliNetwork!")
    // Survives a restart.
    app = createApp({ store: new Store(storeDb), session })
    expect(await get()).toEqual({ greetings, custom: true })
    // None at all.
    expect((await put([])).status).toBe(200)
    expect(await greeting()).toBeNull()
    const reset = await call(path, { as: "admin", method: "DELETE" })
    expect(await reset.json()).toEqual({ greetings: DEFAULT_GREETINGS, custom: false })
  })

  it("trim the text and refuse wishes they cannot hold, or saved over another admin's", async () => {
    const saved = await put([{ text: "  Ciao!  ", kind: "fixed", from: "12-25", to: "12-25" }])
    expect((await saved.json()).greetings[0].text).toBe("Ciao!")
    const bad = [
      [{ text: "", kind: "fixed", from: "12-25", to: "12-25" }],
      [{ text: "   ", kind: "fixed", from: "12-25", to: "12-25" }],
      [{ text: "x".repeat(61), kind: "fixed", from: "12-25", to: "12-25" }],
      [{ text: "Ciao", kind: "fixed", from: "02-30", to: "03-01" }],
      [{ text: "Ciao", kind: "easter", from: 2, to: 1 }],
      [{ kind: "fixed", from: "12-25", to: "12-25" }],
    ]
    for (const greetings of bad) expect((await put(greetings)).status, JSON.stringify(greetings[0])).toBe(400)
    const stale = await call(path, {
      as: "admin",
      method: "PUT",
      body: { greetings: [], previous: DEFAULT_GREETINGS },
    })
    expect(stale.status).toBe(409)
    const staleReset = await call(path, {
      as: "admin",
      method: "DELETE",
      body: { previous: DEFAULT_GREETINGS },
    })
    expect(staleReset.status).toBe(409)
    // The default list saves as it is.
    expect((await put(DEFAULT_GREETINGS)).status).toBe(200)
  })

  it("compare `previous` by content, and never reset on a body that is not JSON", async () => {
    const greetings = [{ text: "Ciao!", kind: "fixed", from: "12-25", to: "12-25" }]
    expect((await put(greetings)).status).toBe(200)
    // The same list with its keys in another order is not a change.
    const reordered = [{ to: "12-25", from: "12-25", kind: "fixed", text: "Ciao!" }]
    const fresh = await call(path, { as: "admin", method: "PUT", body: { greetings, previous: reordered } })
    expect(fresh.status).toBe(200)
    for (const url of [path, "/api/admin/theme-calendar"]) {
      const broken = await app.request(url, {
        method: "DELETE",
        headers: { "x-test-user": "admin", "content-type": "application/json" },
        body: '{"previous":',
      })
      expect(broken.status, url).toBe(400)
    }
    expect(await get()).toEqual({ greetings, custom: true })
  })
})

describe("a poll, driven by a presentation", () => {
  it("accepts answers only while open, one per person, and aggregates them", async () => {
    const { id } = await createPoll()
    const key = store.getApiKey()
    const vote = (as: string, choices: string[]) =>
      call("/api/audience/respond", { as, body: { activityId: id, response: { choices } } })

    expect((await vote("socio", ["a"])).status).toBe(409) // not on stage yet

    const opened = await call("/api/v1/stage", { key, body: { activity: "dinner" } })
    expect(await opened.json()).toMatchObject({ status: "open", activity: { slug: "dinner" } })

    const stage = await (await call("/api/audience/stage", { as: "socio" })).json()
    expect(stage).toMatchObject({
      stages: [{ status: "open", activity: { id, type: "poll" }, myResponse: null }],
    })

    expect((await vote("socio", ["a"])).status).toBe(200)
    expect((await vote("socio", ["b"])).status).toBe(200) // changing your mind replaces the vote
    expect((await vote("admin", ["b"])).status).toBe(200)
    expect((await vote("socio", ["zzz"])).status).toBe(400)
    expect((await vote("socio", ["a", "b"])).status).toBe(400) // maxChoices is 1

    await call("/api/v1/stage/close", { key, method: "POST" })
    expect((await vote("socio", ["a"])).status).toBe(409)

    const results = await (await call("/api/v1/activities/dinner/results", { key })).json()
    expect(results.results).toEqual({
      question: "What for dinner?",
      totalVoters: 2,
      options: [
        { id: "a", label: "Pizza", votes: 0, percent: 0 },
        { id: "b", label: "Sushi", votes: 2, percent: 100 },
        { id: "c", label: "Kebab", votes: 0, percent: 0 },
      ],
    })
    // Results never carry who voted.
    expect(JSON.stringify(results)).not.toContain("Sara")

    await call("/api/v1/activities/dinner/reset", { key, method: "POST" })
    expect(store.getResults("dinner").results).toMatchObject({ totalVoters: 0 })

    const cleared = await (await call("/api/v1/stage/clear", { key, method: "POST" })).json()
    expect(cleared.activity).toBeNull()
  })

  it("rejects invalid configs with details", async () => {
    await call("/api/admin/activities", {
      as: "admin",
      body: { type: "poll", title: "X", slug: "x", presentationId: groupId() },
    })
    const res = await call("/api/admin/activities/x", {
      as: "admin",
      method: "PATCH",
      body: { config: { question: "Q", options: [{ id: "a", label: "Only one" }], maxChoices: 1 } },
    })
    expect(res.status).toBe(400)
    expect((await res.json()).details).toBeInstanceOf(Array)
  })

  it("drops poll options left blank", async () => {
    await call("/api/admin/activities", {
      as: "admin",
      body: { type: "poll", title: "X", slug: "x", presentationId: groupId() },
    })
    const res = await call("/api/admin/activities/x", {
      as: "admin",
      method: "PATCH",
      body: {
        config: {
          question: "Q",
          options: [
            { id: "a", label: "Yes" },
            { id: "b", label: "  " },
            { id: "c", label: " No " },
          ],
          maxChoices: 1,
        },
      },
    })
    expect(res.status).toBe(200)
    expect((await res.json()).config.options).toEqual([
      { id: "a", label: "Yes" },
      { id: "c", label: "No" },
    ])
  })

  it("changes the type of an activity without answers, off stage", async () => {
    const { id } = await createPoll()
    const key = store.getApiKey()
    const patch = (body: unknown) =>
      call(`/api/admin/activities/${id}`, { as: "admin", method: "PATCH", body })

    expect((await patch({ type: "nope" })).status).toBe(400)
    expect((await patch({ type: "word-cloud", config: { question: "Q" } })).status).toBe(400)

    await call("/api/v1/stage", { key, body: { activity: "dinner" } })
    expect((await patch({ type: "wheel" })).status).toBe(409) // on stage
    await call("/api/audience/respond", {
      as: "socio",
      body: { activityId: id, response: { choices: ["a"] } },
    })
    await call("/api/v1/stage/clear", { key, method: "POST" })
    expect((await patch({ type: "wheel" })).status).toBe(409) // has answers
    expect(store.getActivity(id)).toMatchObject({ type: "poll" })

    await call("/api/v1/activities/dinner/reset", { key, method: "POST" })
    const changed = await patch({ type: "word-cloud", config: { prompt: "Ideas?", maxWords: 2 } })
    expect(changed.status).toBe(200)
    expect(await changed.json()).toMatchObject({
      type: "word-cloud",
      config: { prompt: "Ideas?", maxWords: 2 },
    })
    expect(store.getResults("dinner")).toMatchObject({ type: "word-cloud", results: { words: [] } })

    // Without a config the new type starts from its default one.
    expect(await (await patch({ type: "wheel" })).json()).toMatchObject({
      type: "wheel",
      config: wheel.defaultConfig(),
    })
  })

  it("refuses duplicate or malformed slugs", async () => {
    const create = (slug: string) =>
      call("/api/admin/activities", {
        as: "admin",
        body: { type: "poll", title: "T", slug, presentationId: groupId() },
      })
    expect((await create("dinner")).status).toBe(201)
    expect((await create("dinner")).status).toBe(409)
    expect((await create("Not A Slug")).status).toBe(400)
  })
})

describe("groups", () => {
  const admin = (path: string, body?: unknown, method?: string) => call(path, { as: "admin", body, method })

  it("are required: an activity cannot be created or moved out of one", async () => {
    expect((await admin("/api/admin/activities", { type: "poll", title: "T", slug: "t" })).status).toBe(400)
    const created = await admin("/api/admin/activities", {
      type: "poll",
      title: "T",
      slug: "t",
      presentationId: groupId(),
    })
    expect(created.status).toBe(201)
    expect((await admin("/api/admin/activities/t", { presentationId: null }, "PATCH")).status).toBe(400)
  })

  it("run as a presentation or live: only presentations become the running one", async () => {
    const live = store.createPresentation({ title: "Serata", slug: "serata", mode: "live" })
    const talk = store.createPresentation({ title: "Talk", slug: "talk" })
    expect(talk.mode).toBe("presentation")
    const wheelInLive = store.createActivity({ type: "poll", title: "W", slug: "w", presentationId: live.id })
    const pollInTalk = store.createActivity({ type: "poll", title: "P", slug: "p", presentationId: talk.id })
    store.setStage(pollInTalk.id, "closed")
    expect(store.getStage().presentationId).toBe(talk.id)
    // A live activity on stage leaves the running presentation as it is.
    store.setStage(wheelInLive.id, "closed")
    expect(store.getStage().presentationId).toBe(talk.id)
    expect((await admin("/api/admin/stage/presentation", { presentation: "serata" })).status).toBe(409)
    // Switching the running one to live ends it.
    const patched = await admin("/api/admin/presentations/talk", { mode: "live" }, "PATCH")
    expect(await patched.json()).toMatchObject({ mode: "live" })
    expect(store.getStage().presentationId).toBeNull()
    expect((await admin("/api/admin/presentations/talk", { mode: "nope" }, "PATCH")).status).toBe(400)
    const listed = await (await admin("/api/admin/presentations")).json()
    expect(listed).toContainEqual({
      id: live.id,
      slug: "serata",
      title: "Serata",
      mode: "live",
      archived: false,
    })
  })

  it("with activities cannot be deleted, only archived", async () => {
    const talk = store.createPresentation({ title: "Talk", slug: "talk" })
    store.createActivity({ type: "poll", title: "P", slug: "p", presentationId: talk.id })
    expect((await admin("/api/admin/presentations/talk", undefined, "DELETE")).status).toBe(409)
    const empty = store.createPresentation({ title: "Empty", slug: "empty" })
    expect((await admin(`/api/admin/presentations/${empty.id}`, undefined, "DELETE")).status).toBe(204)
  })
})

describe("archiving", () => {
  const admin = (path: string, body?: unknown, method?: string) => call(path, { as: "admin", body, method })

  it("takes an activity off its stage, keeps it off, and restores it", async () => {
    const poll = await createPoll()
    store.setStage(poll.id, "open")
    const archived = await admin(`/api/admin/activities/${poll.id}/archive`, { archived: true })
    expect(archived.status).toBe(200)
    expect((await archived.json()).archivedAt).toEqual(expect.any(Number))
    expect(store.getStage().activityId).toBeNull()
    expect((await admin("/api/admin/stage", { activity: poll.id })).status).toBe(409)
    const other = store.createStage({ name: "Altro", audience: { kind: "everyone" } })
    expect((await admin(`/api/admin/stages/${other.id}`, { activity: poll.id })).status).toBe(409)
    const listed = (await (await admin("/api/admin/activities")).json()) as {
      id: string
      archived: boolean
    }[]
    expect(listed.find((a) => a.id === poll.id)?.archived).toBe(true)
    // Answers survive: archiving only hides.
    await admin(`/api/admin/activities/${poll.id}/archive`, { archived: false })
    expect((await admin("/api/admin/stage", { activity: poll.id })).status).toBe(200)
    expect((await admin(`/api/admin/activities/${poll.id}/archive`, {})).status).toBe(400)
    expect(
      (await call(`/api/admin/activities/${poll.id}/archive`, { as: "socio", body: { archived: true } }))
        .status,
    ).toBe(403)
  })

  it("archives a group with its activities: off every stage, no longer running", async () => {
    const talk = store.createPresentation({ title: "Talk", slug: "talk" })
    const onStage = store.createActivity({ type: "poll", title: "A", slug: "a", presentationId: talk.id })
    const elsewhere = store.createActivity({ type: "poll", title: "B", slug: "b", presentationId: talk.id })
    const other = store.createStage({ name: "Altro", audience: { kind: "everyone" } })
    store.setStage(onStage.id, "closed")
    store.putOnStage(other.id, elsewhere.id, "closed")
    expect(store.getStage().presentationId).toBe(talk.id)
    const res = await admin(`/api/admin/presentations/${talk.id}/archive`, { archived: true })
    expect(await res.json()).toMatchObject({ archivedAt: expect.any(Number) })
    expect(store.getStage()).toMatchObject({ activityId: null, presentationId: null })
    expect(store.getNamedStage(other.id)?.activityId).toBeNull()
    expect(store.isArchived(store.requireActivity(onStage.id))).toBe(true)
    expect(() => store.setStage(onStage.id, "open")).toThrow(/archived/)
    expect(() => store.setStagePresentation(talk.id)).toThrow(/archived/)
    store.setPresentationArchived(talk.id, false)
    expect(store.isArchived(store.requireActivity(onStage.id))).toBe(false)
  })

  it("takes no new activities into an archived group, but keeps editing the ones inside", async () => {
    const old = store.createPresentation({ title: "Old", slug: "old" })
    const inside = store.createActivity({ type: "poll", title: "In", slug: "in", presentationId: old.id })
    const outside = store.createActivity({
      type: "poll",
      title: "Out",
      slug: "out",
      presentationId: groupId(),
    })
    store.setPresentationArchived(old.id, true)
    const created = await admin("/api/admin/activities", {
      type: "poll",
      title: "New",
      slug: "new",
      presentationId: old.id,
    })
    expect(created.status).toBe(409)
    expect(
      (await admin(`/api/admin/activities/${outside.id}`, { presentationId: old.id }, "PATCH")).status,
    ).toBe(409)
    const renamed = await admin(
      `/api/admin/activities/${inside.id}`,
      { title: "Renamed", presentationId: old.id },
      "PATCH",
    )
    expect(renamed.status).toBe(200)
  })
})

describe("audience leaderboard visibility", () => {
  it("starts hidden and follows the Live switch immediately without changing the stage or scores", async () => {
    const poll = await createPoll()
    const talk = store.createPresentation({ title: "Talk", slug: "talk" })
    store.updateActivity(poll.id, { presentationId: talk.id })
    store.setStage(poll.id, "open")
    const initialStage = store.getStage()
    const events: unknown[] = []
    store.events.on("stage", (stage) => events.push(stage))
    const phone = async () => (await call("/api/audience/stage", { as: "socio" })).json()
    expect((await phone()).leaderboard).toBeNull()
    expect((await (await call("/api/admin/stage", { as: "admin" })).json()).showLeaderboard).toBe(false)
    const enabled = await call("/api/admin/stage/leaderboard", {
      as: "admin",
      body: { showLeaderboard: true },
    })
    expect(enabled.status).toBe(200)
    expect((await enabled.json()).showLeaderboard).toBe(true)
    expect(events).toHaveLength(1)
    expect((await phone()).leaderboard).toMatchObject({ title: "Talk" })
    expect(new Store(storeDb).getShowLeaderboard()).toBe(true)
    expect(store.getStage()).toEqual(initialStage)
    const resultsBefore = store.getLeaderboard(talk.id)
    await call("/api/admin/stage/leaderboard", { as: "admin", body: { showLeaderboard: false } })
    expect(events).toHaveLength(2)
    expect((await phone()).leaderboard).toBeNull()
    expect(store.getLeaderboard(talk.id)).toEqual(resultsBefore)
  })

  it("requires admin access or the presentation API key and validates the switch value", async () => {
    for (const [as, status] of [
      [undefined, 401],
      ["socio", 403],
    ] as const) {
      expect(
        (await call("/api/admin/stage/leaderboard", { as, body: { showLeaderboard: true } })).status,
      ).toBe(status)
    }
    expect(
      (await call("/api/admin/stage/leaderboard", { as: "admin", body: { showLeaderboard: "true" } })).status,
    ).toBe(400)
    expect(store.getShowLeaderboard()).toBe(false)
    const enabled = await call("/api/v1/stage/leaderboard", {
      key: store.getApiKey(),
      body: { showLeaderboard: true },
    })
    expect(enabled.status).toBe(200)
    expect(store.getShowLeaderboard()).toBe(true)
  })
})
