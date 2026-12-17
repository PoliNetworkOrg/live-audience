import { createContext, type ReactNode, useContext, useEffect, useId, useRef, useState } from "react"
import { Link, useLocation, useRoute } from "wouter"
import { api, loginUrl, logout, useEventStream, useMe } from "../api.ts"
import { Backdrop, Wordmark } from "../brand.tsx"
import { tr, useT } from "../i18n.tsx"
import { Icon, type IconName } from "../icons.tsx"
import { Button, Card, cx, Tag } from "../ui.tsx"

export interface StageInfo {
  status: "open" | "closed"
  changedAt: number
  showLeaderboard: boolean
  activity: { id: string; slug: string; type: string; title: string } | null
  /** The running presentation, whose leaderboard the audience sees between activities. */
  presentation: { id: string; slug: string; title: string } | null
}

/** People with the audience page open, and answers to what is on stage. */
interface AudienceCounts {
  connected: number
  answered: number
}

const StageContext = createContext<StageInfo | null>(null)

/** The live stage, shared by every admin page through a single event stream. */
export function useStage() {
  return useContext(StageContext)
}

export async function controlStage(
  action: "open" | "close" | "clear" | { activity: string; status: "open" | "closed" },
) {
  return typeof action === "string"
    ? api<StageInfo>(`/api/admin/stage/${action}`, { method: "POST" })
    : api<StageInfo>("/api/admin/stage", { body: action })
}

/** Starts a presentation, or ends the running one with null. */
export async function controlPresentation(presentation: string | null) {
  return api<StageInfo>("/api/admin/stage/presentation", { body: { presentation } })
}

export const activitiesResetEvent = "activities-reset"
/** The running presentation's leaderboard changed; `detail` is the new one. */
export const leaderboardEvent = "admin-leaderboard"

/** Deletes every answer, draw and point of an activity once confirmed; tells whether it did. */
export async function resetActivity(activity: { id: string; title: string }) {
  if (
    !confirm(
      tr({
        it: `Cancellare tutte le risposte e i punti di "${activity.title}"?`,
        en: `Delete every answer and point of "${activity.title}"?`,
      }),
    )
  )
    return false
  await api(`/api/admin/activities/${activity.id}/reset`, { method: "POST" })
  window.dispatchEvent(new Event(activitiesResetEvent))
  return true
}

/** The same for every activity of a presentation: a fresh start for its leaderboard. */
export async function resetPresentation(presentation: { id: string; title: string }) {
  if (
    !confirm(
      tr({
        it: `Cancellare tutte le risposte e i punti di ogni attività di "${presentation.title}"?`,
        en: `Delete every answer and point of every activity in "${presentation.title}"?`,
      }),
    )
  )
    return false
  await api(`/api/admin/presentations/${presentation.id}/reset`, { method: "POST" })
  window.dispatchEvent(new Event(activitiesResetEvent))
  return true
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const t = useT()
  const me = useMe()
  const user = me.data?.user
  const [stage, setStage] = useState<StageInfo | null>(null)
  const [counts, setCounts] = useState<AudienceCounts | null>(null)
  useEventStream(user?.isAdmin ? "/api/admin/events" : null, {
    stage: (s: StageInfo) => setStage(s),
    audience: (c: AudienceCounts) => setCounts(c),
    // Something went on or off the home board, or opened or closed there: lists follow.
    board: () => window.dispatchEvent(new Event(activitiesResetEvent)),
    // Passed on to the presentation page, so it needs no stream of its own: browsers allow only a
    // handful of open connections per site over HTTP/1.1, and every admin tab already holds some.
    leaderboard: (data: unknown) => window.dispatchEvent(new CustomEvent(leaderboardEvent, { detail: data })),
  })

  if (me.loading && !me.data) return null
  if (!user) {
    window.location.href = loginUrl()
    return null
  }
  if (!user.isAdmin) {
    return (
      <div className="relative flex min-h-dvh items-center justify-center p-6 text-center">
        <Backdrop calm />
        <Card flush className="relative max-w-md space-y-4 p-8">
          <p className="kicker">Live admin</p>
          <p className="font-display text-2xl font-medium tracking-tight text-slate-800">
            {t({ it: "Non sei admin", en: "Not an admin" })}
          </p>
          <p className="text-slate-600">
            {t({ it: "Hai fatto l'accesso come", en: "You are signed in as" })}{" "}
            <b className="font-semibold text-slate-800">{user.name}</b>
            {t({
              it: ", ma non sei admin di questa app. Chiedi il permesso di admin nell'IdP di PoliNetwork.",
              en: ", but you are not an admin of this app. Ask for the admin permission in the PoliNetwork IdP.",
            })}
          </p>
          <Button onClick={() => void logout()}>{t({ it: "Esci", en: "Sign out" })}</Button>
        </Card>
      </div>
    )
  }

  return (
    <StageContext.Provider value={stage}>
      <div className="relative min-h-dvh text-slate-950">
        <Backdrop calm />
        {/* Sticky only on wide screens: on a phone it would cover half of the page. */}
        <header className="relative z-20 px-4 pt-4 lg:sticky lg:top-0">
          {/* Above the stage bar, so the open menu covers it. */}
          <div className="glass-solid relative z-10 mx-auto flex max-w-6xl items-center gap-2 rounded-full! py-2 pr-2 pl-4">
            <Link href="/" className="mr-2 shrink-0">
              <Wordmark suffix="Live admin" />
            </Link>
            {/* The pages used every day; the rest is in the menu. On phones everything is. */}
            <nav aria-label={t({ it: "Sezioni", en: "Sections" })} className="hidden gap-1 text-sm md:flex">
              <NavLink href="/" icon="layers" also={["/groups/*", "/activities/*"]}>
                {t({ it: "Gruppi", en: "Groups" })}
              </NavLink>
              <NavLink href="/archive" icon="archive">
                {t({ it: "Archivio", en: "Archive" })}
              </NavLink>
            </nav>
            <div className="ml-auto flex shrink-0 items-center gap-1 text-sm">
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 whitespace-nowrap text-slate-600 transition hover:bg-white hover:text-pn md:flex"
              >
                {t({ it: "Pubblico", en: "Audience" })} <Icon name="external-link" className="size-3.5" />
              </a>
              <HeaderMenu userName={user.name} />
            </div>
          </div>
          <StageBar stage={stage} counts={counts} />
        </header>
        <main className="relative mx-auto max-w-6xl px-4 pt-8 pb-20 sm:pt-10">{children}</main>
      </div>
    </StageContext.Provider>
  )
}

