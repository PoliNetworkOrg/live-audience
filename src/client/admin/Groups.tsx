import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "wouter"
import { api, useApi } from "../api.ts"
import { Rank } from "../audience-ui.tsx"
import { useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, Card, cx, Field, Input, Tag } from "../ui.tsx"
import {
  ActivityRows,
  type ActivityType,
  answerCount,
  type GroupMode,
  GroupModeTag,
  type GroupSummary,
  NewActivity,
  slugify,
  useActivities,
  useGroups,
} from "./ActivityList.tsx"
import {
  activitiesResetEvent,
  controlPresentation,
  leaderboardEvent,
  PageHeader,
  resetPresentation,
  useStage,
} from "./AdminLayout.tsx"

interface Leaderboard {
  leaderboard: { rank: number; name: string; points: number }[]
}

/** Archives a group with its activities, or restores it; lists follow. */
async function setGroupArchived(group: { id: string }, archived: boolean) {
  await api(`/api/admin/presentations/${group.id}/archive`, { body: { archived } })
  window.dispatchEvent(new Event(activitiesResetEvent))
}

/** The home of the admin: every group in use, in a plain list, and a way to make a new one. */
export function GroupList() {
  const t = useT()
  const groups = useGroups()
  const activities = useActivities()
  const stage = useStage()
  const [creating, setCreating] = useState(false)
  const active = (groups.data ?? []).filter((group) => !group.archived)
  const archivedCount = (groups.data ?? []).length - active.length

  return (
    <div className="space-y-8">
      <PageHeader kicker="Live admin" title={t({ it: "Gruppi", en: "Groups" })}>
        {!creating && (
          <Button variant="primary" onClick={() => setCreating(true)}>
            <Icon name="plus" /> {t({ it: "Nuovo gruppo", en: "New group" })}
          </Button>
        )}
      </PageHeader>
      <p className="max-w-2xl text-pretty text-slate-600">
        {t({
          it: "Ogni attività sta in un gruppo: una presentazione con le sue slide, oppure una serata da gestire dal vivo da qui. I punti delle attività di un gruppo fanno la sua classifica.",
          en: "Every activity belongs to a group: a presentation with its slides, or an event run live from here. The points of a group's activities make its leaderboard.",
        })}
      </p>
      {creating && <NewGroup onCancel={() => setCreating(false)} />}
      <Card flush className="divide-y divide-slate-200/80">
        {groups.data && active.length === 0 && (
          <p className="px-6 py-5 text-sm text-slate-500">
            {t({
              it: "Ancora nessun gruppo: creane uno per iniziare.",
              en: "No groups yet: create one to start.",
            })}
          </p>
        )}
        {active.map((group) => {
          const own = (activities.data ?? []).filter((a) => a.presentationId === group.id && !a.archived)
          const answers = own.reduce((sum, a) => sum + a.answers, 0)
          const live = stage?.activity && own.some((a) => a.id === stage.activity?.id)
          return (
            // The whole row is the link to the group.
            <Link
              key={group.id}
              href={`/groups/${group.id}`}
              className="group flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 transition first:rounded-t-[20px] last:rounded-b-[20px] hover:bg-white/60 sm:px-6"
            >
              <span className="min-w-0 flex-1 space-y-1.5">
                <span className="block font-headline break-words text-slate-800 group-hover:text-pn">
                  {group.title}
                </span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-slate-500">
                  <GroupModeTag mode={group.mode} />
                  <span>
                    {own.length === 1
                      ? t({ it: "1 attività", en: "1 activity" })
                      : t({ it: `${own.length} attività`, en: `${own.length} activities` })}
                  </span>
                  {answerCount(answers) && <span>· {answerCount(answers)}</span>}
                </span>
              </span>
              {stage?.presentation?.id === group.id && (
                <Tag tone="blue">{t({ it: "presentazione in corso", en: "running" })}</Tag>
              )}
              {live && <Tag tone="live">{t({ it: "sul palco", en: "on stage" })}</Tag>}
              <Icon
                name="arrow-right"
                className="size-4 text-sky-700 transition group-hover:translate-x-0.5"
              />
            </Link>
          )
        })}
      </Card>
      {archivedCount > 0 && (
        <Link href="/archive" className="inline-flex items-center gap-1.5 text-sm text-pn hover:underline">
          <Icon name="archive" className="size-4" />
          {archivedCount === 1
            ? t({ it: "1 gruppo archiviato", en: "1 archived group" })
            : t({ it: `${archivedCount} gruppi archiviati`, en: `${archivedCount} archived groups` })}
        </Link>
      )}
    </div>
  )
}

