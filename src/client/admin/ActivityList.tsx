import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "wouter"
import { api, useApi } from "../api.ts"
import { tr, useLang, useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, Card, Field, Input, Select, Tag } from "../ui.tsx"
import { activitiesResetEvent, controlStage, MAIN_STAGE, resetActivity, useStages } from "./AdminLayout.tsx"
import { typeDescription, typeLabel } from "./activity-types.ts"

export interface ActivitySummary {
  id: string
  slug: string
  type: string
  title: string
  /** Slug of the group it belongs to. */
  presentation: string | null
  presentationId: string | null
  /** Archived by itself (its group may be archived too: see `GroupSummary.archived`). */
  archived: boolean
  /** How many people answered. */
  answers: number
  membersOnly: boolean
  /** Slug of the activity whose participants alone see this one (null if deleted or none). */
  audienceActivity: string | null
  /** How many emails may see it too. */
  audienceEmailCount: number
  restricted: boolean
  /** The stage it is on, with answers open or closed; null: on none. */
  stage: { id: string; name: string; status: "open" | "closed" } | null
  countsToLeaderboard: boolean
}

export interface ActivityType {
  type: string
  label: string
  description: string
}

/** How a group runs: from slides through the API, or live from this admin page. */
export type GroupMode = "presentation" | "live"

/** A group of activities ("presentation" in the API and in the database). */
export interface GroupSummary {
  id: string
  slug: string
  title: string
  mode: GroupMode
  archived: boolean
}

/** Every activity, reloaded when the stage changes or answers are reset. */
export function useActivities() {
  const activities = useApi<ActivitySummary[]>("/api/admin/activities")
  // What is on which stage, open or closed, and stage names. Answers alone do not reload the
  // list, but answers reset to none (from another tab too) do.
  const changedAt = useStages()
    ?.map(
      (stage) => `${stage.id}:${stage.name}:${stage.activity?.id}:${stage.status}:${stage.answered === 0}`,
    )
    .join()
  const seen = useRef(changedAt)
  const { reload } = activities
  useEffect(() => {
    window.addEventListener(activitiesResetEvent, reload)
    return () => window.removeEventListener(activitiesResetEvent, reload)
  }, [reload])
  useEffect(() => {
    if (changedAt === seen.current) return
    // The first stage to arrive is the one the list was loaded with.
    if (seen.current !== undefined) reload()
    seen.current = changedAt
  }, [changedAt, reload])
  return activities
}

/** Every group, archived ones included (lists filter them out). */
export function useGroups() {
  const groups = useApi<GroupSummary[]>("/api/admin/presentations")
  const { reload } = groups
  useEffect(() => {
    window.addEventListener(activitiesResetEvent, reload)
    return () => window.removeEventListener(activitiesResetEvent, reload)
  }, [reload])
  return groups
}

/** "3 risposte", or nothing when nobody answered. */
export function answerCount(answers: number) {
  if (answers === 0) return null
  return answers === 1
    ? tr({ it: "1 risposta", en: "1 answer" })
    : tr({ it: `${answers} risposte`, en: `${answers} answers` })
}

/** The name of a group mode, with an icon. */
export function GroupModeTag({ mode }: { mode: GroupMode }) {
  const t = useT()
  return mode === "presentation" ? (
    <Tag>
      <Icon name="presentation" /> {t({ it: "Presentazione", en: "Presentation" })}
    </Tag>
  ) : (
    <Tag>
      <Icon name="zap" /> {t({ it: "Dal vivo", en: "Live" })}
    </Tag>
  )
}

/** Archives an activity, or restores it; lists follow. */
export async function setActivityArchived(activity: { id: string }, archived: boolean) {
  await api(`/api/admin/activities/${activity.id}/archive`, { body: { archived } })
  window.dispatchEvent(new Event(activitiesResetEvent))
}

