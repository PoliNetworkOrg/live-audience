import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { DatabaseSync } from "node:sqlite"
import { afterEach, describe, expect, it } from "vitest"
import { openDatabase } from "../src/server/db.ts"

const dirs: string[] = []
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

function tempPath() {
  const dir = mkdtempSync(join(tmpdir(), "live-audience-db-"))
  dirs.push(dir)
  return join(dir, "test.db")
}

const FIRST = `
  CREATE TABLE activities (id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, type TEXT NOT NULL, title TEXT NOT NULL,
    config TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
  CREATE TABLE responses (activity_id TEXT NOT NULL REFERENCES activities(id) ON DELETE CASCADE, user_id TEXT NOT NULL,
    user_name TEXT NOT NULL, response TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (activity_id, user_id));
  CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE sessions (id TEXT PRIMARY KEY, user TEXT NOT NULL, id_token TEXT, expires_at INTEGER NOT NULL);
`
/** How the pre-merge Secret Santa branch numbered its migrations, right after the first one. */
const BRANCH = [
  FIRST,
  "ALTER TABLE responses ADD COLUMN user_email TEXT;",
  `CREATE TABLE secret_santa_admin_actions (id TEXT PRIMARY KEY, activity_id TEXT NOT NULL REFERENCES activities(id)
    ON DELETE CASCADE, actor_id TEXT NOT NULL, actor_name TEXT NOT NULL, kind TEXT NOT NULL, reason TEXT NOT NULL,
    changes TEXT NOT NULL, created_at INTEGER NOT NULL);`,
]

function columns(db: DatabaseSync, table: string) {
  return (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name)
}

function tables(db: DatabaseSync) {
  return (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as { name: string }[]).map(
    (t) => t.name,
  )
}