/** Presentation or live, with what each means. */
function ModePicker({ value, onChange }: { value: GroupMode; onChange: (mode: GroupMode) => void }) {
  const t = useT()
  const options: { mode: GroupMode; title: string; text: string }[] = [
    {
      mode: "presentation",
      title: t({ it: "Presentazione", en: "Presentation" }),
      text: t({
        it: "Le slide aprono e chiudono le attività tramite l'API. Tra un'attività e l'altra il pubblico può vedere la classifica.",
        en: "Slides open and close the activities through the API. Between activities the audience can see the leaderboard.",
      }),
    },
    {
      mode: "live",
      title: t({ it: "Dal vivo", en: "Live" }),
      text: t({
        it: "Si gestisce da qui: aprite, girate la ruota o estraete dall'admin, e compare subito sui telefoni.",
        en: "Run them from here: open, spin the wheel or draw from the admin, and it shows on phones at once.",
      }),
    },
  ]
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="label-caps mb-2">{t({ it: "Come si usa", en: "How it runs" })}</legend>
      {options.map((option) => (
        <label
          key={option.mode}
          className={cx(
            "flex cursor-pointer gap-3 rounded-2xl border-[1.5px] p-4 transition has-focus-visible:ring-4 has-focus-visible:ring-blue-400/30",
            value === option.mode
              ? "border-pn bg-blue-50"
              : "border-slate-200 bg-white hover:border-slate-300",
          )}
        >
          <input
            type="radio"
            name="group-mode"
            className="mt-1 accent-pn"
            checked={value === option.mode}
            onChange={() => onChange(option.mode)}
          />
          <span className="space-y-1">
            <span className={cx("block font-medium", value === option.mode ? "text-pn" : "text-slate-800")}>
              {option.title}
            </span>
            <span className="block text-sm text-slate-600">{option.text}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}

function NewGroup({ onCancel }: { onCancel: () => void }) {
  const t = useT()
  const [, navigate] = useLocation()
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState<string | null>(null)
  const [mode, setMode] = useState<GroupMode>("presentation")
  const [error, setError] = useState<string | null>(null)
  const effectiveSlug = slug ?? slugify(title)

  const create = async () => {
    try {
      const created = await api<{ id: string }>("/api/admin/presentations", {
        body: { title, slug: effectiveSlug, mode },
      })
      navigate(`/groups/${created.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <Card className="space-y-6">
      <h2 className="font-headline text-lg text-slate-800">{t({ it: "Nuovo gruppo", en: "New group" })}</h2>
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault()
          void create()
        }}
      >
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <Field label={t({ it: "Nome", en: "Name" })}>
            <Input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t({ it: "Assemblea di Natale", en: "Christmas assembly" })}
            />
          </Field>
          <Field
            label={t({ it: "Codice per le slide", en: "Code for the slides" })}
            hint={t({
              it: "Le slide leggono la classifica con questo. Si compila da solo.",
              en: "Slides read the leaderboard by this. Filled in for you.",
            })}
          >
            <Input
              value={effectiveSlug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={t({ it: "assemblea-natale", en: "christmas-assembly" })}
            />
          </Field>
        </div>
        <ModePicker value={mode} onChange={setMode} />
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="flex flex-wrap gap-2.5">
          <Button type="submit" variant="primary" disabled={!title.trim() || !effectiveSlug}>
            <Icon name="plus" /> {t({ it: "Crea gruppo", en: "Create group" })}
          </Button>
          <Button variant="ghost" onClick={onCancel}>
            {t({ it: "Annulla", en: "Cancel" })}
          </Button>
        </div>
      </form>
    </Card>
  )
}

export function GroupPage({ id }: { id: string }) {
  const t = useT()
  const loaded = useApi<GroupSummary & { archivedAt: number | null }>(`/api/admin/presentations/${id}`)
  const activities = useActivities()
  const types = useApi<ActivityType[]>("/api/admin/types")
  const stage = useStage()
  const [, navigate] = useLocation()
  const [draft, setDraft] = useState<{ title: string; slug: string; mode: GroupMode }>({
    title: "",
    slug: "",
    mode: "presentation",
  })
  const [error, setError] = useState<string | null>(null)
  const [resets, setResets] = useState(0)
  const { reload } = loaded

  // Filled once: later reloads (archiving, resets from the list below) must not wipe unsaved edits.
  const filled = useRef(false)
  useEffect(() => {
    if (!loaded.data || filled.current) return
    filled.current = true
    setDraft({ title: loaded.data.title, slug: loaded.data.slug, mode: loaded.data.mode })
  }, [loaded.data])
  // Archived or restored from elsewhere (another tab, the archive page).
  useEffect(() => {
    window.addEventListener(activitiesResetEvent, reload)
    return () => window.removeEventListener(activitiesResetEvent, reload)
  }, [reload])

  if (loaded.error) return <p className="text-rose-600">{loaded.error.message}</p>
  const group = loaded.data
  if (!group) return null
  const archived = group.archivedAt !== null
  const running = stage?.presentation?.id === group.id
  const dirty = draft.title !== group.title || draft.slug !== group.slug || draft.mode !== group.mode
  const own = (activities.data ?? []).filter((a) => a.presentationId === group.id)
  const inUse = own.filter((a) => !a.archived)
  const archivedActivities = own.length - inUse.length

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action()
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }
  const save = () =>
    run(async () => {
      const updated = await api<GroupSummary & { archivedAt: number | null }>(
        `/api/admin/presentations/${id}`,
        {
          method: "PATCH",
          body: draft,
        },
      )
      loaded.setData(updated)
      setDraft({ title: updated.title, slug: updated.slug, mode: updated.mode })
    })
  const remove = () =>
    run(async () => {
      if (!confirm(t({ it: `Eliminare "${group.title}"?`, en: `Delete "${group.title}"?` }))) return
      await api(`/api/admin/presentations/${id}`, { method: "DELETE" })
      navigate("/")
    })
  const reset = async () => {
    if (!(await resetPresentation(group))) return
    setResets((n) => n + 1)
    activities.reload()
  }

  return (
    <div className="space-y-8">
      <PageHeader
        kicker={archived ? t({ it: "Archivio", en: "Archive" }) : t({ it: "Gruppi", en: "Groups" })}
        back={archived ? "/archive" : "/"}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {group.title}
            <span className="flex flex-wrap gap-2 font-sans tracking-normal">
              <GroupModeTag mode={group.mode} />
              {running && <Tag tone="blue">{t({ it: "in corso", en: "running" })}</Tag>}
              {archived && <Tag tone="warn">{t({ it: "archiviato", en: "archived" })}</Tag>}
            </span>
          </span>
        }
      >
        {!archived &&
          group.mode === "presentation" &&
          (running ? (
            <Button onClick={() => void run(() => controlPresentation(null))}>
              <Icon name="square" /> {t({ it: "Termina presentazione", en: "End presentation" })}
            </Button>
          ) : (
            <Button
              variant="success"
              onClick={() => void run(() => controlPresentation(group.id))}
              title={t({
                it: "Tra un'attività e l'altra il pubblico vedrà la classifica di questo gruppo",
                en: "Between activities the audience will see this group's leaderboard",
              })}
            >
              <Icon name="play" /> {t({ it: "Avvia presentazione", en: "Start presentation" })}
            </Button>
          ))}
        {archived ? (
          <Button variant="primary" onClick={() => void run(() => setGroupArchived(group, false))}>
            <Icon name="archive-restore" /> {t({ it: "Ripristina", en: "Restore" })}
          </Button>
        ) : (
          <Button
            onClick={() => void run(() => setGroupArchived(group, true))}
            title={t({
              it: "Lo nasconde con tutte le sue attività. Si può ripristinare dall'Archivio.",
              en: "Hides it with all its activities. It can be restored from the Archive.",
            })}
          >
            <Icon name="archive" /> {t({ it: "Archivia", en: "Archive" })}
          </Button>
        )}
      </PageHeader>
      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      {archived && (
        <p className="rounded-xl bg-amber-400/15 px-4 py-3 text-sm text-amber-900">
          {t({
            it: "Questo gruppo è archiviato: le sue attività non possono andare sul palco finché non lo ripristini.",
            en: "This group is archived: its activities cannot go on stage until you restore it.",
          })}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-8">
          <section className="space-y-4">
            <h2 className="px-1 font-headline text-lg text-slate-800">
              {t({ it: "Attività", en: "Activities" })}
            </h2>
            <ActivityRows
              activities={inUse}
              types={types.data ?? []}
              readOnly={archived}
              empty={t({
                it: "Nessuna attività: creane una qui sotto.",
                en: "No activities: create one below.",
              })}
              onReset={() => {
                setResets((n) => n + 1)
                activities.reload()
              }}
            />
            {archivedActivities > 0 && !archived && (
              <Link
                href="/archive"
                className="inline-flex items-center gap-1.5 px-1 text-sm text-pn hover:underline"
              >
                <Icon name="archive" className="size-4" />
                {archivedActivities === 1
                  ? t({ it: "1 attività archiviata", en: "1 archived activity" })
                  : t({
                      it: `${archivedActivities} attività archiviate`,
                      en: `${archivedActivities} archived activities`,
                    })}
              </Link>
            )}
            {!archived && types.data && <NewActivity types={types.data} groupId={group.id} />}
          </section>
          <Card className="space-y-6">
            <h2 className="font-headline text-lg text-slate-800">
              {t({ it: "Impostazioni del gruppo", en: "Group settings" })}
            </h2>
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <Field label={t({ it: "Nome", en: "Name" })}>
                <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </Field>
              <Field
                label={t({ it: "Codice per le slide", en: "Code for the slides" })}
                hint={t({
                  it: "Le slide leggono la classifica con questo: cambiandolo smettono di trovarla.",
                  en: "Slides read the leaderboard by this: changing it breaks them.",
                })}
              >
                <Input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
              </Field>
            </div>
            <ModePicker value={draft.mode} onChange={(mode) => setDraft({ ...draft, mode })} />
            <div className="flex flex-wrap gap-2.5 border-t border-slate-200/80 pt-5">
              <Button variant="primary" disabled={!dirty} onClick={() => void save()}>
                {t({ it: "Salva", en: "Save" })}
              </Button>
              {dirty && (
                <Button
                  variant="ghost"
                  onClick={() => setDraft({ title: group.title, slug: group.slug, mode: group.mode })}
                >
                  {t({ it: "Annulla modifiche", en: "Discard changes" })}
                </Button>
              )}
              <Button variant="danger" className="ml-auto" onClick={() => void reset()}>
                <Icon name="rotate-ccw" /> {t({ it: "Azzera tutte le risposte", en: "Reset all answers" })}
              </Button>
              <Button
                variant="danger"
                disabled={own.length > 0}
                title={
                  own.length > 0
                    ? t({
                        it: "Solo un gruppo vuoto si può eliminare: archivialo, oppure sposta o elimina le sue attività.",
                        en: "Only an empty group can be deleted: archive it, or move or delete its activities.",
                      })
                    : undefined
                }
                onClick={() => void remove()}
              >
                <Icon name="trash" /> {t({ it: "Elimina", en: "Delete" })}
              </Button>
            </div>
          </Card>
        </div>
        <LeaderboardPanel key={resets} group={group} />
      </div>
    </div>
  )
}

function LeaderboardPanel({ group }: { group: GroupSummary }) {
  const t = useT()
  const board = useApi<Leaderboard>(`/api/admin/presentations/${group.id}/leaderboard`)
  const { setData } = board
  // Live while it is the running presentation, through the event stream AdminLayout passes on.
  useEffect(() => {
    const follow = (event: Event) => {
      const data = (event as CustomEvent<Leaderboard & { id: string }>).detail
      if (data.id === group.id) setData(data)
    }
    window.addEventListener(leaderboardEvent, follow)
    return () => window.removeEventListener(leaderboardEvent, follow)
  }, [group.id, setData])
  const entries = board.data?.leaderboard ?? []
  return (
    <Card className="space-y-5 self-start">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="kicker">{t({ it: "Classifica", en: "Leaderboard" })}</h2>
        <Button variant="ghost" onClick={board.reload}>
          <Icon name="rotate-ccw" /> {t({ it: "Aggiorna", en: "Refresh" })}
        </Button>
      </div>
      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">{t({ it: "Ancora nessun punto.", en: "No points yet." })}</p>
      ) : (
        <ol className="max-h-[28rem] divide-y divide-slate-200/80 overflow-auto text-sm">
          {entries.map((entry, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: names can repeat
            <li key={index} className="flex items-center gap-3.5 py-2.5 first:pt-0 last:pb-0">
              <Rank rank={entry.rank} />
              <span className="flex-1 truncate font-headline text-slate-800">{entry.name}</span>
              <span className="font-display text-base font-medium text-pn tabular-nums">
                {entry.points.toLocaleString("it")}
              </span>
            </li>
          ))}
        </ol>
      )}
      {group.mode === "presentation" && (
        <p className="border-t border-slate-200/80 pt-4 text-xs text-slate-500">
          {t({ it: "Per le slide", en: "For the slides" })}:{" "}
          <code className="break-all">GET /api/v1/presentations/{group.slug}/leaderboard</code>
        </p>
      )}
    </Card>
  )
}

/** Archived groups and archived activities of groups still in use, each with a way back. */
export function ArchivePage() {
  const t = useT()
  const groups = useGroups()
  const activities = useActivities()
  const [error, setError] = useState<string | null>(null)
  const archivedGroups = (groups.data ?? []).filter((group) => group.archived)
  const groupById = new Map((groups.data ?? []).map((group) => [group.id, group]))
  const archivedActivities = (activities.data ?? []).filter(
    (a) => a.archived && !(a.presentationId && groupById.get(a.presentationId)?.archived),
  )
  const restore = async (path: string) => {
    try {
      await api(path, { body: { archived: false } })
      window.dispatchEvent(new Event(activitiesResetEvent))
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }
  const count = (groupId: string) =>
    (activities.data ?? []).filter((a) => a.presentationId === groupId).length

  return (
    <div className="space-y-8">
      <PageHeader kicker="Live admin" title={t({ it: "Archivio", en: "Archive" })} />
      <p className="max-w-2xl text-pretty text-slate-600">
        {t({
          it: "Gruppi e attività conclusi. Restano con le loro risposte e i loro punti, ma non compaiono nelle liste né nelle scelte, e non vanno sul palco finché non li ripristini.",
          en: "Finished groups and activities. They keep their answers and points, but stay out of lists and pickers, and cannot go on stage until restored.",
        })}
      </p>
      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {error}
        </p>
      )}
      <section className="space-y-4">
        <h2 className="px-1 font-headline text-lg text-slate-800">{t({ it: "Gruppi", en: "Groups" })}</h2>
        <Card flush className="divide-y divide-slate-200/80">
          {archivedGroups.length === 0 && (
            <p className="px-6 py-5 text-sm text-slate-500">
              {t({ it: "Nessun gruppo archiviato.", en: "No archived groups." })}
            </p>
          )}
          {archivedGroups.map((group) => (
            <div key={group.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 sm:px-6">
              <span className="min-w-0 flex-1 space-y-1.5">
                <Link
                  href={`/groups/${group.id}`}
                  className="block font-headline text-slate-800 hover:text-pn"
                >
                  {group.title}
                </Link>
                <span className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <GroupModeTag mode={group.mode} />
                  {count(group.id) === 1
                    ? t({ it: "1 attività", en: "1 activity" })
                    : t({ it: `${count(group.id)} attività`, en: `${count(group.id)} activities` })}
                </span>
              </span>
              <Button onClick={() => void restore(`/api/admin/presentations/${group.id}/archive`)}>
                <Icon name="archive-restore" /> {t({ it: "Ripristina", en: "Restore" })}
              </Button>
            </div>
          ))}
        </Card>
      </section>
      <section className="space-y-4">
        <h2 className="px-1 font-headline text-lg text-slate-800">
          {t({ it: "Attività", en: "Activities" })}
        </h2>
        <Card flush className="divide-y divide-slate-200/80">
          {archivedActivities.length === 0 && (
            <p className="px-6 py-5 text-sm text-slate-500">
              {t({ it: "Nessuna attività archiviata.", en: "No archived activities." })}
            </p>
          )}
          {archivedActivities.map((a) => {
            const group = a.presentationId ? groupById.get(a.presentationId) : undefined
            return (
              <div key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 sm:px-6">
                <span className="min-w-0 flex-1 space-y-1">
                  <Link
                    href={`/activities/${a.id}`}
                    className="block font-headline text-slate-800 hover:text-pn"
                  >
                    {a.title}
                  </Link>
                  {group && <span className="block text-xs text-slate-500">{group.title}</span>}
                </span>
                <Button onClick={() => void restore(`/api/admin/activities/${a.id}/archive`)}>
                  <Icon name="archive-restore" /> {t({ it: "Ripristina", en: "Restore" })}
                </Button>
              </div>
            )
          })}
        </Card>
      </section>
    </div>
  )
}
