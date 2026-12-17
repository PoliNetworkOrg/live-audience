import { useEffect, useState } from "react"
import { useLocation } from "wouter"
import { activityUIs } from "../../activities/ui-registry.ts"
import { ApiError, api, useApi, useEventStream } from "../api.ts"
import { useLang, useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, Card, Field, Input, Select, Tag, Toggle } from "../ui.tsx"
import { type ActivitySummary, GroupSelect, setActivityArchived, useGroups } from "./ActivityList.tsx"
import { activitiesResetEvent, controlStage, PageHeader, resetActivity, useStage } from "./AdminLayout.tsx"
import { drawLabel as drawText, typeDescription, typeLabel } from "./activity-types.ts"
import { EmailTags } from "./EmailTags.tsx"

const SECRET_SANTA = "secret-santa"

interface Activity {
  id: string
  slug: string
  type: string
  title: string
  config: unknown
  presentationId: string | null
  membersOnly: boolean
  audienceActivityId: string | null
  audienceEmails: string[]
  publicName: string | null
  /** On the home board, alongside the stage. */
  board: { status: "open" | "closed"; since: number } | null
  countsToLeaderboard: boolean
  archivedAt: number | null
  updatedAt: number
}

export function ActivityEditor({ id }: { id: string }) {
  const t = useT()
  const { lang } = useLang()
  const loaded = useApi<Activity>(`/api/admin/activities/${id}`)
  const groups = useGroups()
  const activities = useApi<ActivitySummary[]>("/api/admin/activities")
  const [draft, setDraft] = useState<Activity | null>(null)
  const [saving, setSaving] = useState(false)
  // Text in the email field that is not a tag yet, and a key to empty it when the edits go.
  const [emailsPending, setEmailsPending] = useState(false)
  const [emailsKey, setEmailsKey] = useState(0)
  const [error, setError] = useState<ApiError | null>(null)
  const [, navigate] = useLocation()

  // The draft starts from the saved activity once: reloads (archiving, others' changes) must not
  // wipe unsaved edits. Saving and "Discard changes" set it explicitly.
  useEffect(() => {
    const latest = loaded.data
    if (latest) setDraft((current) => (current?.id === latest.id ? current : latest))
  }, [loaded.data])

  // The home board is not one of the edits: kept apart, so following it never touches the draft.
  const [board, setBoard] = useState<Activity["board"]>(null)
  const loadedBoard = loaded.data?.board ?? null
  useEffect(() => setBoard(loadedBoard), [loadedBoard])
  useEffect(() => {
    // Others change it too (draws closing it, the API, other admins): follow them.
    let refresh = 0
    const follow = () => {
      const request = ++refresh
      api<Activity>(`/api/admin/activities/${id}`)
        .then((latest) => {
          if (request === refresh) setBoard(latest.board)
        })
        .catch(() => {})
    }
    window.addEventListener(activitiesResetEvent, follow)
    return () => {
      ++refresh
      window.removeEventListener(activitiesResetEvent, follow)
    }
  }, [id])

  if (loaded.error) return <p className="text-rose-600">{loaded.error.message}</p>
  if (!draft || !loaded.data) return null

  const ui = activityUIs[draft.type]
  const saved = loaded.data
  // Extra controls of the saved type: they act on what the server has, not on unsaved edits.
  const SavedAdmin = activityUIs[saved.type]?.Admin
  // Secret Santa runs off stage and never scores: stage and leaderboard settings do not apply.
  // Staging acts on the server copy, so it follows the saved type; the settings follow the draft.
  const offStage = saved.type === SECRET_SANTA
  // Secret Santa never scores: the leaderboard switch does not apply.
  const neverScores = draft.type === SECRET_SANTA
  const group = groups.data?.find((g) => g.id === saved.presentationId)
  // Activities archived by themselves or with their group.
  const archivedGroups = new Set((groups.data ?? []).filter((g) => g.archived).map((g) => g.id))
  const archivedIds = new Set(
    (activities.data ?? [])
      .filter((a) => a.archived || (a.presentationId !== null && archivedGroups.has(a.presentationId)))
      .map((a) => a.id),
  )
  const archived = saved.archivedAt !== null || Boolean(group?.archived)
  const dirty = JSON.stringify(draft) !== JSON.stringify(loaded.data)

  const save = async () => {
    if (emailsPending) {
      setError(
        new ApiError(
          0,
          t({
            it: "Nel campo delle email c'è del testo che non è un'email: correggilo o cancellalo.",
            en: "The email field holds text that is not an email: fix it or delete it.",
          }),
        ),
      )
      return
    }
    setSaving(true)
    try {
      const updated = await api<Activity>(`/api/admin/activities/${id}`, {
        method: "PATCH",
        body: {
          type: draft.type,
          title: draft.title,
          slug: draft.slug,
          config: draft.config,
          presentationId: draft.presentationId,
          membersOnly: draft.membersOnly,
          audienceActivityId: draft.audienceActivityId,
          audienceEmails: draft.audienceEmails,
          publicName: draft.publicName,
          countsToLeaderboard: draft.countsToLeaderboard,
        },
      })
      loaded.setData(updated)
      setDraft(updated)
      setError(null)
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, String(e)))
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (
      !confirm(
        t({
          it: `Eliminare "${draft.title}" con tutte le sue risposte?`,
          en: `Delete "${draft.title}" and all its answers?`,
        }),
      )
    )
      return
    await api(`/api/admin/activities/${id}`, { method: "DELETE" })
    navigate(saved.presentationId ? `/groups/${saved.presentationId}` : "/")
  }
  const archive = async (value: boolean) => {
    try {
      await setActivityArchived(saved, value)
      const latest = await api<Activity>(`/api/admin/activities/${id}`)
      loaded.setData(latest)
      // Keep the unsaved edits, with the fields archiving changed.
      setDraft(
        (current) =>
          current && {
            ...current,
            archivedAt: latest.archivedAt,
            updatedAt: latest.updatedAt,
            board: latest.board,
          },
      )
      setError(null)
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, String(e)))
    }
  }

  return (
    <div className="space-y-10">
      <PageHeader
        kicker={group?.title ?? t({ it: "Gruppi", en: "Groups" })}
        back={saved.presentationId ? `/groups/${saved.presentationId}` : "/"}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {saved.title}
            <Tag className="font-sans tracking-normal">
              {typeLabel(saved.type, lang, activityUIs[saved.type]?.definition.label)}
            </Tag>
          </span>
        }
      >
        {!offStage && !archived && <HomeButtons activityId={id} board={board} onChange={setBoard} />}
        {!offStage && !archived && <StageButtons activityId={id} />}
      </PageHeader>
      {archived && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-amber-400/15 px-4 py-3 text-sm text-amber-900">
          <Icon name="archive" className="size-4" />
          <span className="mr-auto">
            {saved.archivedAt !== null
              ? t({
                  it: "Attività archiviata: non compare nelle liste e non può andare sul palco.",
                  en: "Archived activity: it stays out of lists and cannot go on stage.",
                })
              : t({
                  it: "Il suo gruppo è archiviato: ripristina il gruppo per usarla.",
                  en: "Its group is archived: restore the group to use it.",
                })}
          </span>
          {saved.archivedAt !== null && (
            <Button onClick={() => void archive(false)}>
              <Icon name="archive-restore" /> {t({ it: "Ripristina", en: "Restore" })}
            </Button>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="space-y-6">
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-[minmax(0,12rem)_1fr_1fr]">
            <Field label={t({ it: "Tipo", en: "Type" })}>
              <Select
                value={draft.type}
                onChange={(type) => {
                  // Back to the saved type: get the saved settings back too.
                  const config = type === saved.type ? saved.config : configForType(type, draft.config)
                  // A Secret Santa never scores (the server enforces it too); back to the saved type,
                  // its saved setting comes back.
                  const scoring =
                    type === SECRET_SANTA
                      ? { countsToLeaderboard: false }
                      : draft.type === SECRET_SANTA && type === saved.type
                        ? { countsToLeaderboard: saved.countsToLeaderboard }
                        : {}
                  setDraft({ ...draft, type, config, ...scoring })
                }}
                options={[
                  ...(activityUIs[saved.type] ? [] : [{ value: saved.type, label: saved.type }]),
                  ...Object.values(activityUIs).map(({ definition }) => ({
                    value: definition.type,
                    label: typeLabel(definition.type, lang, definition.label),
                    description: typeDescription(definition.type, lang, definition.description),
                  })),
                ]}
              />
            </Field>
            <Field label={t({ it: "Titolo (solo per gli admin)", en: "Title (admin only)" })}>
              <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <Field
              label={t({ it: "Codice per le slide", en: "Code for the slides" })}
              hint={t({
                it: "Le slide richiamano l'attività con questo codice: se lo cambi, vanno aggiornate.",
                en: "Slides refer to the activity by this code: change it and they need updating.",
              })}
            >
              <Input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
            </Field>
          </div>
          {draft.type !== saved.type && (
            <p className="rounded-xl bg-amber-400/15 px-3 py-2 text-sm text-amber-800">
              {t({
                it: "Cambiando tipo si riparte da impostazioni nuove. Serve l'attività fuori dal palco e senza risposte.",
                en: "Changing the type starts from fresh settings. It needs the activity off stage and without answers.",
              })}
            </p>
          )}
          <section className="space-y-5 border-t border-slate-200/80 pt-6">
            <SectionTitle>{t({ it: "Contenuto", en: "Content" })}</SectionTitle>
            {ui ? (
              <ui.Editor config={draft.config} onChange={(config) => setDraft({ ...draft, config })} />
            ) : (
              <p className="text-sm text-rose-600">
                {t({
                  it: `Tipo di attività sconosciuto: "${draft.type}".`,
                  en: `Unknown activity type "${draft.type}".`,
                })}
              </p>
            )}
          </section>
          <section className="space-y-6 border-t border-slate-200/80 pt-6">
            <SectionTitle>{t({ it: "Gruppo e pubblico", en: "Group and audience" })}</SectionTitle>
            <Field
              label={t({ it: "Gruppo", en: "Group" })}
              hint={
                neverScores
                  ? undefined
                  : t({
                      it: "I punti fatti qui contano nella sua classifica.",
                      en: "Points scored here count towards its leaderboard.",
                    })
              }
            >
              <GroupSelect
                groups={groups.data ?? []}
                value={draft.presentationId ?? ""}
                onChange={(presentationId) => setDraft({ ...draft, presentationId })}
              />
            </Field>
            {!offStage && (
              <Field
                label={t({ it: "Nome mostrato al pubblico", en: "Name shown to the audience" })}
                hint={t({
                  it: "Sui telefoni, quando sono aperte più attività insieme. Vuoto: si usa la domanda.",
                  en: "On phones, when several activities are open at once. Empty: its question is used.",
                })}
              >
                <Input
                  value={draft.publicName ?? ""}
                  maxLength={120}
                  onChange={(e) => setDraft({ ...draft, publicName: e.target.value || null })}
                />
              </Field>
            )}
            <Field
              label={t({ it: "Chi la vede", en: "Visible to" })}
              hint={t({
                it: "Solo chi è iscritto all'attività scelta (per esempio un Secret Santa), o ha una delle email qui sotto, la vede. Tutti gli altri, admin compresi, non vedono nulla sul palco.",
                en: "Only who signed up to the chosen activity (e.g. a Secret Santa), or has one of the emails below, sees this one. Everybody else, admins included, sees nothing on stage.",
              })}
            >
              <Select
                value={draft.audienceActivityId ?? ""}
                onChange={(audienceActivityId) =>
                  setDraft({ ...draft, audienceActivityId: audienceActivityId || null })
                }
                options={[
                  {
                    value: "",
                    label: draft.audienceEmails.length
                      ? t({
                          it: "Nessuna attività: solo le email qui sotto",
                          en: "No activity: only the emails below",
                        })
                      : t({ it: "Tutti", en: "Everyone" }),
                  },
                  // Its source may have been deleted: then nobody sees it until another one is chosen.
                  ...(draft.audienceActivityId &&
                  !activities.data?.some((a) => a.id === draft.audienceActivityId)
                    ? [
                        {
                          value: draft.audienceActivityId,
                          label: t({
                            it: "Un'attività eliminata: nessuno",
                            en: "A deleted activity: nobody",
                          }),
                        },
                      ]
                    : []),
                  ...(activities.data ?? [])
                    // Archived ones stay out of the choice, except the one already chosen.
                    .filter(
                      (a) => a.id !== id && (!archivedIds.has(a.id) || a.id === draft.audienceActivityId),
                    )
                    // Secret Santas first: their sign-ups are the usual list of people.
                    .sort((a, b) => Number(b.type === SECRET_SANTA) - Number(a.type === SECRET_SANTA))
                    .map((a) => ({
                      value: a.id,
                      label: t({ it: `Iscritti a "${a.title}"`, en: `Participants of "${a.title}"` }),
                    })),
                ]}
              />
            </Field>
            <Field
              label={t({ it: "La vedono anche queste email", en: "Also visible to these emails" })}
              htmlFor="audience-emails"
              hint={t({
                it: "Scrivi un'email e premi spazio o Invio; puoi anche incollare una lista. Usa l'email del loro account PoliNetwork.",
                en: "Type an email and press space or Enter; you can also paste a list. Use the email of their PoliNetwork account.",
              })}
            >
              <EmailTags
                key={emailsKey}
                id="audience-emails"
                onPendingChange={setEmailsPending}
                value={draft.audienceEmails}
                placeholder="mario.rossi@polinetwork.org"
                onChange={(audienceEmails) => setDraft({ ...draft, audienceEmails })}
              />
            </Field>
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
              <Toggle
                label={t({ it: "Solo Soci", en: "Soci only" })}
                hint={t({
                  it: "Spento: risponde chiunque abbia un account PoliNetwork. Acceso: solo i Soci.",
                  en: "Off: anyone signed in with a PoliNetwork account can answer. On: only Soci.",
                })}
                checked={draft.membersOnly}
                onChange={(membersOnly) => setDraft({ ...draft, membersOnly })}
              />
              {!neverScores && (
                <Toggle
                  label={t({ it: "Conta per la classifica", en: "Counts towards the leaderboard" })}
                  hint={t({
                    it: "Spento: il gioco dà comunque punti sui telefoni, ma restano fuori dalla classifica.",
                    en: "Off: the game still scores and shows points on phones, but they stay off the leaderboard.",
                  })}
                  checked={draft.countsToLeaderboard}
                  onChange={(countsToLeaderboard) => setDraft({ ...draft, countsToLeaderboard })}
                />
              )}
            </div>
          </section>
          {error && <ErrorBox error={error} />}
          <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200/80 pt-5">
            <Button
              variant="primary"
              disabled={(!dirty && !emailsPending) || saving}
              onClick={() => void save()}
            >
              {saving ? t({ it: "Salvataggio…", en: "Saving…" }) : t({ it: "Salva", en: "Save" })}
            </Button>
            {dirty && (
              <Button
                variant="ghost"
                onClick={() => {
                  setDraft(loaded.data ?? null)
                  setEmailsKey((key) => key + 1)
                  setEmailsPending(false)
                  setError(null)
                }}
              >
                {t({ it: "Annulla modifiche", en: "Discard changes" })}
              </Button>
            )}
            {saved.archivedAt === null && (
              <Button
                className="ml-auto"
                onClick={() => void archive(true)}
                title={t({
                  it: "La nasconde dalle liste e dal palco. Si può ripristinare dall'Archivio.",
                  en: "Hides it from lists and the stage. It can be restored from the Archive.",
                })}
              >
                <Icon name="archive" /> {t({ it: "Archivia", en: "Archive" })}
              </Button>
            )}
            <Button
              variant="danger"
              className={saved.archivedAt === null ? "" : "ml-auto"}
              onClick={() => void remove()}
            >
              <Icon name="trash" /> {t({ it: "Elimina", en: "Delete" })}
            </Button>
          </div>
        </Card>
        <div className="min-w-0 space-y-6">
          {/* Results of the old type do not fit the new one's preview. */}
          <ResultsPanel key={saved.type} activity={saved} />
          {SavedAdmin && saved.type !== SECRET_SANTA && <SavedAdmin activityId={id} config={saved.config} />}
        </div>
      </div>
      {SavedAdmin && saved.type === "secret-santa" && <SavedAdmin activityId={id} config={saved.config} />}
    </div>
  )
}

/** Fresh settings for `type`, keeping the question or prompt already written. */
function configForType(type: string, previous: unknown): unknown {
  const config = activityUIs[type]?.definition.defaultConfig()
  const old = (previous ?? {}) as { question?: unknown; prompt?: unknown }
  const text = typeof old.question === "string" && old.question ? old.question : old.prompt
  if (typeof text !== "string" || !text || typeof config !== "object" || config === null) return config
  if ("question" in config) return { ...config, question: text }
  if ("prompt" in config) return { ...config, prompt: text }
  return config
}

/**
 * The home board: open alongside the stage, for as long as needed, to whoever may see it. Several
 * activities can be there at once, so different people can answer different things.
 */
function HomeButtons({
  activityId,
  board,
  onChange,
}: {
  activityId: string
  board: Activity["board"]
  onChange: (board: Activity["board"]) => void
}) {
  const t = useT()
  const stage = useStage()
  const [error, setError] = useState<string | null>(null)
  const onStage = stage?.activity?.id === activityId
  // Putting it on stage takes it off the board (the server does it too).
  useEffect(() => {
    if (onStage && board) onChange(null)
  }, [onStage, board, onChange])
  // On stage it is not on the board; the stage controls are enough.
  if (onStage) return null
  const set = async (status: "open" | "closed" | null) => {
    try {
      await api(`/api/admin/activities/${activityId}/board`, { body: { status } })
      onChange(status === null ? null : { status, since: board?.since ?? Date.now() })
      setError(null)
      window.dispatchEvent(new Event(activitiesResetEvent))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }
  return (
    <>
      {error && <span className="text-sm text-rose-600">{error}</span>}
      {board ? (
        <>
          <Tag tone={board.status === "open" ? "live" : "warn"}>
            {board.status === "open"
              ? t({ it: "in home · aperta", en: "on home · open" })
              : t({ it: "in home · chiusa", en: "on home · closed" })}
          </Tag>
          {board.status === "open" ? (
            <Button onClick={() => void set("closed")}>
              <Icon name="lock" /> {t({ it: "Chiudi in home", en: "Close on home" })}
            </Button>
          ) : (
            <Button variant="success" onClick={() => void set("open")}>
              <Icon name="play" /> {t({ it: "Apri in home", en: "Open on home" })}
            </Button>
          )}
          <Button variant="ghost" onClick={() => void set(null)}>
            {t({ it: "Togli dalla home", en: "Take off home" })}
          </Button>
        </>
      ) : (
        <Button
          onClick={() => void set("open")}
          title={t({
            it: "La apre sui telefoni accanto al palco, finché non la togli",
            en: "Open it on phones alongside the stage, until you take it off",
          })}
        >
          <Icon name="layers" /> {t({ it: "Apri in home", en: "Open on home" })}
        </Button>
      )}
    </>
  )
}

function StageButtons({ activityId }: { activityId: string }) {
  const t = useT()
  const stage = useStage()
  const onStage = stage?.activity?.id === activityId
  if (onStage) {
    return (
      <>
        <Tag tone={stage?.status === "open" ? "live" : "warn"}>
          {stage?.status === "open"
            ? t({ it: "sul palco · aperta", en: "on stage · open" })
            : t({ it: "sul palco · chiusa", en: "on stage · closed" })}
        </Tag>
        {stage?.status === "open" ? (
          <Button onClick={() => void controlStage("close")}>
            <Icon name="lock" /> {t({ it: "Chiudi risposte", en: "Close answers" })}
          </Button>
        ) : (
          <Button variant="success" onClick={() => void controlStage("open")}>
            <Icon name="play" /> {t({ it: "Apri risposte", en: "Open answers" })}
          </Button>
        )}
        <Button variant="ghost" onClick={() => void controlStage("clear")}>
          {t({ it: "Togli dal palco", en: "Take off stage" })}
        </Button>
      </>
    )
  }
  return (
    <>
      <Button onClick={() => void controlStage({ activity: activityId, status: "closed" })}>
        {t({ it: "Mostra (chiusa)", en: "Show (closed)" })}
      </Button>
      <Button variant="success" onClick={() => void controlStage({ activity: activityId, status: "open" })}>
        <Icon name="play" /> {t({ it: "Sul palco e apri", en: "Put on stage & open" })}
      </Button>
    </>
  )
}

function ResultsPanel({ activity }: { activity: Activity }) {
  const [results, setResults] = useState<{ results: unknown } | null>(null)
  useEventStream(`/api/admin/events?activity=${encodeURIComponent(activity.id)}`, {
    results: (data: { results: unknown }) => setResults(data),
  })
  const t = useT()
  const ui = activityUIs[activity.type]

  const [drawError, setDrawError] = useState<string | null>(null)
  const reset = async () => {
    if (await resetActivity(activity)) setDrawError(null)
  }
  const draw = async () => {
    try {
      await api(`/api/admin/activities/${activity.id}/draw`, { method: "POST" })
      setDrawError(null)
    } catch (e) {
      setDrawError(e instanceof Error ? e.message : String(e))
    }
  }
  const { lang } = useLang()
  const drawLabel = drawText(activity.type, lang, ui?.definition.drawLabel)
  const decided = Boolean((results?.results as { draw?: unknown } | undefined)?.draw)

  return (
    <Card className="space-y-5 self-start">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="kicker">{t({ it: "Risultati in diretta", en: "Live results" })}</h2>
        <Button variant="ghost" onClick={() => void reset()}>
          <Icon name="rotate-ccw" /> {t({ it: "Azzera risposte", en: "Reset answers" })}
        </Button>
      </div>
      {drawLabel && !decided && (
        <Button variant="primary" className="w-full" onClick={() => void draw()}>
          {drawLabel}
        </Button>
      )}
      {drawError && <p className="text-sm text-rose-600">{drawError}</p>}
      {results &&
        (ui?.Results ? (
          <ui.Results config={activity.config} results={results.results} />
        ) : (
          <pre className="overflow-auto rounded-xl bg-white/70 p-3 text-xs">
            {JSON.stringify(results.results, null, 2)}
          </pre>
        ))}
      <p className="border-t border-slate-200/80 pt-4 text-xs text-slate-500">
        API: <code className="break-all">GET /api/v1/activities/{activity.slug}/results</code>
      </p>
    </Card>
  )
}

function SectionTitle({ children }: { children: string }) {
  return <h2 className="font-headline text-lg text-slate-800">{children}</h2>
}

function ErrorBox({ error }: { error: ApiError }) {
  const issues = Array.isArray(error.details) ? (error.details as { path: unknown[]; message: string }[]) : []
  return (
    <div className="rounded-xl border-[1.5px] border-rose-200 bg-rose-50/80 p-3 text-sm text-rose-700">
      <p className="font-medium">{error.message}</p>
      {issues.length > 0 && (
        <ul className="mt-1 list-disc pl-5">
          {issues.map((issue, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static list
            <li key={i}>
              {issue.path.length > 0 && <code>{issue.path.join(".")}: </code>}
              {issue.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
