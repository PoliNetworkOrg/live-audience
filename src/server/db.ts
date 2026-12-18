import { randomUUID } from "node:crypto"
import { mkdirSync } from "node:fs"
import { dirname } from "node:path"
import { DatabaseSync } from "node:sqlite"

/**
 * Plain SQLite through Node's built-in driver: one file, no native dependencies, no ORM.
 * Each entry in `migrations` runs once, in order; append new ones, never edit old ones. An entry is
 * SQL, or a function for moves plain SQL cannot express; either runs inside one transaction.
 */
const migrations: (string | ((db: Database) => void))[] = [
  `
  CREATE TABLE activities (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    config TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE responses (
    activity_id TEXT NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    response TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (activity_id, user_id)
  );
  CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    user TEXT NOT NULL,
    id_token TEXT,
    expires_at INTEGER NOT NULL
  );
  `,
  `
  CREATE TABLE presentations (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  ALTER TABLE activities ADD COLUMN presentation_id TEXT REFERENCES presentations(id) ON DELETE SET NULL;
  CREATE TABLE scores (
    activity_id TEXT NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    points INTEGER NOT NULL,
    PRIMARY KEY (activity_id, user_id)
  );
  `,
  `
  ALTER TABLE activities ADD COLUMN members_only INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE activities ADD COLUMN counts_to_leaderboard INTEGER NOT NULL DEFAULT 1;
  `,
  // Where to email a participant, for activities that do (Secret Santa). Never part of results.
  `ALTER TABLE responses ADD COLUMN user_email TEXT;`,
  `CREATE TABLE secret_santa_admin_actions (
    id TEXT PRIMARY KEY,
    activity_id TEXT NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    actor_id TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    kind TEXT NOT NULL,
    reason TEXT NOT NULL,
    changes TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX secret_santa_admin_actions_activity ON secret_santa_admin_actions(activity_id, created_at);`,
  // Only people who took part in that activity (e.g. a Secret Santa), or whose email is listed, see
  // this one. No foreign key on purpose: deleting that activity must hide this one from everybody,
  // not show it to everybody.
  `ALTER TABLE activities ADD COLUMN audience_activity_id TEXT;
  ALTER TABLE activities ADD COLUMN audience_emails TEXT NOT NULL DEFAULT '[]';`,
  // The name phones show on cards, and the home board: activities open alongside the stage, each
  // with its own status (null: not on the board), in the order they were put there.
  `ALTER TABLE activities ADD COLUMN public_name TEXT;
  ALTER TABLE activities ADD COLUMN board_status TEXT;
  ALTER TABLE activities ADD COLUMN board_since INTEGER;`,
  // Presentations become groups: each is a slide presentation or run live from the dashboard, and
  // groups and activities can be archived. Every activity now belongs to a group: those without one
  // move to a new live group, "Generale" (its slug is free or gets a random suffix).
  `ALTER TABLE presentations ADD COLUMN mode TEXT NOT NULL DEFAULT 'presentation';
  ALTER TABLE presentations ADD COLUMN archived_at INTEGER;
  ALTER TABLE activities ADD COLUMN archived_at INTEGER;
  CREATE TEMP TABLE general_group AS SELECT lower(hex(randomblob(16))) AS id;
  INSERT INTO presentations (id, slug, title, created_at, mode)
    SELECT
      (SELECT id FROM general_group),
      CASE WHEN EXISTS (SELECT 1 FROM presentations WHERE slug = 'generale')
        THEN 'generale-' || lower(hex(randomblob(3))) ELSE 'generale' END,
      'Generale',
      CAST(unixepoch('subsec') * 1000 AS INTEGER),
      'live'
    WHERE EXISTS (SELECT 1 FROM activities WHERE presentation_id IS NULL);
  UPDATE activities SET presentation_id = (SELECT id FROM general_group) WHERE presentation_id IS NULL;
  DROP TABLE general_group;`,
  // Named stages replace the single stage, the home board and each activity's "Visible to".
  migrateToStages,
  // The theme follows the time of year from now on: a theme picked by hand goes back to automatic
  // (Settings can still pick one).
  `DELETE FROM settings WHERE key = 'theme';`,
]

