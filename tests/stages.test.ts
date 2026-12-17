import type { MiddlewareHandler } from "hono"
import { describe, expect, it, vi } from "vitest"
import { createApp } from "../src/server/app.ts"
import type { AuthVariables, SessionUser } from "../src/server/auth.ts"
import { openDatabase } from "../src/server/db.ts"
import { MAIN_STAGE, Store } from "../src/server/store.ts"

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
  const db = openDatabase(":memory:")
  const store = new Store(db)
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
  /** The activities this person sees, first the one their phone shows. */
  const seen = async (as: string) =>
    (await view(as)).stages.map((item: { activity: { id: string } }) => item.activity.id)
  const vote = (as: string, activityId: string) =>
    call("/api/audience/respond", as, "POST", { activityId, response: { choices: ["y"] } })
  return { db, store, app, call, poll, view, seen, vote }
}

describe("stages", () => {
  it("starts with the main stage, for everybody", () => {
    const { store } = setup()
    expect(store.listStages()).toEqual([
      expect.objectContaining({ id: MAIN_STAGE, name: "Palco principale", audience: { kind: "everyone" } }),
    ])
  })

  it("shows each person the stages of their audience, first the one that comes first", async () => {
    const { store, poll, seen, view, vote } = setup()
    const soci = store.createStage({ name: "Soci", audience: { kind: "members" } })
    const listX = store.createStage({
      name: "Lista X",
      audience: { kind: "people", activityId: null, emails: [" X@Example.test "] },
    })
    const forAll = poll("for-all")
    const forSoci = poll("for-soci", { publicName: "  Cena dei soci  " })
    const forX = poll("for-x")
    store.setStage(forAll.id, "open")
    store.putOnStage(soci.id, forSoci.id, "open")
    store.putOnStage(listX.id, forX.id, "open")

    // Newer stages come first; the main stage last.
    expect(store.listStages().map((stage) => stage.id)).toEqual([listX.id, soci.id, MAIN_STAGE])
    expect(await seen("x")).toEqual([forX.id, forSoci.id, forAll.id])
    expect(await seen("y")).toEqual([forSoci.id, forAll.id])
    expect(await seen("guest")).toEqual([forAll.id])
    // Admins count as Soci, but are on no email list.
    expect(await seen("admin")).toEqual([forSoci.id, forAll.id])

    // Phones get the public name, never the internal title, the stage name nor the emails.
    const xView = await view("x")
    expect(xView.stages[1]).toMatchObject({
      stage: soci.id,
      status: "open",
      activity: { id: forSoci.id, name: "Cena dei soci" },
      myResponse: null,
      locked: false,
    })
    const text = JSON.stringify(xView)
    for (const hidden of ["Internal", "example.test", "Lista X", 'Soci"']) expect(text).not.toContain(hidden)

    expect((await vote("x", forX.id)).status).toBe(200)
    expect((await vote("y", forX.id)).status).toBe(409)
    expect((await vote("guest", forSoci.id)).status).toBe(409)
    expect((await vote("guest", forAll.id)).status).toBe(200)

    // Reordering changes who sees what first.
    store.orderStages([MAIN_STAGE, soci.id, listX.id])
    expect(await seen("x")).toEqual([forAll.id, forSoci.id, forX.id])
  })

  it("shows a stage to the participants of an activity, live as they sign up", async () => {
    const { store, poll, seen } = setup()
    const source = poll("source")
    const stage = store.createStage({
      name: "Partecipanti",
      audience: { kind: "people", activityId: source.slug, emails: [] },
    })
    const inside = poll("inside")
    store.putOnStage(stage.id, inside.id, "open")
    store.setStage(source.id, "open")
    expect(await seen("x")).toEqual([source.id])
    const visibility = vi.fn()
    store.events.on("visibility", visibility)
    store.respond(source.id, { id: "x", name: "Xena" }, { choices: ["y"] })
    expect(visibility).toHaveBeenCalledTimes(1)
    expect(await seen("x")).toEqual([inside.id, source.id])
    // Its source deleted: nobody sees it any more, and phones hear about it.
    const stages = vi.fn()
    store.events.on("stages", stages)
    store.deleteActivity(source.id)
    expect(stages).toHaveBeenCalled()
    expect(await seen("x")).toEqual([])
  })

  it("opens nothing reserved to an email the IdP did not verify", () => {
    const { store } = setup()
    const stage = store.createStage({
      name: "X",
      audience: { kind: "people", activityId: null, emails: ["x@example.test"] },
    })
    const x = people.x as SessionUser
    expect(store.canSeeStage(stage, x)).toBe(true)
    expect(store.canSeeStage(stage, { ...x, emailVerified: false })).toBe(false)
    expect(store.canSeeStage(stage, { ...x, emailVerified: undefined })).toBe(false)
  })

  it("keeps an activity on one stage at a time, moving it in one step", async () => {
    const { store, poll, seen } = setup()
    const other = store.createStage({ name: "Altro", audience: { kind: "everyone" } })
    const a = poll("a")
    store.setStage(a.id, "open")
    const states: (string | null)[][] = []
    const record = () => states.push(store.listStages().map((stage) => stage.activityId))
    store.events.on("stage", record)
    store.events.on("stages", record)
    store.putOnStage(other.id, a.id, "closed")
    expect(states.length).toBeGreaterThanOrEqual(2)
    // Never on both, never on neither.
    expect(states.every((ids) => ids.filter((id) => id === a.id).length === 1)).toBe(true)
    expect(store.getStage().activityId).toBeNull()
    expect(store.stageShowing(a.id)?.id).toBe(other.id)
    expect(await seen("x")).toEqual([a.id])
  })

  it("opens, closes and clears each stage on its own", async () => {
    const { store, poll, vote } = setup()
    const other = store.createStage({ name: "Altro", audience: { kind: "everyone" } })
    const a = poll("a")
    const b = poll("b")
    store.setStage(a.id, "open")
    store.putOnStage(other.id, b.id, "closed")
    expect((await vote("x", a.id)).status).toBe(200)
    expect((await vote("x", b.id)).status).toBe(409)
    store.setStatusOn(other.id, "open")
    store.setStageStatus("closed")
    expect((await vote("x", a.id)).status).toBe(409)
    expect((await vote("x", b.id)).status).toBe(200)
    store.clearStageOn(other.id)
    expect(store.getNamedStage(other.id)).toMatchObject({ activityId: null, status: "closed" })
    expect(() => store.setStatusOn(other.id, "open")).toThrow("Nothing is on this stage")
    expect(store.getStage().activityId).toBe(a.id)
  })

  it("locks Soci-only activities for people who are not Soci, wherever they are", async () => {
    const { store, poll, view, vote } = setup()
    const a = poll("a", { membersOnly: true })
    store.setStage(a.id, "open")
    expect((await view("guest")).stages[0]).toMatchObject({ locked: true })
    expect((await view("x")).stages[0]).toMatchObject({ locked: false })
    expect((await vote("guest", a.id)).status).toBe(403)
  })

  it("draws a game on its own stage and closes it there, leaving the main stage alone", async () => {
    const { store, poll, view } = setup()
    const other = store.createStage({ name: "Altro", audience: { kind: "everyone" } })
    const onMain = poll("on-main")
    store.setStage(onMain.id, "open")
    const lottery = store.createActivity({ type: "number-lottery", title: "Lottery", slug: "lottery" })
    expect(() => store.drawNumber(lottery.id)).toThrow("on a stage first")
    store.putOnStage(other.id, lottery.id, "open")
    store.respond(lottery.id, { id: "x", name: "Xena" }, { number: 50 })
    store.drawNumber(lottery.id)
    expect(store.getNamedStage(other.id)).toMatchObject({ activityId: lottery.id, status: "closed" })
    expect(store.getStage()).toMatchObject({ activityId: onMain.id, status: "open" })
    const item = (await view("x")).stages.find(
      (s: { activity: { id: string } }) => s.activity.id === lottery.id,
    )
    expect(item).toMatchObject({ status: "closed", outcome: { youWon: true } })
  })

  it("closes a first-correct quiz on its stage as soon as someone gets it", () => {
    const { store } = setup()
    const other = store.createStage({ name: "Altro", audience: { kind: "everyone" } })
    const quiz = store.createActivity({ type: "memory-quiz", title: "Quiz", slug: "quiz" })
    store.updateActivity(quiz.id, {
      config: { question: "Colour?", acceptedAnswers: ["blue"], scoring: "first" },
    })
    store.putOnStage(other.id, quiz.id, "open")
    store.respond(quiz.id, { id: "x", name: "Xena" }, { answer: "Blue" })
    expect(store.getNamedStage(other.id)?.status).toBe("closed")
    expect(() => store.respond(quiz.id, { id: "y", name: "Yuri" }, { answer: "blue" })).toThrow(
      "not accepting answers",
    )
  })

  it("takes archived and deleted activities off their stage, and refuses a type change on stage", () => {
    const { store, poll } = setup()
    const other = store.createStage({ name: "Altro", audience: { kind: "everyone" } })
    const a = poll("a")
    const b = poll("b")
    store.putOnStage(other.id, a.id, "open")
    expect(() => store.updateActivity(a.id, { type: "word-cloud" })).toThrow("off stage")
    store.setActivityArchived(a.id, true)
    expect(store.getNamedStage(other.id)?.activityId).toBeNull()
    expect(() => store.putOnStage(other.id, a.id, "open")).toThrow("archived")
    store.putOnStage(other.id, b.id, "open")
    store.deleteActivity(b.id)
    expect(store.getNamedStage(other.id)?.activityId).toBeNull()
  })

  it("gives only a Secret Santa a new audience of its own", () => {
    const { store, poll } = setup()
    expect(() => poll("a", { audienceEmails: ["x@example.test"] })).toThrow("Only a Secret Santa")
    const santa = store.createActivity({
      type: "secret-santa",
      title: "Natale",
      slug: "santa",
      audienceEmails: ["x@example.test"],
    })
    expect(santa.audienceEmails).toEqual(["x@example.test"])
  })

  it("keeps applying an audience saved before stages, wherever the activity goes", async () => {
    const { db, store, poll, seen, vote, call } = setup()
    const a = poll("a")
    // As the migration leaves an activity that had a "Visible to".
    db.prepare("UPDATE activities SET audience_emails = ? WHERE id = ?").run(
      JSON.stringify(["x@example.test"]),
      a.id,
    )
    // A slide puts it on the main stage, for everybody: still only its own audience sees it.
    store.setStage(a.slug, "open")
    expect(await seen("x")).toEqual([a.id])
    expect(await seen("y")).toEqual([])
    expect((await vote("y", a.id)).status).toBe(409)
    // Kept as is, the rest of it saves; changed, it is refused; removed, everybody sees it.
    expect(store.updateActivity(a.id, { title: "Renamed" }).audienceEmails).toEqual(["x@example.test"])
    expect(() => store.updateActivity(a.id, { audienceEmails: ["y@example.test"] })).toThrow(
      "Only a Secret Santa",
    )
    store.updateActivity(a.id, { audienceEmails: [] })
    expect(await seen("y")).toEqual([a.id])
    expect((await call(`/api/admin/activities/${a.id}`, "admin")).status).toBe(200)
  })

  it("refuses to act on a stage when something else is on it now", async () => {
    const { store, poll, call } = setup()
    const a = poll("a")
    const b = poll("b")
    store.setStage(a.id, "open")
    store.setStage(b.id, "open")
    expect((await call("/api/admin/stages/main/close", "admin", "POST", { activity: a.id })).status).toBe(409)
    expect((await call("/api/admin/stages/main/clear", "admin", "POST", { activity: "a" })).status).toBe(409)
    expect(store.getStage()).toMatchObject({ activityId: b.id, status: "open" })
    expect((await call("/api/admin/stages/main/close", "admin", "POST", { activity: "b" })).status).toBe(200)
    // Without it, as slides do, it acts on whatever is there.
    expect((await call("/api/admin/stages/main/clear", "admin", "POST")).status).toBe(200)
    expect(store.getStage().activityId).toBeNull()
  })

  it("never lets a presentation take an activity off a stage an admin put it on", async () => {
    const { store, poll, app } = setup()
    const a = poll("a")
    const soci = store.createStage({ name: "Soci", audience: { kind: "members" } })
    store.putOnStage(soci.id, a.id, "open")
    const key = store.getApiKey()
    const post = (path: string, body?: unknown) =>
      app.request(path, {
        method: "POST",
        headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify(body ?? {}),
      })
    expect((await post("/api/v1/stage", { activity: "a" })).status).toBe(409)
    expect((await post("/api/v1/stages/main", { activity: "a" })).status).toBe(409)
    // Nor release it by clearing that stage or putting something else there.
    poll("b")
    expect((await post(`/api/v1/stages/${soci.id}/clear`)).status).toBe(409)
    expect((await post(`/api/v1/stages/${soci.id}`, { activity: "b" })).status).toBe(409)
    expect(store.stageShowing(a.id)?.id).toBe(soci.id)
    // Once an admin clears it, it may go on the main stage.
    store.clearStageOn(soci.id)
    expect((await post("/api/v1/stage", { activity: "a" })).status).toBe(200)
  })

  it("refuses a move when the activity left the stage the caller saw it on", async () => {
    const { store, poll, call } = setup()
    const a = poll("a")
    const other = store.createStage({ name: "Soci", audience: { kind: "members" } })
    store.putOnStage(other.id, a.id, "closed")
    const res = await call("/api/admin/stages/main", "admin", "POST", {
      activity: "a",
      status: "open",
      from: null,
    })
    expect(res.status).toBe(409)
    expect(store.stageShowing(a.id)?.id).toBe(other.id)
    const ok = await call("/api/admin/stages/main", "admin", "POST", {
      activity: "a",
      status: "open",
      from: other.id,
    })
    expect(ok.status).toBe(200)
  })

  it("takes no archived activity as a new audience source, but keeps one already chosen", () => {
    const { store, poll } = setup()
    const source = poll("source")
    const stage = store.createStage({
      name: "Partecipanti",
      audience: { kind: "people", activityId: source.id, emails: [] },
    })
    store.setActivityArchived(source.id, true)
    const people = { kind: "people" as const, activityId: source.id, emails: ["x@example.test"] }
    expect(store.updateStage(stage.id, { audience: people }).audience).toMatchObject({
      emails: ["x@example.test"],
    })
    expect(() => store.createStage({ name: "Altro", audience: people })).toThrow("is archived")
  })

  it("shows people who are not Soci only that a Soci-only activity is there, not what it asks", async () => {
    const { store, poll, view, call } = setup()
    const a = poll("secret", { membersOnly: true, publicName: "Cena segreta" })
    store.setStage(a.id, "open")
    const guest = await view("guest")
    expect(guest.stages[0]).toMatchObject({ locked: true, activity: { name: null, config: {} } })
    expect(JSON.stringify(guest)).not.toContain("Question secret")
    expect((await view("x")).stages[0].activity.config.question).toBe("Question secret?")
    const res = await call("/api/admin/stages", "admin")
    expect(res.status).toBe(200)
  })

  it("keeps stage answers out of any cache", async () => {
    const { app } = setup()
    for (const [path, as] of [
      ["/api/admin/stages", "admin"],
      ["/api/audience/stage", "x"],
    ] as const) {
      const res = await app.request(path, { headers: { "x-test-user": as } })
      expect(res.headers.get("cache-control")).toBe("no-store")
    }
  })

  it("never puts a Secret Santa on a stage, not even closed", () => {
    const { store } = setup()
    const santa = store.createActivity({ type: "secret-santa", title: "Natale", slug: "santa" })
    const other = store.createStage({ name: "Altro", audience: { kind: "everyone" } })
    for (const stage of [MAIN_STAGE, other.id])
      expect(() => store.putOnStage(stage, santa.id, "closed")).toThrow("Secret Santa runs off stage")
    expect(store.stageShowing(santa.id)).toBeUndefined()
  })

  it("starts a presentation only from the main stage", () => {
    const { store, poll } = setup()
    const talk = store.createPresentation({ title: "Talk", slug: "talk" })
    const a = store.updateActivity(poll("a").id, { presentationId: talk.id })
    const other = store.createStage({ name: "Soci", audience: { kind: "members" } })
    store.putOnStage(other.id, a.id, "open")
    expect(store.getStage().presentationId).toBeNull()
    store.putOnStage(MAIN_STAGE, a.id, "open")
    expect(store.getStage().presentationId).toBe(talk.id)
  })

  it("tells phones when the answers of what is on a stage are reset", () => {
    const { store, poll } = setup()
    const a = poll("a")
    const other = store.createStage({ name: "Altro", audience: { kind: "everyone" } })
    store.putOnStage(other.id, a.id, "open")
    const stages = vi.fn()
    store.events.on("stages", stages)
    store.resetResponses(a.id)
    expect(stages).toHaveBeenCalled()
  })

  it("is managed by admins: names, audiences, order; the main stage stays, for everybody", async () => {
    const { store, call } = setup()
    const created = await call("/api/admin/stages", "admin", "POST", {
      name: " Iscritti ",
      audience: { kind: "people", emails: ["Anna@X.it"] },
    })
    expect(created.status).toBe(201)
    expect(created.json).toMatchObject({
      name: "Iscritti",
      main: false,
      audience: { kind: "people", emailCount: 1, emails: ["anna@x.it"] },
    })
    const id = created.json.id
    expect(
      (await call("/api/admin/stages", "x", "POST", { name: "No", audience: { kind: "everyone" } })).status,
    ).toBe(403)
    expect(
      (await call("/api/admin/stages", "admin", "POST", { name: "Empty", audience: { kind: "people" } }))
        .status,
    ).toBe(400)
    expect(
      (await call("/api/admin/stages", "admin", "POST", { name: "", audience: { kind: "members" } })).status,
    ).toBe(400)
    expect(
      (
        await call(`/api/admin/stages/${id}`, "admin", "PATCH", {
          name: "Soci",
          audience: { kind: "members" },
        })
      ).json,
    ).toMatchObject({ name: "Soci", audience: { kind: "members" } })
    expect(
      (await call(`/api/admin/stages/${MAIN_STAGE}`, "admin", "PATCH", { audience: { kind: "members" } }))
        .status,
    ).toBe(409)
    expect(
      (await call(`/api/admin/stages/${MAIN_STAGE}`, "admin", "PATCH", { name: "Aula magna" })).json,
    ).toMatchObject({
      name: "Aula magna",
    })
    expect((await call("/api/admin/stages", "admin", "PUT", { order: [MAIN_STAGE] })).status).toBe(400)
    const ordered = await call("/api/admin/stages", "admin", "PUT", { order: [MAIN_STAGE, id] })
    expect(ordered.json.map((stage: { id: string }) => stage.id)).toEqual([MAIN_STAGE, id])
    expect((await call(`/api/admin/stages/${MAIN_STAGE}`, "admin", "DELETE")).status).toBe(409)
    expect((await call(`/api/admin/stages/${id}`, "admin", "DELETE")).status).toBe(204)
    expect(store.listStages()).toHaveLength(1)
  })

  it("is driven through the API key too, never showing the emails", async () => {
    const { store, call, poll } = setup()
    const lista = store.createStage({
      name: "Lista",
      audience: { kind: "people", activityId: null, emails: ["x@example.test"] },
    })
    const bacheca = store.createStage({ name: "Bacheca", audience: { kind: "everyone" } })
    poll("a")
    const key = store.getApiKey()
    const put = await call(`/api/v1/stages/${bacheca.id}?key=${key}`, undefined, "POST", {
      activity: "a",
      status: "closed",
    })
    expect(put.json).toMatchObject({ id: bacheca.id, status: "closed", activity: { slug: "a" } })
    expect(
      (await call(`/api/v1/stages/${bacheca.id}/open?key=${key}`, undefined, "POST")).json,
    ).toMatchObject({
      status: "open",
      answered: 0,
    })
    const listed = (await call(`/api/v1/stages?key=${key}`)).json
    expect(listed[1]).toMatchObject({ name: "Lista", audience: { kind: "people", emailCount: 1 } })
    expect(JSON.stringify(listed)).not.toContain("example.test")
    expect((await call(`/api/v1/activities?key=${key}`)).json[0]).toMatchObject({
      slug: "a",
      stage: { id: bacheca.id, name: "Bacheca", status: "open" },
    })
    // From one stage for everybody to another: the old main-stage routes take it over.
    expect((await call(`/api/v1/stage?key=${key}`, undefined, "POST", { activity: "a" })).json).toMatchObject(
      {
        status: "open",
        activity: { slug: "a" },
      },
    )
    // Stages for a narrower audience are the admins': no showing, opening or clearing there.
    for (const path of ["", "/open", "/close", "/clear"]) {
      const res = await call(`/api/v1/stages/${lista.id}${path}?key=${key}`, undefined, "POST", {
        activity: "a",
      })
      expect(res.status).toBe(409)
    }
  })

  it("sends the stages as soon as an admin or presentation stream connects", async () => {
    const { store, app } = setup()
    const controller = new AbortController()
    const res = await app.request(`/api/v1/events?key=${store.getApiKey()}`, { signal: controller.signal })
    const reader = (res.body as ReadableStream<Uint8Array>).getReader()
    const decoder = new TextDecoder()
    let text = ""
    try {
      while (!/event: stages\ndata: .*\n/.test(text)) {
        const chunk = await reader.read()
        if (chunk.done) break
        text += decoder.decode(chunk.value, { stream: true })
      }
    } finally {
      controller.abort()
      await reader.cancel().catch(() => {})
    }
    const found = text.match(/event: stages\ndata: (.*)\n/)
    expect(JSON.parse(found?.[1] as string)).toEqual([
      expect.objectContaining({ id: MAIN_STAGE, main: true, activity: null }),
    ])
  })

  it("checks once per answer, not once per phone, whether answers change who sees what", () => {
    const { store, poll } = setup()
    const source = poll("source")
    const stage = store.createStage({
      name: "P",
      audience: { kind: "people", activityId: source.id, emails: [] },
    })
    store.putOnStage(stage.id, poll("restricted").id, "open")
    const visibility = vi.fn()
    store.events.on("visibility", visibility)
    const check = vi.spyOn(store, "isShownAudienceSource")
    store.setStage(source.id, "open")
    store.respond(source.id, { id: "x", name: "Xena" }, { choices: ["y"] })
    expect(visibility).toHaveBeenCalledTimes(1)
    expect(check).toHaveBeenCalledTimes(1)
    const other = poll("other")
    store.setStage(other.id, "open")
    store.respond(other.id, { id: "x", name: "Xena" }, { choices: ["y"] })
    expect(visibility).toHaveBeenCalledTimes(1)
  })
})
