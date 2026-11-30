import type { MiddlewareHandler } from "hono"
import { describe, expect, it, vi } from "vitest"
import { createApp } from "../src/server/app.ts"
import type { AuthVariables, SessionUser } from "../src/server/auth.ts"
import { openDatabase } from "../src/server/db.ts"
import { Store } from "../src/server/store.ts"

const people: Record<string, SessionUser> = {
  admin: { id: "admin", name: "Ada", canParticipate: true, isAdmin: true },
  x: {
    id: "x",
    name: "Xena",
    email: "x@example.test",
    emailVerified: true,
    canParticipate: true,
    isAdmin: false,
  },
  y: {
    id: "y",
    name: "Yuri",
    email: "y@example.test",
    emailVerified: true,
    canParticipate: true,
    isAdmin: false,
  },
  guest: {
    id: "guest",
    name: "Nico",
    email: "guest@example.test",
    emailVerified: true,
    canParticipate: false,
    isAdmin: false,
  },
}

const session: MiddlewareHandler<{ Variables: AuthVariables }> = async (c, next) => {
  c.set("user", people[c.req.header("x-test-user") ?? ""] ?? null)
  await next()
}

const pollConfig = (question: string) => ({
  question,
  options: [
    { id: "y", label: "Yes" },
    { id: "n", label: "No" },
  ],
  maxChoices: 1,
})