/**
 * Named stages: each with its own audience and at most one activity on it. The old single stage
 * becomes the main one, which presentations drive through the API.
 *
 * What only some people saw keeps its audience: every distinct "Visible to" (participants of an
 * activity and/or a list of emails) of an activity that is not archived becomes a stage, above the
 * main one, and the activities keep theirs too, so wherever one goes (a slide may still put it on
 * the main stage) only those people see it. What was on the stage stays on the main one, which
 * slides keep driving (its own audience still applies), and what was on the home board goes on
 * its audience's stage, or on a "Bacheca" stage for everybody ("Bacheca Soci" for Soci-only ones),
 * newest first; when that stage is taken, on another with the same audience ("Bacheca 2"), so
 * nothing open leaves the screen. A Secret Santa goes on no stage.
 */
function migrateToStages(db: Database) {
  db.exec(`CREATE TABLE stages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    -- Lower comes first: who matches several stages sees the first one with something on it.
    position INTEGER NOT NULL,
    -- 'everyone', 'members' (Soci and admins) or 'people' (the activity's participants and/or emails).
    audience TEXT NOT NULL,
    -- No foreign keys on purpose: deleting that activity must hide the stage from all but the
    -- emails, and deleting the activity on stage clears it in code.
    audience_activity_id TEXT,
    audience_emails TEXT NOT NULL DEFAULT '[]',
    activity_id TEXT UNIQUE,
    status TEXT NOT NULL DEFAULT 'closed',
    changed_at INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );`)
  const now = Date.now()
  const setting = db.prepare("SELECT value FROM settings WHERE key = 'stage'").get() as
    | { value: string }
    | undefined
  const old = (setting ? JSON.parse(setting.value) : {}) as {
    activityId?: string | null
    status?: string
    changedAt?: number
    presentationId?: string | null
  }
  db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('presentation', ?)").run(
    JSON.stringify(old.presentationId ?? null),
  )
  db.prepare("DELETE FROM settings WHERE key = 'stage'").run()

  type Row = {
    id: string
    title: string
    type: string
    audience_activity_id: string | null
    audience_emails: string
    archived_at: number | null
    members_only: number
    board_status: string | null
    board_since: number | null
  }
  const rows = db
    .prepare(
      "SELECT id, title, type, audience_activity_id, audience_emails, archived_at, members_only, board_status, board_since FROM activities ORDER BY created_at, id",
    )
    .all() as Row[]
  const byId = new Map(rows.map((row) => [row.id, row]))
  const emailsOf = (row: Row) => (JSON.parse(row.audience_emails) as string[]).slice().sort()
  const restricted = (row: Row) =>
    row.type !== "secret-santa" && (row.audience_activity_id !== null || emailsOf(row).length > 0)
  // Soci-only apart: on the board, people on the list who are not Soci did not even see those.
  const keyOf = (row: Row) =>
    JSON.stringify([row.audience_activity_id, emailsOf(row), row.members_only === 1])

  const insert = db.prepare(
    "INSERT INTO stages (id, name, position, audience, audience_activity_id, audience_emails, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  )
  insert.run("main", "Palco principale", 0, "everyone", null, "[]", now)

  // One stage per audience, in the order activities were created.
  const stageOf = new Map<string, string>()
  const shown = (row: Row) => row.board_status !== null || row.id === old.activityId
  for (const row of rows) {
    if (!restricted(row) || (row.archived_at !== null && !shown(row))) continue
    const key = keyOf(row)
    if (stageOf.has(key)) continue
    const id = randomUUID()
    const emails = emailsOf(row)
    const source = row.audience_activity_id ? byId.get(row.audience_activity_id) : undefined
    const parts = [
      ...(row.audience_activity_id
        ? [`Iscritti a ${source ? `"${source.title}"` : "un'attività eliminata"}`]
        : []),
      ...(emails.length ? [emails.length === 1 ? "1 email" : `${emails.length} email`] : []),
    ]
    const name = parts.join(" + ") + (row.members_only === 1 ? " (Soci)" : "")
    insert.run(
      id,
      // Names are at most 60 characters, or editing the stage later would fail.
      name.length > 60 ? `${name.slice(0, 59)}…` : name,
      -1 - stageOf.size,
      "people",
      row.audience_activity_id,
      JSON.stringify(emails),
      now,
    )
    stageOf.set(key, id)
  }

  const place = db.prepare(
    "UPDATE stages SET activity_id = ?, status = ?, changed_at = ? WHERE id = ? AND activity_id IS NULL",
  )
  // A Secret Santa never goes on a stage: its own audience would no longer apply.
  const onMain = old.activityId ? byId.get(old.activityId) : undefined
  const staged = onMain?.type === "secret-santa" ? undefined : onMain
  if (staged) {
    // It stays on the main stage, which slides keep driving: its own audience still applies there.
    const target = "main"
    place.run(staged.id, old.status === "open" ? "open" : "closed", old.changedAt ?? now, target)
  }
  const board = rows
    .filter((row) => row.board_status !== null && row.id !== onMain?.id && row.type !== "secret-santa")
    .sort((a, b) => (b.board_since ?? 0) - (a.board_since ?? 0))
  for (const row of board) {
    let target = restricted(row) ? stageOf.get(keyOf(row)) : undefined
    if (!target) {
      // Soci-only ones apart: on the board nobody else even saw them.
      const members = row.members_only === 1
      target = members ? "bacheca-soci" : "bacheca"
      if (!db.prepare("SELECT 1 FROM stages WHERE id = ?").get(target))
        insert.run(
          target,
          members ? "Bacheca Soci" : "Bacheca",
          members ? 2 : 1,
          members ? "members" : "everyone",
          null,
          "[]",
          now,
        )
    }
    // Taken by a newer one: another stage with the same audience, so nothing open leaves the screen.
    const taken = db.prepare("SELECT * FROM stages WHERE id = ? AND activity_id IS NOT NULL").get(target) as
      | { name: string; audience: string; audience_activity_id: string | null; audience_emails: string }
      | undefined
    if (taken) {
      const { n } = db
        .prepare(
          "SELECT COUNT(*) AS n FROM stages WHERE id <> 'main' AND audience = ? AND audience_activity_id IS ? AND audience_emails = ?",
        )
        .get(taken.audience, taken.audience_activity_id, taken.audience_emails) as { n: number }
      const { last } = db.prepare("SELECT MAX(position) AS last FROM stages").get() as { last: number }
      const suffix = ` ${n + 1}`
      target = randomUUID()
      insert.run(
        target,
        taken.name.slice(0, 60 - suffix.length) + suffix,
        last + 1,
        taken.audience,
        taken.audience_activity_id,
        taken.audience_emails,
        now,
      )
    }
    place.run(row.id, row.board_status === "open" ? "open" : "closed", row.board_since ?? now, target)
  }

  // Audiences stay on the activities too: wherever one goes, those outside it still see nothing.
  db.exec("UPDATE activities SET board_status = NULL, board_since = NULL;")
}