/** The title of an admin page, with a kicker above it like on the slides. */
export function PageHeader({
  kicker,
  title,
  back,
  children,
}: {
  kicker: string
  title: ReactNode
  /** Where the kicker leads, e.g. back to the list. */
  back?: string
  /** Buttons and tags on the right. */
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
      <div className="mr-auto min-w-0">
        {back ? (
          <Link href={back} className="kicker mb-3 inline-flex items-center gap-1.5 hover:text-pn">
            <Icon name="arrow-left" className="size-3.5" /> {kicker}
          </Link>
        ) : (
          <p className="kicker mb-3">{kicker}</p>
        )}
        <h1 className="font-display text-4xl leading-tight font-medium tracking-tight text-balance text-slate-800">
          {title}
        </h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  )
}

/** A pill with a label and a small on/off track, saved as soon as it is clicked. */
function SwitchButton({
  checked,
  busy = false,
  disabled,
  onClick,
  title,
  children,
}: {
  checked: boolean
  busy?: boolean
  disabled?: boolean
  onClick: () => void
  title?: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-busy={busy}
      disabled={disabled}
      onClick={onClick}
      title={title}
      className="flex shrink-0 items-center gap-2 rounded-full py-1.5 pr-1.5 pl-3 text-sm font-medium whitespace-nowrap text-slate-700 transition hover:bg-white focus-visible:ring-4 focus-visible:ring-blue-400/40 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
    >
      {children}
      <span
        aria-hidden
        className={cx(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-pn" : "bg-slate-300",
        )}
      >
        <span
          className={cx(
            "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform",
            checked && "translate-x-4",
          )}
        />
      </span>
    </button>
  )
}

/**
 * Everything else, in a drop-down: settings, the API, signing out and, on phones, the sections too.
 * A plain list of links behind a button, closed by Escape, a click outside or a new page.
 */