function setup() {
  const store = new Store(openDatabase(":memory:"))
  const app = createApp({ store, session })
  const call = async (path: string, as?: string, method = "GET", body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: {
        ...(as ? { "x-test-user": as } : {}),
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    // biome-ignore lint/suspicious/noExplicitAny: response shapes are asserted by each test
    return { status: res.status, json: (await res.json().catch(() => null)) as any }
  }
  const poll = (slug: string, extra: Parameters<Store["updateActivity"]>[1] = {}) => {
    const activity = store.createActivity({ type: "poll", title: `Internal ${slug}`, slug })
    return store.updateActivity(activity.id, { config: pollConfig(`Question ${slug}?`), ...extra })
  }
  const view = async (as: string) => (await call("/api/audience/stage", as)).json
  const boardIds = async (as: string) =>
    (await view(as)).board.map((item: { activity: { id: string } }) => item.activity.id)
  const vote = (as: string, activityId: string) =>
    call("/api/audience/respond", as, "POST", { activityId, response: { choices: ["y"] } })
  return { store, call, poll, view, boardIds, vote }
}

describe("the home board", () => {
  it("shows different people different activities at once, alongside the stage", async () => {
    const { store, poll, view, boardIds, vote } = setup()
    const forX = poll("for-x", { audienceEmails: ["x@example.test"], publicName: "  Cena di X  " })
    const forY = poll("for-y", { audienceEmails: ["y@example.test"] })
    const everyone = poll("everyone")
    store.setBoard(forX.id, "open")
    store.setBoard(forY.id, "open")
    store.setStage(everyone.id, "open")

    expect(await boardIds("x")).toEqual([forX.id])
    expect(await boardIds("y")).toEqual([forY.id])
    expect(await boardIds("admin")).toEqual([])
    // The stage is still there for everybody.
    expect(await view("y")).toMatchObject({ activity: { id: everyone.id }, status: "open" })
    // Phones get the public name, never the internal title nor the email list.
    const xView = await view("x")
    expect(xView.board[0]).toMatchObject({
      status: "open",
      activity: { id: forX.id, type: "poll", name: "Cena di X" },
      myResponse: null,
    })
    expect(JSON.stringify(xView)).not.toContain("Internal")
    expect(JSON.stringify(xView)).not.toContain("example.test")

    expect((await vote("x", forX.id)).status).toBe(200)
    expect((await vote("x", forY.id)).status).toBe(409)
    expect((await vote("y", forY.id)).status).toBe(200)
    expect((await vote("y", everyone.id)).status).toBe(200)
    expect((await view("x")).board[0].myResponse).toEqual({ choices: ["y"] })
    expect(store.getResults(forX.id).results).toMatchObject({ totalVoters: 1 })
  })

  it("opens, closes and takes off each activity on its own", async () => {
    const { store, poll, view, vote } = setup()
    const a = poll("a")
    const b = poll("b")
    store.setBoard(a.id, "open")
    store.setBoard(b.id, "closed")
    expect((await view("x")).board.map((item: { status: string }) => item.status)).toEqual(["open", "closed"])
    expect((await vote("x", a.id)).status).toBe(200)
    expect((await vote("x", b.id)).status).toBe(409)
    store.setBoard(b.id, "open")
    store.setBoard(a.id, "closed")
    expect((await vote("x", a.id)).status).toBe(409)
    expect((await vote("x", b.id)).status).toBe(200)
    // Order stays the one they were put there in.
    expect((await view("x")).board.map((item: { activity: { id: string } }) => item.activity.id)).toEqual([
      a.id,
      b.id,
    ])
    store.setBoard(a.id, null)
    expect((await view("x")).board).toHaveLength(1)
    store.deleteActivity(b.id)
    expect((await view("x")).board).toEqual([])
  })

  it("keeps the order activities were put there in, even within the same millisecond", () => {
    const { store, poll } = setup()
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000)
    try {
      const ids = ["p1", "p2", "p3", "p4", "p5"].map((slug) => poll(slug).id)
      for (const id of ids) store.setBoard(id, "open")
      expect(store.listBoard().map((activity) => activity.id)).toEqual(ids)
      // Closing or reopening keeps the place.
      store.setBoard(ids[0] as string, "closed")
      expect(store.listBoard()[0]?.id).toBe(ids[0])
    } finally {
      now.mockRestore()
    }
  })

  it("tells phones when the activity a board item is reserved to is deleted", () => {
    const { store, poll } = setup()
    const source = poll("source")
    const restricted = poll("restricted", { audienceActivityId: source.id })
    const unrelated = poll("unrelated")
    store.setBoard(restricted.id, "open")
    const board = vi.fn()
    store.events.on("board", board)
    store.deleteActivity(unrelated.id)
    expect(board).not.toHaveBeenCalled()
    store.deleteActivity(source.id)
    expect(board).toHaveBeenCalledTimes(1)
  })

  it("opens nothing reserved to an email the IdP did not verify", async () => {
    const { store, poll } = setup()
    const a = poll("a", { audienceEmails: ["x@example.test"] })
    const x = people.x as SessionUser
    expect(store.canSee(a, x)).toBe(true)
    expect(store.canSee(a, { ...x, emailVerified: true })).toBe(true)
    expect(store.canSee(a, { ...x, emailVerified: false })).toBe(false)
    // No claim (older sessions, an IdP that does not say): not verified.
    expect(store.canSee(a, { ...x, emailVerified: undefined })).toBe(false)
  })

  it("sends the board as soon as an admin or presentation stream connects, even when empty", async () => {
    const { store, poll } = setup()
    const app = createApp({ store, session })
    const firstBoard = async () => {
      const controller = new AbortController()
      const res = await app.request(`/api/v1/events?key=${store.getApiKey()}`, { signal: controller.signal })
      const reader = (res.body as ReadableStream<Uint8Array>).getReader()
      const decoder = new TextDecoder()
      let text = ""
      const deadline = Date.now() + 2000
      try {
        while (Date.now() < deadline) {
          const found = text.match(/event: board\ndata: (.*)\n/)
          if (found) return JSON.parse(found[1] as string)
          const chunk = await Promise.race([
            reader.read(),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), deadline - Date.now())),
          ])
          if (chunk && !chunk.done) text += decoder.decode(chunk.value, { stream: true })
        }
        return undefined
      } finally {
        controller.abort()
        await reader.cancel().catch(() => {})
      }
    }
    expect(await firstBoard()).toEqual([])
    const a = poll("a")
    store.setBoard(a.id, "closed")
    expect(await firstBoard()).toEqual([{ id: a.id, slug: "a", status: "closed" }])
  })

  it("keeps an activity in one place: on stage or on the board", () => {
    const { store, poll } = setup()
    const a = poll("a")
    store.setBoard(a.id, "open")
    store.setStage(a.id, "open")
    expect(store.requireActivity(a.id).board).toBeNull()
    expect(() => store.setBoard(a.id, "open")).toThrow("off stage")
    store.clearStage()
    expect(store.setBoard(a.id, "closed").board).toMatchObject({ status: "closed" })
    const santa = store.createActivity({ type: "secret-santa", title: "Natale", slug: "santa" })
    expect(() => store.setBoard(santa.id, "open")).toThrow("Secret Santa")
    expect(() => store.updateActivity(a.id, { type: "word-cloud" })).toThrow("off the home page")
  })

  it("hides Soci-only board activities from people who are not Soci", async () => {
    const { store, poll, boardIds, vote } = setup()
    const a = poll("a", { membersOnly: true })
    store.setBoard(a.id, "open")
    expect(await boardIds("guest")).toEqual([])
    expect(await boardIds("x")).toEqual([a.id])
    expect((await vote("guest", a.id)).status).toBe(403)
  })

  it("draws a board game and closes it there, leaving the stage alone", async () => {
    const { store, poll, view } = setup()
    const onStage = poll("on-stage")
    store.setStage(onStage.id, "open")
    const lottery = store.createActivity({ type: "number-lottery", title: "Lottery", slug: "lottery" })
    expect(() => store.drawNumber(lottery.id)).toThrow("on stage first")
    store.setBoard(lottery.id, "open")
    store.respond(lottery.id, { id: "x", name: "Xena" }, { number: 50 })
    store.drawNumber(lottery.id)
    expect(store.requireActivity(lottery.id).board).toMatchObject({ status: "closed" })
    expect(store.getStage()).toMatchObject({ activityId: onStage.id, status: "open" })
    const [item] = (await view("x")).board
    expect(item).toMatchObject({ status: "closed", outcome: { youWon: true } })
    expect(() => store.setBoard(lottery.id, "open")).toThrow("Reset this lottery")
  })

  it("closes a first-correct quiz on the board as soon as someone gets it", () => {
    const { store } = setup()
    const quiz = store.createActivity({ type: "memory-quiz", title: "Quiz", slug: "quiz" })
    store.updateActivity(quiz.id, {
      config: { question: "Colour?", acceptedAnswers: ["blue"], scoring: "first" },
    })
    store.setBoard(quiz.id, "open")
    store.respond(quiz.id, { id: "x", name: "Xena" }, { answer: "Blue" })
    expect(store.requireActivity(quiz.id).board).toMatchObject({ status: "closed" })
    expect(() => store.respond(quiz.id, { id: "y", name: "Yuri" }, { answer: "blue" })).toThrow(
      "not accepting answers",
    )
  })

  it("is driven by admins and by the presentation API", async () => {
    const { store, call, poll } = setup()
    const a = poll("a", { audienceEmails: ["x@example.test"] })
    expect((await call(`/api/admin/activities/${a.id}/board`, "x", "POST", { status: "open" })).status).toBe(
      403,
    )
    expect(
      (await call(`/api/admin/activities/${a.id}/board`, "admin", "POST", { status: "open" })).json,
    ).toEqual({
      id: a.id,
      slug: "a",
      board: "open",
    })
    const key = store.getApiKey()
    expect(
      (await call(`/api/v1/activities/a/board?key=${key}`, undefined, "POST", { status: "closed" })).json,
    ).toMatchObject({ board: "closed" })
    expect(
      (await call(`/api/v1/activities/a/board?key=${key}`, undefined, "POST", { status: "maybe" })).status,
    ).toBe(400)
    const listed = (await call(`/api/v1/activities?key=${key}`)).json
    expect(listed[0]).toMatchObject({ slug: "a", board: "closed", publicName: null, audienceEmailCount: 1 })
    expect(
      (await call(`/api/v1/activities/a/board?key=${key}`, undefined, "POST", { status: null })).json,
    ).toMatchObject({ board: null })
  })

  it("still saves an activity whose audience activity was deleted, keeping it hidden", async () => {
    const { store, poll, call } = setup()
    const source = poll("source")
    const restricted = poll("restricted", { audienceActivityId: source.id })
    store.deleteActivity(source.id)
    // The editor sends the whole draft back, deleted source included.
    const saved = await call(`/api/admin/activities/${restricted.id}`, "admin", "PATCH", {
      title: "Renamed",
      audienceActivityId: source.id,
      audienceEmails: [],
    })
    expect(saved.status).toBe(200)
    expect(saved.json).toMatchObject({ title: "Renamed", audienceActivityId: source.id })
    // Pointing it at another deleted one is still refused.
    expect(() => store.updateActivity(restricted.id, { audienceActivityId: "gone" })).toThrow()
  })

  it("puts a board activity on stage with one update to phones, already showing it there", () => {
    const { store, poll } = setup()
    const a = poll("a")
    store.setBoard(a.id, "open")
    const seen: { stage: string | null; board: string[] }[] = []
    const record = () =>
      seen.push({
        stage: store.getAudienceStage().activity?.id ?? null,
        board: store.listBoard().map((activity) => activity.id),
      })
    store.events.on("stage", record)
    store.events.on("board", record)
    store.setStage(a.id, "open")
    // Never a moment where it is on neither.
    expect(seen.every((state) => state.stage === a.id || state.board.includes(a.id))).toBe(true)
  })

  it("checks once per answer, not once per phone, whether answers change who sees what", async () => {
    const { store, poll } = setup()
    const source = poll("source")
    const restricted = poll("restricted", { audienceActivityId: source.id })
    store.setBoard(restricted.id, "open")
    const visibility = vi.fn()
    store.events.on("visibility", visibility)
    const check = vi.spyOn(store, "isShownAudienceSource")
    store.setStage(source.id, "open")
    store.respond(source.id, { id: "x", name: "Xena" }, { choices: ["y"] })
    expect(visibility).toHaveBeenCalledTimes(1)
    expect(check).toHaveBeenCalledTimes(1)
    // Answers to anything nobody's visibility depends on change nothing.
    const other = poll("other")
    store.setStage(other.id, "open")
    store.respond(other.id, { id: "x", name: "Xena" }, { choices: ["y"] })
    expect(visibility).toHaveBeenCalledTimes(1)
  })
})
