import { useEffect, useRef, useState } from "react"
import { Link } from "wouter"
import { ApiError, api } from "../api.ts"
import { useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { Button, Card, cx, Field, Input, Select, Tag } from "../ui.tsx"
import { type ActivitySummary, useActivities, useGroups } from "./ActivityList.tsx"
import {
  audienceSummary,
  controlStage,
  PageHeader,
  resetActivity,
  type StageAudience,
  type StageSummary,
  useStages,
} from "./AdminLayout.tsx"
import { EmailTags } from "./EmailTags.tsx"

const SECRET_SANTA = "secret-santa"

/** A stage's audience as the form edits it: every field kept, so switching kind loses nothing. */
interface AudienceDraft {
  kind: StageAudience["kind"]
  activity: string
  emails: string[]
}

/**
 * The stages: each one shows one activity to its own audience. Whoever is in several audiences sees
 * the highest one first on their phone, and the others a tap away.
 */
export function StagesPage() {
  const t = useT()
  const stages = useStages()
  const activities = useActivities()
  const groups = useGroups()
  // An open form carries the session it was opened in: a save that ends late closes only its own.
  const [creating, setCreating] = useState<number | null>(null)
  // The stage being edited, with its emails: the live list leaves them out.
  const [editing, setEditing] = useState<{ stage: StageSummary; session: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Archived activities, by themselves or with their group, are left out of every choice: none is
  // offered until both lists are in.
  const archivedGroups = new Set((groups.data ?? []).filter((g) => g.archived).map((g) => g.id))
  const usable = groups.data
    ? (activities.data ?? []).filter(
        (a) => !a.archived && !(a.presentationId !== null && archivedGroups.has(a.presentationId)),
      )
    : []
  // Each form opened is a session: a save or a load that ends late must not touch a newer one.
  const session = useRef(0)
  const begin = () => ++session.current
  // The order the server last accepted, until the stream brings it: quick clicks build on it.
  const accepted = useRef<string[] | null>(null)
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new list from the stream replaces it
  useEffect(() => {
    accepted.current = null
  }, [stages])

  /** Runs `action`, showing what went wrong; tells whether it worked. */
  const act = async (action: () => Promise<unknown>) => {
    // A retry starts clean: the previous failure goes as soon as it is tried again.
    setError(null)
    try {
      await action()
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      return false
    }
  }
  const move = (id: string, by: -1 | 1) => {
    if (!stages) return
    const order = [...(accepted.current ?? stages.map((stage) => stage.id))]
    const index = order.indexOf(id)
    if (index < 0 || index + by < 0 || index + by >= order.length) return
    order.splice(index, 1)
    order.splice(index + by, 0, id)
    accepted.current = order
    void act(async () => {
      const saved = await api<StageSummary[]>("/api/admin/stages", { method: "PUT", body: { order } })
      accepted.current = saved.map((stage) => stage.id)
    })
  }
  const remove = (stage: StageSummary) => {
    const message = stage.activity
      ? t({
          it: `Eliminare il palco "${stage.name}"? "${stage.activity.title}" non sarà più mostrata.`,
          en: `Delete the stage "${stage.name}"? "${stage.activity.title}" will no longer be shown.`,
        })
      : t({ it: `Eliminare il palco "${stage.name}"?`, en: `Delete the stage "${stage.name}"?` })
    if (confirm(message))
      void act(() => api(`/api/admin/stages/${encodeURIComponent(stage.id)}`, { method: "DELETE" }))
  }

  return (
    <div className="space-y-8">
      <PageHeader
        kicker={t({ it: "Palchi", en: "Stages" })}
        title={t({ it: "Chi vede cosa", en: "Who sees what" })}
      >
        {creating === null && (
          <Button
            variant="primary"
            onClick={() => {
              setCreating(begin())
            }}
          >
            <Icon name="plus" /> {t({ it: "Nuovo palco", en: "New stage" })}
          </Button>
        )}
      </PageHeader>
      <p className="max-w-3xl text-slate-600">
        {t({
          it: "Ogni palco mostra un'attività al suo pubblico: tutti, solo i Soci o le persone che scegli. Chi rientra in più palchi vede sul telefono prima quello più in alto, e gli altri con un tocco.",
          en: "Each stage shows one activity to its audience: everyone, Soci only or the people you choose. Whoever is in several sees the highest one first on their phone, and the others a tap away.",
        })}
      </p>
      {creating !== null && (
        <Card className="space-y-5">
          <h2 className="font-headline text-lg text-slate-800">
            {t({ it: "Nuovo palco", en: "New stage" })}
          </h2>
          <StageForm
            activities={usable}
            onCancel={() => {
              setCreating(null)
            }}
            onSave={async (body) => {
              const mine = creating
              await api("/api/admin/stages", { body })
              setCreating((current) => (current === mine ? null : current))
            }}
          />
        </Card>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-rose-50/80 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      <ol className="space-y-4">
        {(stages ?? []).map((stage, index) => (
          <li key={stage.id}>
            <Card className="space-y-5">
              {editing?.stage.id === stage.id ? (
                <StageForm
                  stage={editing.stage}
                  activities={usable}
                  onCancel={() => {
                    begin()
                    setEditing(null)
                  }}
                  onSave={async (body) => {
                    const mine = editing.session
                    await api(`/api/admin/stages/${encodeURIComponent(stage.id)}`, { method: "PATCH", body })
                    setEditing((current) => (current?.session === mine ? null : current))
                  }}
                />
              ) : (
                <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-pn/10 font-medium text-pn tabular-nums"
                    title={t({ it: "Priorità", en: "Priority" })}
                  >
                    {index + 1}
                  </span>
                  <div className="mr-auto min-w-0 space-y-1">
                    <h2 className="font-headline text-lg break-words text-slate-800">{stage.name}</h2>
                    <p className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                      <Icon name="users" className="size-4 shrink-0" />
                      {audienceSummary(stage.audience)}
                      {stage.main && <Tag>{t({ it: "Principale", en: "Main" })}</Tag>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      icon
                      disabled={index === 0}
                      aria-label={t({ it: `Sposta su ${stage.name}`, en: `Move ${stage.name} up` })}
                      title={t({ it: "Più in alto: lo vede per primo", en: "Higher: seen first" })}
                      onClick={() => move(stage.id, -1)}
                    >
                      <Icon name="arrow-up" />
                    </Button>
                    <Button
                      variant="ghost"
                      icon
                      disabled={index === (stages?.length ?? 0) - 1}
                      aria-label={t({ it: `Sposta giù ${stage.name}`, en: `Move ${stage.name} down` })}
                      onClick={() => move(stage.id, 1)}
                    >
                      <Icon name="arrow-down" />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() =>
                        void act(async () => {
                          const mine = begin()
                          const all = await api<StageSummary[]>("/api/admin/stages")
                          const found = all.find((s) => s.id === stage.id)
                          // Only if no other form was opened while it loaded.
                          if (session.current === mine)
                            setEditing(found ? { stage: found, session: mine } : null)
                        })
                      }
                    >
                      {t({ it: "Modifica", en: "Edit" })}
                    </Button>
                    {!stage.main && (
                      <Button
                        variant="ghost"
                        icon
                        className="text-rose-600"
                        aria-label={t({ it: `Elimina ${stage.name}`, en: `Delete ${stage.name}` })}
                        title={t({ it: "Elimina il palco", en: "Delete the stage" })}
                        onClick={() => remove(stage)}
                      >
                        <Icon name="trash" />
                      </Button>
                    )}
                  </div>
                </div>
              )}
              <OnStage stage={stage} activities={usable} act={act} />
            </Card>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** What is on a stage and its controls, or a picker to put something there. */
function OnStage({
  stage,
  activities,
  act,
}: {
  stage: StageSummary
  activities: ActivitySummary[]
  act: (action: () => Promise<unknown>) => Promise<boolean>
}) {
  const t = useT()
  const [choice, setChoice] = useState("")
  const live = useStages()
  // A Secret Santa runs off stage; what is already here needs no picking.
  const options = activities.filter((a) => a.type !== SECRET_SANTA && a.id !== stage.activity?.id)
  const picked = options.find((a) => a.id === choice)
  const put = (status: "open" | "closed") =>
    picked &&
    // The choice stays when the server refuses, to fix and retry.
    void act(() =>
      controlStage(stage.id, {
        activity: picked.id,
        status,
        from: live?.find((s) => s.activity?.id === picked.id)?.id ?? null,
      }),
    ).then(
      // Cleared only if it still holds what was sent: a newer choice stays.
      (done) => done && setChoice((current) => (current === picked.id ? "" : current)),
    )
  const { activity } = stage
  const open = stage.status === "open"
  return (
    <div className="space-y-4 border-t border-slate-200/80 pt-4">
      {activity ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span
            className={cx(
              "size-2.5 shrink-0 rounded-full",
              open ? "bg-emerald-500 shadow-[0_0_0_4px_rgb(16_185_129/0.2)]" : "bg-amber-400",
            )}
          />
          <Link
            href={`/activities/${activity.id}`}
            className="min-w-0 truncate font-headline text-slate-800 underline decoration-slate-300 underline-offset-4 hover:decoration-pn"
          >
            {activity.title}
          </Link>
          <Tag tone={open ? "live" : "warn"}>
            {open
              ? t({ it: "risposte aperte", en: "answers open" })
              : t({ it: "risposte chiuse", en: "answers closed" })}
          </Tag>
          <span className="text-sm text-slate-600 tabular-nums">
            {stage.answered} {t({ it: "risposte", en: "answered" })}
          </span>
          <span className="ml-auto flex flex-wrap items-center gap-1.5">
            {open ? (
              <Button onClick={() => void act(() => controlStage(stage.id, "close", activity.id))}>
                <Icon name="lock" /> {t({ it: "Chiudi risposte", en: "Close answers" })}
              </Button>
            ) : (
              <Button
                variant="success"
                onClick={() => void act(() => controlStage(stage.id, "open", activity.id))}
              >
                <Icon name="play" /> {t({ it: "Apri risposte", en: "Open answers" })}
              </Button>
            )}
            <Button
              variant="ghost"
              icon
              title={t({ it: "Cancella risposte e punti", en: "Delete its answers and points" })}
              aria-label={t({
                it: `Azzera le risposte di ${activity.title}`,
                en: `Reset the answers of ${activity.title}`,
              })}
              onClick={() => void act(() => resetActivity(activity))}
            >
              <Icon name="rotate-ccw" />
            </Button>
            <Button
              variant="ghost"
              onClick={() => void act(() => controlStage(stage.id, "clear", activity.id))}
            >
              {t({ it: "Svuota", en: "Clear" })}
            </Button>
          </span>
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          {t({
            it: "Vuoto: il suo pubblico non vede niente da qui.",
            en: "Empty: its audience sees nothing from here.",
          })}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Select
          className="w-full sm:w-auto sm:max-w-md sm:min-w-64 sm:flex-1"
          value={choice}
          onChange={setChoice}
          options={[
            {
              value: "",
              label: activity
                ? t({ it: "Metti un'altra attività…", en: "Put another activity…" })
                : t({ it: "Scegli un'attività…", en: "Choose an activity…" }),
            },
            ...options.map((a) => ({
              value: a.id,
              label: a.title,
              description: a.stage
                ? t({ it: `Ora su: ${a.stage.name}`, en: `Now on: ${a.stage.name}` })
                : undefined,
            })),
          ]}
        />
        <Button disabled={!picked} onClick={() => put("closed")}>
          {t({ it: "Mostra (chiusa)", en: "Show (closed)" })}
        </Button>
        <Button variant="success" disabled={!picked} onClick={() => put("open")}>
          <Icon name="play" /> {t({ it: "Mostra e apri", en: "Show & open" })}
        </Button>
      </div>
    </div>
  )
}

/** Name and audience of a stage, new or existing. The main stage is always for everyone. */
function StageForm({
  stage,
  activities,
  onSave,
  onCancel,
}: {
  stage?: StageSummary
  activities: ActivitySummary[]
  onSave: (body: { name?: string; audience?: unknown }) => Promise<void>
  onCancel: () => void
}) {
  const t = useT()
  const id = stage?.id ?? "new"
  const audience = stage?.audience
  const [name, setName] = useState(stage?.name ?? "")
  const [draft, setDraft] = useState<AudienceDraft>({
    kind: audience?.kind ?? "everyone",
    activity: audience?.kind === "people" ? (audience.activity?.id ?? "") : "",
    emails: audience?.kind === "people" ? (audience.emails ?? []) : [],
  })
  const [emailsPending, setEmailsPending] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fixed = stage?.main ?? false
  // Sent only when changed: renaming a stage whose activity was deleted keeps its audience as is.
  const [initial] = useState(() => JSON.stringify(draft))

  const save = async () => {
    if (draft.kind === "people" && emailsPending) {
      setError(
        t({
          it: "Nel campo delle email c'è del testo che non è un'email: correggilo o cancellalo.",
          en: "The email field holds text that is not an email: fix it or delete it.",
        }),
      )
      return
    }
    setSaving(true)
    try {
      await onSave({
        // Only when changed: a long name from before stages had a limit still saves its audience.
        ...(stage && name === stage.name ? {} : { name }),
        ...(fixed || (stage && JSON.stringify(draft) === initial)
          ? {}
          : {
              audience:
                draft.kind === "people"
                  ? { kind: "people", activity: draft.activity || null, emails: draft.emails }
                  : { kind: draft.kind },
            }),
      })
    } catch (e) {
      setError(e instanceof ApiError || e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }

  const kinds: { kind: AudienceDraft["kind"]; label: string; hint: string }[] = [
    {
      kind: "everyone",
      label: t({ it: "Tutti", en: "Everyone" }),
      hint: t({ it: "Chiunque apra la pagina", en: "Whoever opens the page" }),
    },
    {
      kind: "members",
      label: t({ it: "Solo Soci", en: "Soci only" }),
      hint: t({ it: "Soci e admin", en: "Soci and admins" }),
    },
    {
      kind: "people",
      label: t({ it: "Persone scelte", en: "Chosen people" }),
      hint: t({
        it: "Iscritti a un'attività o una lista di email",
        en: "Participants of an activity or a list of emails",
      }),
    },
  ]
  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
    >
      <Field label={t({ it: "Nome (solo per gli admin)", en: "Name (admin only)" })}>
        <Input
          value={name}
          maxLength={60}
          required
          placeholder={t({ it: "Per esempio: Cena dei Soci", en: "For example: Soci dinner" })}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      {fixed ? (
        <p className="text-sm text-slate-600">
          {t({
            it: "Il palco principale lo vedono tutti, e le slide lo usano tramite l'API.",
            en: "Everyone sees the main stage, and slides drive it through the API.",
          })}
        </p>
      ) : (
        <fieldset className="space-y-3">
          <legend className="label-caps mb-2">{t({ it: "Chi lo vede", en: "Who sees it" })}</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {kinds.map((option) => (
              <label
                key={option.kind}
                className={cx(
                  "flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] px-4 py-3 transition has-focus-visible:ring-4 has-focus-visible:ring-blue-400/30",
                  draft.kind === option.kind
                    ? "border-pn bg-pn/5"
                    : "border-slate-200 bg-white/60 hover:border-slate-300",
                )}
              >
                <input
                  type="radio"
                  name={`audience-${id}`}
                  className="mt-1 accent-[var(--color-pn)]"
                  checked={draft.kind === option.kind}
                  onChange={() => {
                    setDraft({ ...draft, kind: option.kind })
                    // The email field goes or comes back empty: unfinished text in it goes too.
                    setEmailsPending(false)
                    setError(null)
                  }}
                />
                <span className="space-y-0.5">
                  <span className="block text-sm font-medium text-slate-800">{option.label}</span>
                  <span className="block text-xs text-slate-500">{option.hint}</span>
                </span>
              </label>
            ))}
          </div>
          {draft.kind === "people" && (
            <div className="grid gap-x-4 gap-y-5 pt-2 lg:grid-cols-2">
              <Field
                label={t({ it: "Iscritti a", en: "Participants of" })}
                hint={t({
                  it: "Chi ha risposto all'attività, o si è iscritto a un Secret Santa, lo vede appena lo fa.",
                  en: "Whoever answered the activity, or signed up to a Secret Santa, sees it as soon as they do.",
                })}
              >
                <Select
                  value={draft.activity}
                  onChange={(activity) => setDraft({ ...draft, activity })}
                  options={[
                    {
                      value: "",
                      label: t({ it: "Nessuna attività: solo le email", en: "No activity: emails only" }),
                    },
                    ...(draft.activity && !activities.some((a) => a.id === draft.activity)
                      ? [
                          {
                            value: draft.activity,
                            label: t({ it: "Un'attività archiviata", en: "An archived activity" }),
                          },
                        ]
                      : []),
                    ...[...activities]
                      // Secret Santas first: their sign-ups are the usual list of people.
                      .sort((a, b) => Number(b.type === SECRET_SANTA) - Number(a.type === SECRET_SANTA))
                      .map((a) => ({ value: a.id, label: a.title })),
                  ]}
                />
              </Field>
              <Field
                label={t({ it: "Email", en: "Emails" })}
                htmlFor={`stage-emails-${id}`}
                hint={t({
                  it: "Scrivi un'email e premi spazio o Invio; puoi anche incollare una lista. Usa l'email del loro account PoliNetwork.",
                  en: "Type an email and press space or Enter; you can also paste a list. Use the email of their PoliNetwork account.",
                })}
              >
                <EmailTags
                  id={`stage-emails-${id}`}
                  value={draft.emails}
                  onChange={(emails) => setDraft({ ...draft, emails })}
                  onPendingChange={setEmailsPending}
                  placeholder="mario.rossi@polinetwork.org"
                />
              </Field>
            </div>
          )}
        </fieldset>
      )}
      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2.5">
        <Button variant="primary" type="submit" disabled={saving}>
          {saving ? t({ it: "Salvataggio…", en: "Saving…" }) : t({ it: "Salva", en: "Save" })}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          {t({ it: "Annulla", en: "Cancel" })}
        </Button>
      </div>
    </form>
  )
}