export function ActivityRows({
  activities,
  types,
  onReset,
  empty,
  readOnly = false,
}: {
  activities: ActivitySummary[]
  types: ActivityType[]
  /** Called after an activity's answers were reset from its row. */
  onReset: () => void
  /** What to say when there is nothing to list. */
  empty?: string
  /** No buttons: the activities of an archived group cannot be used until it is restored. */
  readOnly?: boolean
}) {
  const t = useT()
  const { lang } = useLang()
  const stages = useStages()
  const several = (stages?.length ?? 1) > 1
  const [error, setError] = useState<string | null>(null)
  return (
    <Card flush className="divide-y divide-slate-200/80">
      {activities.length === 0 && (
        <p className="px-6 py-5 text-sm text-slate-500">
          {empty ?? t({ it: "Ancora nessuna attività.", en: "No activities yet." })}
        </p>
      )}
      {error && (
        <p role="alert" className="px-6 py-3 text-sm text-rose-600">
          {error}
        </p>
      )}
      {activities.map((a) => {
        // The live stages, not the list's copy: another admin may have moved it since it loaded.
        const live = stages?.find((s) => s.activity?.id === a.id)
        const stage = stages ? (live ? { id: live.id, name: live.name, status: live.status } : null) : a.stage
        const label = typeLabel(a.type, lang, types.find((type) => type.type === a.type)?.label)
        const act = async (action: () => Promise<unknown>) => {
          try {
            await action()
            setError(null)
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e))
          }
        }
        return (
          // Title and tags on top, buttons underneath on phones; side by side from `sm` up.
          <div
            key={a.id}
            className="flex flex-col gap-3 px-4 py-4 transition first:rounded-t-[20px] last:rounded-b-[20px] hover:bg-white/50 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <Link
                href={`/activities/${a.id}`}
                className="block font-headline break-words text-slate-800 hover:text-pn sm:truncate"
                title={a.title}
              >
                {a.title}
              </Link>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-slate-500">
                <Tag>{label}</Tag>
                <code className="min-w-0 font-mono break-all">{a.slug}</code>
                {a.membersOnly && <Tag>{t({ it: "Solo Soci", en: "Soci only" })}</Tag>}
                {a.restricted && <Tag>{audienceLabel(a)}</Tag>}
                {!a.countsToLeaderboard && a.type !== "secret-santa" && (
                  <Tag>{t({ it: "Fuori classifica", en: "Off the leaderboard" })}</Tag>
                )}
                {answerCount(a.answers) && <span>· {answerCount(a.answers)}</span>}
              </div>
            </div>
            {!readOnly && (
              <div className="flex shrink-0 items-center justify-end gap-1.5">
                {stage && (
                  <Tag tone={stage.status === "open" ? "live" : "warn"} className="mr-auto max-w-56 sm:mr-0">
                    <span className="truncate">
                      {several ? stage.name : t({ it: "sul palco", en: "on stage" })}
                    </span>{" "}
                    ·{" "}
                    {stage.status === "open"
                      ? t({ it: "aperta", en: "open" })
                      : t({ it: "chiusa", en: "closed" })}
                  </Tag>
                )}
                <Button
                  variant="ghost"
                  className="px-2.5"
                  title={t({ it: "Azzera risposte", en: "Reset answers" })}
                  aria-label={t({
                    it: `Azzera le risposte di ${a.title}`,
                    en: `Reset the answers of ${a.title}`,
                  })}
                  onClick={async () => {
                    if (await resetActivity(a)) onReset()
                  }}
                >
                  <Icon name="rotate-ccw" />
                </Button>
                <Button
                  variant="ghost"
                  className="px-2.5"
                  title={t({ it: "Archivia: la nasconde dalle liste", en: "Archive: hides it from lists" })}
                  aria-label={t({ it: `Archivia ${a.title}`, en: `Archive ${a.title}` })}
                  onClick={() => void act(() => setActivityArchived(a, true))}
                >
                  <Icon name="archive" />
                </Button>
                {/* Secret Santa runs off stage, from the home page. */}
                {a.type !== "secret-santa" && (
                  <Button
                    variant={stage ? "secondary" : "success"}
                    disabled={stage?.status === "open"}
                    onClick={() =>
                      void act(() =>
                        controlStage(stage?.id ?? MAIN_STAGE, {
                          activity: a.id,
                          status: "open",
                          // Refused if another admin moved it since this row was drawn.
                          from: stage?.id ?? null,
                        }),
                      )
                    }
                    title={
                      stage
                        ? t({ it: "Apre le risposte", en: "Opens answers" })
                        : t({
                            it: "La mette sul palco principale con le risposte aperte",
                            en: "Puts it on the main stage with answers open",
                          })
                    }
                  >
                    <Icon name="play" /> {t({ it: "Apri", en: "Open" })}
                  </Button>
                )}
              </div>
            )}
          </div>
        )
      })}
    </Card>
  )
}