describe("openDatabase", () => {
  it.each([2, 3])("upgrades a database the Secret Santa branch left at version %i", (version) => {
    const path = tempPath()
    const old = new DatabaseSync(path)
    for (const migration of BRANCH.slice(0, version)) old.exec(migration)
    old.exec(`PRAGMA user_version = ${version}`)
    old.exec("INSERT INTO activities VALUES ('a1', 'santa', 'secret-santa', 'Natale', '{}', 0, 0)")
    old.close()

    const db = openDatabase(path)
    expect((db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version).toBe(10)
    expect(tables(db)).toEqual(
      expect.arrayContaining(["presentations", "scores", "secret_santa_admin_actions", "stages"]),
    )
    expect(columns(db, "activities")).toEqual(
      expect.arrayContaining([
        "presentation_id",
        "members_only",
        "counts_to_leaderboard",
        "audience_activity_id",
        "audience_emails",
        "public_name",
        "board_status",
        "board_since",
      ]),
    )
    expect(columns(db, "responses")).toContain("user_email")
    expect(db.prepare("SELECT slug FROM activities").all()).toEqual([{ slug: "santa" }])
    db.close()
  })

  it("leaves databases built by main to the regular migrations", () => {
    const path = tempPath()
    openDatabase(path).close()
    const db = openDatabase(path)
    expect((db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version).toBe(10)
    db.close()
  })
})

describe("the groups migration", () => {
  /** A database one step before groups: user_version 7, some activities in no presentation. */
  function beforeGroups(withGeneraleSlug = false) {
    const path = tempPath()
    const db = openDatabase(path)
    db.exec(
      "DROP TABLE stages; ALTER TABLE activities DROP COLUMN archived_at; ALTER TABLE presentations DROP COLUMN mode; ALTER TABLE presentations DROP COLUMN archived_at; PRAGMA user_version = 7;",
    )
    db.exec("INSERT INTO presentations (id, slug, title, created_at) VALUES ('talk', 'talk', 'Talk', 1)")
    if (withGeneraleSlug)
      db.exec("INSERT INTO presentations (id, slug, title, created_at) VALUES ('old', 'generale', 'Old', 1)")
    const insert = db.prepare(
      "INSERT INTO activities (id, slug, type, title, config, presentation_id, created_at, updated_at) VALUES (?, ?, 'poll', 'T', '{}', ?, 1, 1)",
    )
    insert.run("grouped", "grouped", "talk")
    insert.run("loose-1", "loose-1", null)
    insert.run("loose-2", "loose-2", null)
    db.close()
    return path
  }

  it("moves activities without a group into a new live group, Generale", () => {
    const db = openDatabase(beforeGroups())
    const groups = db.prepare("SELECT * FROM presentations ORDER BY slug").all() as Record<string, unknown>[]
    expect(groups).toEqual([
      expect.objectContaining({ slug: "generale", title: "Generale", mode: "live", archived_at: null }),
      expect.objectContaining({ slug: "talk", mode: "presentation" }),
    ])
    const general = groups[0]?.id
    const rows = db.prepare("SELECT id, presentation_id FROM activities ORDER BY id").all()
    expect(rows).toEqual([
      { id: "grouped", presentation_id: "talk" },
      { id: "loose-1", presentation_id: general },
      { id: "loose-2", presentation_id: general },
    ])
    db.close()
  })

  it("picks another slug when generale is taken, and creates nothing when every activity has a group", () => {
    const db = openDatabase(beforeGroups(true))
    const created = db.prepare("SELECT slug FROM presentations WHERE title = 'Generale'").get() as {
      slug: string
    }
    expect(created.slug).toMatch(/^generale-[0-9a-f]{6}$/)
    db.close()

    const path = tempPath()
    const fresh = openDatabase(path)
    fresh.exec(
      "DROP TABLE stages; ALTER TABLE activities DROP COLUMN archived_at; ALTER TABLE presentations DROP COLUMN mode; ALTER TABLE presentations DROP COLUMN archived_at; PRAGMA user_version = 7;",
    )
    fresh.close()
    const upgraded = openDatabase(path)
    expect(upgraded.prepare("SELECT COUNT(*) AS n FROM presentations").get()).toEqual({ n: 0 })
    upgraded.close()
  })
})

describe("the stages migration", () => {
  /** A database one step before stages: user_version 8, the old stage in settings. */
  function beforeStages(setup: (db: DatabaseSync) => void) {
    const path = tempPath()
    const db = openDatabase(path)
    db.exec("DROP TABLE stages; DELETE FROM settings WHERE key = 'presentation'; PRAGMA user_version = 8;")
    db.exec("INSERT INTO presentations (id, slug, title, created_at) VALUES ('talk', 'talk', 'Talk', 1)")
    setup(db)
    db.close()
    return openDatabase(path)
  }
  const activity = (
    db: DatabaseSync,
    id: string,
    fields: { type?: string; source?: string; emails?: string[]; board?: string; since?: number } = {},
  ) =>
    db
      .prepare(
        "INSERT INTO activities (id, slug, type, title, config, presentation_id, audience_activity_id, audience_emails, board_status, board_since, created_at, updated_at) VALUES (?, ?, ?, ?, '{}', 'talk', ?, ?, ?, ?, ?, 1)",
      )
      .run(
        id,
        id,
        fields.type ?? "poll",
        `Title ${id}`,
        fields.source ?? null,
        JSON.stringify(fields.emails ?? []),
        fields.board ?? null,
        fields.since ?? null,
        Number(id.replace(/\D/g, "") || 0),
      )
  const stages = (db: DatabaseSync) =>
    db
      .prepare(
        "SELECT id, name, position, audience, audience_activity_id, audience_emails, activity_id, status FROM stages ORDER BY position",
      )
      .all() as Record<string, unknown>[]

  it("makes the old stage the main one and keeps the running presentation", () => {
    const db = beforeStages((db) => {
      activity(db, "a1")
      db.exec(
        `INSERT INTO settings (key, value) VALUES ('stage', '{"activityId":"a1","status":"open","changedAt":5,"presentationId":"talk"}')`,
      )
    })
    expect(stages(db)).toEqual([
      expect.objectContaining({
        id: "main",
        name: "Palco principale",
        audience: "everyone",
        activity_id: "a1",
        status: "open",
      }),
    ])
    expect(db.prepare("SELECT value FROM settings WHERE key = 'presentation'").get()).toEqual({
      value: '"talk"',
    })
    expect(db.prepare("SELECT 1 FROM settings WHERE key = 'stage'").get()).toBeUndefined()
    db.close()
  })

  it("turns each audience into a stage, keeps what was on stage on the main one, and empties the board", () => {
    const db = beforeStages((db) => {
      activity(db, "santa1", { type: "secret-santa", emails: ["kept@x.it"] })
      activity(db, "a2", { source: "santa1" })
      activity(db, "a3", { source: "santa1", board: "open", since: 10 })
      activity(db, "a4", { emails: ["b@x.it", "a@x.it"], board: "closed", since: 20 })
      activity(db, "a5", { emails: ["a@x.it", "b@x.it"], board: "open", since: 30 })
      activity(db, "a6", { board: "open", since: 40 })
      activity(db, "a7", { board: "closed", since: 50 })
      db.exec(
        `INSERT INTO settings (key, value) VALUES ('stage', '{"activityId":"a2","status":"open","changedAt":5,"presentationId":null}')`,
      )
    })
    const rows = stages(db)
    expect(rows).toEqual([
      expect.objectContaining({
        name: "2 email",
        audience: "people",
        audience_emails: '["a@x.it","b@x.it"]',
        activity_id: "a5",
        status: "open",
      }),
      // a3 was on the board: a2 is on the main stage, where its own audience still applies.
      expect.objectContaining({
        name: 'Iscritti a "Title santa1"',
        audience_activity_id: "santa1",
        activity_id: "a3",
        status: "open",
      }),
      expect.objectContaining({ id: "main", activity_id: "a2", status: "open" }),
      expect.objectContaining({
        id: "bacheca",
        name: "Bacheca",
        audience: "everyone",
        activity_id: "a7",
        status: "closed",
      }),
      // Older board items whose stage was taken get one of their own, with the same audience.
      expect.objectContaining({ name: "Bacheca 2", audience: "everyone", activity_id: "a6", status: "open" }),
      expect.objectContaining({
        name: "2 email 2",
        audience_emails: '["a@x.it","b@x.it"]',
        activity_id: "a4",
        status: "closed",
      }),
    ])
    expect(db.prepare("SELECT COUNT(*) AS n FROM activities WHERE board_status IS NOT NULL").get()).toEqual({
      n: 0,
    })
    // Activities keep their audience too: wherever they go, only those people see them.
    expect(
      db
        .prepare(
          "SELECT id FROM activities WHERE audience_emails <> '[]' OR audience_activity_id IS NOT NULL ORDER BY id",
        )
        .all()
        .map((row) => row.id),
    ).toEqual(["a2", "a3", "a4", "a5", "santa1"])
    db.close()
  })

  it("keeps Soci-only board activities apart from public ones with the same audience", () => {
    const db = beforeStages((db) => {
      activity(db, "a1", { emails: ["x@x.it"], board: "open", since: 10 })
      activity(db, "a2", { emails: ["x@x.it"], board: "open", since: 20 })
      db.exec("UPDATE activities SET members_only = 1 WHERE id = 'a2'")
    })
    expect(stages(db).filter((row) => row.id !== "main")).toEqual([
      expect.objectContaining({ name: "1 email (Soci)", activity_id: "a2" }),
      expect.objectContaining({ name: "1 email", activity_id: "a1" }),
    ])
    db.close()
  })

  it("puts Soci-only board activities on a board for Soci", () => {
    const db = beforeStages((db) => {
      activity(db, "a1", { board: "open", since: 10 })
      activity(db, "a2", { board: "open", since: 20 })
      db.exec("UPDATE activities SET members_only = 1 WHERE id = 'a2'")
    })
    expect(stages(db).filter((row) => row.id !== "main")).toEqual([
      expect.objectContaining({ id: "bacheca", audience: "everyone", activity_id: "a1" }),
      expect.objectContaining({ id: "bacheca-soci", audience: "members", activity_id: "a2" }),
    ])
    db.close()
  })

  it("leaves a Secret Santa off the stages and keeps stage names short", () => {
    const long = "x".repeat(100)
    const db = beforeStages((db) => {
      activity(db, "santa1", { type: "secret-santa", emails: ["kept@x.it"] })
      db.prepare("UPDATE activities SET title = ? WHERE id = 'santa1'").run(long)
      activity(db, "a2", { source: "santa1" })
      db.exec(
        `INSERT INTO settings (key, value) VALUES ('stage', '{"activityId":"santa1","status":"closed","changedAt":5,"presentationId":null}')`,
      )
    })
    const rows = stages(db)
    expect(rows.map((row) => row.activity_id)).toEqual([null, null])
    expect(String(rows[0]?.name)).toHaveLength(60)
    db.close()
  })
})

describe("the automatic theme migration", () => {
  it("puts a theme picked by hand back on automatic, and nothing else", () => {
    const path = tempPath()
    const old = openDatabase(path)
    old.exec(
      `PRAGMA user_version = 9; INSERT INTO settings (key, value) VALUES ('theme', '"christmas"'), ('showLeaderboard', 'true');`,
    )
    old.close()
    const db = openDatabase(path)
    const keys = (db.prepare("SELECT key FROM settings ORDER BY key").all() as { key: string }[]).map(
      (row) => row.key,
    )
    expect(keys).toContain("showLeaderboard")
    expect(keys).not.toContain("theme")
    db.close()
  })
})