function HeaderMenu({ userName }: { userName: string }) {
  const t = useT()
  const id = useId()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const [location] = useLocation()
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page closes it
  useEffect(() => setOpen(false), [location])
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", onEscape)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("keydown", onEscape)
    }
  }, [open])

  const item =
    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-slate-700 transition hover:bg-pn/8 hover:text-pn [&>svg]:size-4 [&>svg]:shrink-0"
  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={t({ it: "Menu", en: "Menu" })}
        onClick={() => setOpen(!open)}
        className={cx(
          "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-slate-700 transition hover:bg-white hover:text-pn [&>svg]:size-4",
          open && "bg-white text-pn",
        )}
      >
        <Icon name="menu" className="md:hidden" />
        <Icon name="user" className="hidden md:block" />
        <span className="hidden max-w-36 truncate md:inline">{userName}</span>
        <Icon name="chevron-down" className={cx("hidden transition md:block", open && "rotate-180")} />
      </button>
      {open && (
        <div
          id={id}
          // Opaque: inside the blurred header its own blur would not reach the page below.
          className="absolute top-full right-0 z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] space-y-1 rounded-2xl border border-slate-200/80 bg-white p-2 text-sm shadow-[0_24px_48px_-20px_rgb(17_86_174/0.35)]"
        >
          <nav aria-label={t({ it: "Menu", en: "Menu" })} className="space-y-1">
            <div className="space-y-1 border-b border-slate-200/80 pb-1 md:hidden">
              <MenuLink href="/" icon="layers" className={item} also={["/groups/*", "/activities/*"]}>
                {t({ it: "Gruppi", en: "Groups" })}
              </MenuLink>
              <MenuLink href="/archive" icon="archive" className={item}>
                {t({ it: "Archivio", en: "Archive" })}
              </MenuLink>
              <a href="/" target="_blank" rel="noreferrer" className={item}>
                <Icon name="external-link" />
                {t({ it: "Pagina del pubblico", en: "Audience page" })}
              </a>
            </div>
            <MenuLink href="/settings" icon="settings" className={item}>
              {t({ it: "Impostazioni", en: "Settings" })}
            </MenuLink>
            <MenuLink href="/api" icon="key" className={item}>
              {t({ it: "API e chiave per le slide", en: "API and slides key" })}
            </MenuLink>
          </nav>
          <div className="border-t border-slate-200/80 pt-1">
            <p className="truncate px-3 pt-2 pb-1 text-xs text-slate-500" title={userName}>
              {t({ it: "Accesso come", en: "Signed in as" })} {userName}
            </p>
            <button type="button" className={item} onClick={() => void logout()}>
              <Icon name="log-out" />
              {t({ it: "Esci", en: "Sign out" })}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function MenuLink({
  href,
  icon,
  also = [],
  className,
  children,
}: {
  href: string
  icon: IconName
  also?: string[]
  className: string
  children: ReactNode
}) {
  const [exact] = useRoute(href)
  const [first] = useRoute(also[0] ?? href)
  const [second] = useRoute(also[1] ?? href)
  const active = exact || first || second
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(className, active && "bg-pn/10 font-medium text-pn")}
    >
      <Icon name={icon} />
      {children}
    </Link>
  )
}

function NavLink({
  href,
  icon,
  also = [],
  children,
}: {
  href: string
  icon: IconName
  /** Pages below this section, which keep it highlighted. */
  also?: string[]
  children: ReactNode
}) {
  const [exact] = useRoute(href)
  const [first] = useRoute(also[0] ?? href)
  const [second] = useRoute(also[1] ?? href)
  const active = exact || first || second
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 whitespace-nowrap transition [&>svg]:size-4",
        active ? "bg-pn font-medium text-white" : "text-slate-600 hover:bg-white hover:text-pn",
      )}
    >
      <Icon name={icon} />
      {children}
    </Link>
  )
}

