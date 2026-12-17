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
    expect((db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version).toBe(8)
    expect(tables(db)).toEqual(
      expect.arrayContaining(["presentations", "scores", "secret_santa_admin_actions"]),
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
    expect((db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version).toBe(8)
    db.close()
  })
})

describe("the groups migration", () => {
  /** A database one step before groups: user_version 7, some activities in no presentation. */
  function beforeGroups(withGeneraleSlug = false) {
    const path = tempPath()
    const db = openDatabase(path)
    db.exec(
      "ALTER TABLE activities DROP COLUMN archived_at; ALTER TABLE presentations DROP COLUMN mode; ALTER TABLE presentations DROP COLUMN archived_at; PRAGMA user_version = 7;",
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
      "ALTER TABLE activities DROP COLUMN archived_at; ALTER TABLE presentations DROP COLUMN mode; ALTER TABLE presentations DROP COLUMN archived_at; PRAGMA user_version = 7;",
    )
    fresh.close()
    const upgraded = openDatabase(path)
    expect(upgraded.prepare("SELECT COUNT(*) AS n FROM presentations").get()).toEqual({ n: 0 })
    upgraded.close()
  })
})