export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
}

/** Creates an activity in `groupId`: every activity belongs to a group. */
export function NewActivity({ types, groupId }: { types: ActivityType[]; groupId: string }) {
  const t = useT()
  const { lang } = useLang()
  const [, navigate] = useLocation()
  const [type, setType] = useState(
    types.find((option) => option.type === "poll")?.type ?? types[0]?.type ?? "",
  )
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const effectiveSlug = slug ?? slugify(title)

  const create = async () => {
    try {
      const created = await api<{ id: string }>("/api/admin/activities", {
        body: { type, title, slug: effectiveSlug, presentationId: groupId },
      })
      navigate(`/activities/${created.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <Card className="@container space-y-4">
      <h3 className="font-headline text-slate-800">{t({ it: "Nuova attività", en: "New activity" })}</h3>
      <form
        className="grid items-start gap-x-4 gap-y-5 @lg:grid-cols-2 @4xl:grid-cols-[14rem_1fr_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault()
          void create()
        }}
      >
        <Field label={t({ it: "Tipo", en: "Type" })}>
          <Select
            value={type}
            onChange={setType}
            options={types.map((option) => ({
              value: option.type,
              label: typeLabel(option.type, lang, option.label),
              description: typeDescription(option.type, lang, option.description),
            }))}
          />
        </Field>
        <Field
          label={t({ it: "Nome", en: "Name" })}
          hint={t({ it: "Lo vedete solo voi admin.", en: "Only admins see it." })}
        >
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t({ it: "Sondaggio cena", en: "Dinner poll" })}
          />
        </Field>
        <Field
          label={t({ it: "Codice per le slide", en: "Code for the slides" })}
          hint={t({
            it: "Le slide e l'API la chiamano così. Si compila da solo.",
            en: "Slides and the API call it this. Filled in for you.",
          })}
        >
          <Input
            value={effectiveSlug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder={t({ it: "sondaggio-cena", en: "dinner-poll" })}
          />
        </Field>
        <Button
          type="submit"
          variant="primary"
          disabled={!title.trim() || !effectiveSlug}
          className="py-2 @lg:col-span-2 @lg:justify-self-start @4xl:col-span-1 @4xl:mt-6"
        >
          <Icon name="plus" /> {t({ it: "Crea", en: "Create" })}
        </Button>
      </form>
      {error && <p className="text-sm text-rose-600">{error}</p>}
    </Card>
  )
}

/** Who sees a restricted activity, in a few words. */
function audienceLabel(a: ActivitySummary): string {
  const n = a.audienceEmailCount
  const emails = n === 0 ? null : n === 1 ? "1 email" : tr({ it: `${n} email`, en: `${n} emails` })
  if (a.audienceActivity)
    return tr({
      it: `Solo iscritti a ${a.audienceActivity}${emails ? ` + ${emails}` : ""}`,
      en: `Only ${a.audienceActivity} participants${emails ? ` + ${emails}` : ""}`,
    })
  if (emails) return tr({ it: `Solo ${emails}`, en: `Only ${emails}` })
  return tr({ it: "Nascosta: origine eliminata", en: "Hidden: source deleted" })
}

/** Picks a group by id. Archived groups are left out, except the one already chosen. */
export function GroupSelect({
  groups,
  value,
  onChange,
}: {
  groups: GroupSummary[]
  value: string
  onChange: (id: string) => void
}) {
  const t = useT()
  return (
    <Select
      value={value}
      onChange={onChange}
      options={groups
        .filter((group) => !group.archived || group.id === value)
        .map((group) => ({
          value: group.id,
          label: group.archived ? `${group.title} (${t({ it: "archiviato", en: "archived" })})` : group.title,
          description:
            group.mode === "presentation"
              ? t({ it: "Presentazione", en: "Presentation" })
              : t({ it: "Dal vivo", en: "Live" }),
        }))}
    />
  )
}