export type Database = DatabaseSync

export function openDatabase(path: string): Database {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true })
  const db = new DatabaseSync(path)
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;")
  const version = repairSecretSantaBranch(db, userVersion(db))
  for (let i = version; i < migrations.length; i++) {
    db.exec("BEGIN")
    try {
      runMigration(db, migrations[i] as string | ((db: Database) => void))
      db.exec(`PRAGMA user_version = ${i + 1}`)
      db.exec("COMMIT")
    } catch (error) {
      db.exec("ROLLBACK")
      throw error
    }
  }
  return db
}

function runMigration(db: Database, migration: string | ((db: Database) => void)) {
  if (typeof migration === "string") db.exec(migration)
  else migration(db)
}

function userVersion(db: Database): number {
  return (db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version
}

/** Main's migrations that the Secret Santa branch had not seen: presentations and scores, members only. */
const MAIN_ONLY = [1, 2]
/** Where the Secret Santa entries start in `migrations`. */
const FIRST_SANTA = 3

/**
 * Databases built by the pre-merge Secret Santa branch numbered its migrations right after the first
 * one (user_email as 2, the admin log as 3), so their user_version points into main's entries. They
 * have no presentations table: apply main's missing entries and renumber, so the loop carries on from
 * the right place. Databases built by main are left alone.
 */
function repairSecretSantaBranch(db: Database, version: number): number {
  if (version < 2 || version > FIRST_SANTA) return version
  const presentations = db
    .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'presentations'")
    .get()
  if (presentations) return version
  const repaired = FIRST_SANTA + (version - 1)
  db.exec("BEGIN")
  try {
    for (const i of MAIN_ONLY) runMigration(db, migrations[i] as string)
    db.exec(`PRAGMA user_version = ${repaired}`)
    db.exec("COMMIT")
  } catch (error) {
    db.exec("ROLLBACK")
    throw error
  }
  return repaired
}