function StageBar({ stage, counts }: { stage: StageInfo | null; counts: AudienceCounts | null }) {
  const t = useT()
  const [savingLeaderboard, setSavingLeaderboard] = useState(false)
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null)
  const toggleLeaderboard = async () => {
    if (!stage || savingLeaderboard) return
    setSavingLeaderboard(true)
    setLeaderboardError(null)
    try {
      await api<StageInfo>("/api/admin/stage/leaderboard", {
        body: { showLeaderboard: !stage.showLeaderboard },
      })
    } catch (error) {
      setLeaderboardError(
        error instanceof Error ? error.message : t({ it: "Non salvato", en: "Could not save" }),
      )
    } finally {
      setSavingLeaderboard(false)
    }
  }
  if (!stage) return null
  const open = stage.status === "open"
  return (
    <div className="glass mx-auto mt-2.5 flex max-w-6xl flex-col gap-2 rounded-3xl! py-2 pr-2 pl-4 text-sm lg:flex-row lg:items-center lg:gap-4 lg:rounded-full!">
      {/* What is on stage and who is watching. */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5 py-1">
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            className={cx(
              "size-2.5 shrink-0 rounded-full",
              stage.activity
                ? open
                  ? "bg-emerald-500 shadow-[0_0_0_4px_rgb(16_185_129/0.2)]"
                  : "bg-amber-400"
                : "bg-slate-300",
            )}
          />
          <span className="label-caps shrink-0">{t({ it: "Sul palco", en: "On stage" })}</span>
          {stage.activity ? (
            <Link
              href={`/activities/${stage.activity.id}`}
              className="truncate font-headline text-slate-800 underline decoration-slate-300 underline-offset-4 hover:decoration-pn"
              title={stage.activity.title}
            >
              {stage.activity.title}
            </Link>
          ) : (
            <span className="truncate text-slate-500">
              {t({
                it: "niente: il pubblico vede la schermata d'attesa",
                en: "nothing: the audience sees the idle screen",
              })}
            </span>
          )}
          {stage.activity && (
            <Tag tone={open ? "live" : "warn"}>
              {open ? t({ it: "aperto", en: "open" }) : t({ it: "chiuso", en: "closed" })}
            </Tag>
          )}
        </span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-slate-600 tabular-nums">
          {stage.activity && counts && (
            <span title={t({ it: "Risposte a ciò che è sul palco", en: "Answers to what is on stage" })}>
              {counts.answered} {t({ it: "risposte", en: "answered" })}
            </span>
          )}
          {counts && (
            <span
              className="flex items-center gap-1.5 [&>svg]:size-4"
              title={t({
                it: "Persone con la pagina del pubblico aperta",
                en: "People with the audience page open",
              })}
            >
              <Icon name="users" /> {counts.connected} {t({ it: "connessi", en: "connected" })}
            </span>
          )}
        </span>
      </div>
      {/* The running presentation: its leaderboard fills the gaps between activities. */}
      {stage.presentation && (
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-slate-200/70 pt-2 lg:border-0 lg:border-l lg:pt-0 lg:pl-4">
          <span className="text-slate-500">
            {t({ it: "Presentazione in corso:", en: "Running presentation:" })}
          </span>
          <Link
            href={`/groups/${stage.presentation.id}`}
            className="max-w-56 truncate font-medium text-pn hover:underline"
            title={t({
              it: "Tra un'attività e l'altra il pubblico vede la sua classifica",
              en: "Between activities the audience sees its leaderboard",
            })}
          >
            {stage.presentation.title}
          </Link>
          <Button
            variant="ghost"
            onClick={() => void controlPresentation(null)}
            title={t({
              it: "Termina la presentazione: il pubblico non vede più la sua classifica",
              en: "End the presentation: the audience no longer sees its leaderboard",
            })}
          >
            {t({ it: "Termina", en: "End" })}
          </Button>
        </div>
      )}
      {/* What the presenter can do about it. */}
      {(stage.presentation || stage.activity || leaderboardError) && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200/70 pt-2 lg:ml-auto lg:border-0 lg:pt-0">
          {/* The leaderboard is the running presentation's: without one there is nothing to show. */}
          {stage.presentation && (
            <SwitchButton
              checked={stage.showLeaderboard}
              busy={savingLeaderboard}
              disabled={savingLeaderboard}
              onClick={() => void toggleLeaderboard()}
              title={t({
                it: "Mostra o nasconde la classifica al pubblico. I punti continuano a essere calcolati.",
                en: "Shows or hides the leaderboard to the audience. Points are still counted.",
              })}
            >
              {t({ it: "Mostra classifica", en: "Show leaderboard" })}
            </SwitchButton>
          )}
          {leaderboardError && (
            <span role="alert" className="text-xs text-rose-600">
              {leaderboardError}
            </span>
          )}
          {stage.activity && (
            <>
              {open ? (
                <Button onClick={() => void controlStage("close")}>
                  <Icon name="lock" /> {t({ it: "Chiudi risposte", en: "Close answers" })}
                </Button>
              ) : (
                <Button variant="success" onClick={() => void controlStage("open")}>
                  <Icon name="play" /> {t({ it: "Apri risposte", en: "Open answers" })}
                </Button>
              )}
              <Button
                variant="ghost"
                className="px-2.5"
                title={t({ it: "Cancella risposte e punti", en: "Delete its answers and points" })}
                aria-label={t({
                  it: "Azzera le risposte di ciò che è sul palco",
                  en: "Reset the answers of what is on stage",
                })}
                onClick={() => stage.activity && void resetActivity(stage.activity)}
              >
                <Icon name="rotate-ccw" />
              </Button>
              <Button variant="ghost" onClick={() => void controlStage("clear")}>
                {t({ it: "Svuota palco", en: "Clear stage" })}
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
