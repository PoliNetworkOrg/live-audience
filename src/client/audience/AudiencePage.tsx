import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import { SecretSantaTeasers, useSecretSantas } from "../../activities/secret-santa/ui.tsx"
import { activityUIs } from "../../activities/ui-registry.ts"
import type { ThemeId } from "../../shared/themes.ts"
import { typeLabel } from "../admin/activity-types.ts"
import { ApiError, api, loginUrl, logout, type Me, useEventStream, useMe } from "../api.ts"
import { CountsToLeaderboard, Leaderboard, type LeaderboardView, MyPlace } from "../audience-ui.tsx"
import { Backdrop, Orbit, Wordmark } from "../brand.tsx"
import { Icon } from "../icons.tsx"
import { AudienceLook, type Look, useLook, useThemeLook } from "../themes/index.ts"
import { cx } from "../ui.tsx"
import { activityName, type ShownActivity } from "./shown.ts"
import { LockedArt, WaitingArt } from "./waiting.tsx"

/** What is on one of the stages this person sees. */
interface StageItem extends ShownActivity {
  /** The stage's id: its name stays with the admins. */
  stage: string
  changedAt: number
  /** Reserved to Soci, and this person is not one: they see why, not the activity. */
  locked: boolean
}

/** Everything this person sees, first the stage that comes first. */
interface AudienceView {
  stages: StageItem[]
  /** The running presentation's points, if one is running and shown. */
  leaderboard: LeaderboardView | null
}

/** How often an open page asks which theme the admins picked. */
const THEME_RECHECK_MS = 60_000

/** Today's wish ("Buon Natale!") on a feast day, null on the others: the waiting screen shows it. */
const Greeting = createContext<string | null>(null)

/**
 * The theme the admins picked (Admin → Impostazioni; see `src/shared/themes.ts`), and today's wish.
 * Asked on load and every minute, so phones that stay open follow the switch without a reload.
 * Each theme's scene, colours and pictures are in `src/client/themes/` (themes not drawn yet
 * look like the default).
 */
function useTheme() {
  const [today, setToday] = useState<{ theme: ThemeId; greeting: string | null }>({
    theme: "default",
    greeting: null,
  })
  useEffect(() => {
    let cancelled = false
    const check = () => {
      api<{ theme: ThemeId; greeting?: string | null }>("/api/theme")
        // An older server has no wishes.
        .then((answer) => !cancelled && setToday({ theme: answer.theme, greeting: answer.greeting ?? null }))
        // Offline or restarting: keep the current look and ask again next time.
        .catch(() => {})
    }
    check()
    const timer = setInterval(check, THEME_RECHECK_MS)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])
  return today
}

/**
 * The white of the cards over a scene: nearly opaque over a dark one, where the scene would show
 * through, and then not blurred either (it would cost frames over a moving scene, for nothing).
 */
export function cardBackground(look: Look): CSSProperties {
  return (look.night ? { "--card-bg": "rgb(255 255 255 / 0.97)", "--card-blur": "0px" } : {}) as CSSProperties
}

export function AudiencePage() {
  const me = useMe()
  const user = me.data?.user
  const { theme, greeting } = useTheme()
  const look = useThemeLook(theme)
  const { Scene } = look
  const carded = look.cards

  let content: ReactNode
  if (me.loading && !me.data) content = <Spinner />
  else if (!user) content = <SignIn />
  else content = <SignedIn me={user} carded={carded} />

  return (
    <AudienceLook.Provider value={look}>
      <Greeting.Provider value={greeting}>
        <div className="relative flex min-h-dvh flex-col text-slate-950" style={cardBackground(look)}>
          {Scene ? <Scene /> : <Backdrop />}
          <header
            className={cx(
              "relative z-10 flex items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 tall:pb-3 sm:px-5",
              look.strip
                ? "tall:pt-[calc(env(safe-area-inset-top)+2.5rem)]"
                : "tall:pt-[max(1.25rem,env(safe-area-inset-top))]",
            )}
          >
            {/* On the narrowest phones "Live" makes room for the menu. Over a dark scene, on a light pill. */}
            <Wordmark
              suffix="Live"
              className={cx(
                "shrink-0 max-[22.5rem]:[&>.kicker]:hidden",
                look.night && "rounded-full bg-white/90 py-1.5 pr-4 pl-2 shadow-sm",
              )}
            />
            {user && (
              <div className={cx("min-w-0", look.night && "rounded-full bg-white/90 px-1 py-0.5 shadow-sm")}>
                <UserMenu user={user} />
              </div>
            )}
          </header>
          <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {/* Signed-in content has separate cards; sign-in keeps its own frosted backdrop. */}
            <div className="relative">
              {carded && !user && (
                <div
                  aria-hidden
                  className="absolute -inset-x-3 -inset-y-3 -z-10 rounded-[28px] border-[1.5px] border-white bg-(--card-bg) shadow-[0_30px_60px_-36px_rgb(17_86_174/0.45)] backdrop-blur-(--card-blur)"
                />
              )}
              {content}
            </div>
          </main>
        </div>
      </Greeting.Provider>
    </AudienceLook.Provider>
  )
}

/** Secret Santa keeps its full invitation above the activities, including while answering. */
function SignedIn({ me, carded }: { me: Me; carded: boolean }) {
  const santas = useSecretSantas()
  const santa = Boolean(santas?.length)
  return (
    <div className="space-y-6 tall:space-y-8">
      {santas && santa && <SecretSantaTeasers santas={santas} />}
      <Live me={me} santa={santa} carded={carded} />
    </div>
  )
}

function Live({ me, santa = false, carded = false }: { me: Me; santa?: boolean; carded?: boolean }) {
  const [view, setView] = useState<AudienceView | null>(null)
  // The stage picked from the "Anche per te" row; the first one otherwise.
  const [selected, setSelected] = useState<string | null>(null)
  const connected = useEventStream("/api/audience/events", {
    stage: (data: AudienceView) => setView(data),
    // Live results between stage updates: the word cloud filling up, people joining the wheel.
    results: ({ activityId, results }: { activityId: string; results: unknown }) =>
      setView((current) =>
        current
          ? {
              ...current,
              stages: current.stages.map((item) =>
                item.activity.id === activityId && !item.locked ? { ...item, results } : item,
              ),
            }
          : current,
      ),
  })

  const items = (view?.stages ?? []).filter((item) => activityUIs[item.activity.type])
  const first = items[0]
  const shown = items.find((item) => item.stage === selected) ?? first

  // Something new on the first stage comes to the front, even over another one picked before.
  const firstKey = first ? `${first.stage}:${first.activity.id}` : null
  const seenFirst = useRef<string | null>(null)
  useEffect(() => {
    if (firstKey && firstKey !== seenFirst.current) setSelected(null)
    seenFirst.current = firstKey
  }, [firstKey])

  if (!view) return <Spinner />
  const leaderboard = view.leaderboard
  const others = items.filter((item) => item !== shown)
  const row = others.length > 0 && (
    <AlsoForYou items={others} carded={carded} onPick={(item) => setSelected(item.stage)} />
  )

  if (shown && !shown.locked) {
    return (
      <div className="space-y-5">
        <ActivityView
          key={shown.activity.id}
          me={me}
          shown={shown}
          connected={connected}
          leaderboard={leaderboard}
          carded={carded}
          onSaved={setView}
        />
        {row}
      </div>
    )
  }

  if (shown?.locked && !santa) {
    return (
      <div className="space-y-5">
        <div
          key={shown.activity.id}
          className={cx(
            "space-y-10",
            carded &&
              "rounded-[24px] border border-white bg-(--card-bg) p-6 shadow-[0_20px_50px_-30px_rgb(17_86_174/0.35)]",
          )}
        >
          <SociOnly />
          {leaderboard && <Leaderboard board={leaderboard} />}
        </div>
        {row}
      </div>
    )
  }

  if (santa)
    return (
      <div className="space-y-5">
        {leaderboard && <Leaderboard board={leaderboard} />}
        {row}
      </div>
    )
  return (
    <div
      className={cx(
        "space-y-10",
        carded &&
          "rounded-[24px] border border-white bg-(--card-bg) p-6 shadow-[0_20px_50px_-30px_rgb(17_86_174/0.35)]",
      )}
    >
      <Waiting between={Boolean(leaderboard)} footer={<ConnectionDot connected={connected} />} />
      {leaderboard && <Leaderboard board={leaderboard} />}
    </div>
  )
}

/** The other stages this person sees, one tap away: small chips, never a wall of cards. */
function AlsoForYou({
  items,
  carded,
  onPick,
}: {
  items: StageItem[]
  carded: boolean
  onPick: (item: StageItem) => void
}) {
  return (
    <nav
      aria-label="Anche per te"
      className={cx(
        "flex flex-wrap items-center gap-2",
        carded && "rounded-[20px] border border-white bg-(--card-bg) px-4 py-3",
      )}
    >
      <span className="kicker mr-1">Anche per te</span>
      {items.map((item) => {
        const open = item.status === "open" && !item.locked
        return (
          <button
            key={item.stage}
            type="button"
            onClick={() => onPick(item)}
            className="glass flex max-w-full min-w-0 items-center gap-2 rounded-full! px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-white active:scale-[0.98]"
          >
            <span
              aria-hidden
              className={cx("size-2 shrink-0 rounded-full", open ? "bg-emerald-500" : "bg-slate-300")}
            />
            <span className="truncate">{activityName(item)}</span>
            <span className="sr-only">{open ? "(aperta)" : "(chiusa)"}</span>
          </button>
        )
      })}
    </nav>
  )
}

/** One activity, answered right here. */
export function ActivityView({
  me,
  shown,
  connected,
  leaderboard,
  carded,
  onSaved,
}: {
  me: Me
  shown: ShownActivity
  connected: boolean
  leaderboard: LeaderboardView | null
  carded: boolean
  onSaved: (view: AudienceView) => void
}) {
  const [error, setError] = useState<string | null>(null)
  const ui = activityUIs[shown.activity.type]
  if (!ui) return null
  const open = shown.status === "open"
  const submit = async (response: unknown) => {
    try {
      const saved = await api<{ response: unknown; stage: AudienceView }>("/api/audience/respond", {
        body: { activityId: shown.activity.id, response },
      })
      onSaved(saved.stage)
      setError(null)
    } catch (e) {
      setError(answerError(e))
      throw e
    }
  }

  return (
    <section
      aria-label={typeLabel(shown.activity.type, "it", "Attività")}
      className={cx(
        "animate-pop-in space-y-4",
        carded &&
          "rounded-[24px] border-[1.5px] border-white bg-(--card-bg) p-5 shadow-[0_20px_50px_-30px_rgb(17_86_174/0.35)] backdrop-blur-(--card-blur) sm:p-6",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          {carded && <span className="kicker">{typeLabel(shown.activity.type, "it", "Attività")}</span>}
          <StatusPill open={open} carded={carded} />
        </div>
        <ConnectionDot connected={connected} />
      </div>
      <CountsToLeaderboard.Provider value={shown.activity.countsToLeaderboard}>
        <ui.Audience
          config={shown.activity.config}
          me={me}
          outcome={shown.outcome}
          response={shown.myResponse}
          open={open}
          submit={submit}
          live={shown.results ?? null}
        />
      </CountsToLeaderboard.Provider>
      {/* Once answers are locked the activity itself explains why (too slow, closed…). */}
      {error && open && (
        <p className="rounded-2xl border-[1.5px] border-rose-200 bg-rose-50/80 px-4 py-3 text-center text-sm text-rose-700">
          {error}
        </p>
      )}
      {!open && leaderboard && <MyPlace board={leaderboard} className="glass animate-pop-in px-5 py-3" />}
    </section>
  )
}

/**
 * Why an answer was refused, in Italian: the server's messages are in English for the admin and the
 * API key, so the phone picks its own words from the status.
 */
export function answerError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 400) return "Risposta non valida: controllala e riprova."
    if (error.status === 401) return "La sessione è scaduta: ricarica la pagina e accedi di nuovo."
    if (error.status === 403) return "Questa attività è riservata ai Soci."
    if (error.status === 409) return "Le risposte non sono aperte in questo momento."
  }
  return "Qualcosa è andato storto. Riprova."
}

function SignIn() {
  return (
    <Centered
      emblem
      kicker="Domande dal vivo"
      title={
        <>
          Partecipa alla <span className="text-gradient">presentazione</span>
        </>
      }
      text="Accedi con il tuo account PoliNetwork per votare, rispondere e giocare."
      footer={
        <a
          href={loginUrl("/")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-pn px-6 py-4 font-headline text-lg font-medium text-white shadow-[0_16px_32px_-16px_rgb(17_86_174/0.8)] transition hover:bg-pn-deep active:scale-[0.98]"
        >
          Accedi con PoliNetwork
          <Icon name="arrow-right" className="size-5" />
        </a>
      }
    />
  )
}

/** Nothing to answer: between games (when the leaderboard shows) or before the first. */
/** On a feast day the title is the day's wish, in the theme's ink. */
export function Waiting({ between, footer }: { between: boolean; footer?: ReactNode }) {
  const greeting = useContext(Greeting)
  const look = useLook()
  return (
    <Centered
      art={<WaitingArt />}
      kicker={between ? "Tra un gioco e l'altro" : "Ci sei"}
      title={
        greeting ? (
          <span style={{ color: look.colors.ink }}>{greeting}</span>
        ) : between ? (
          "Riprendi fiato"
        ) : (
          "Per ora niente a cui rispondere"
        )
      }
      text="Tieni aperta questa pagina: le domande compaiono qui appena vengono poste."
      footer={footer}
    />
  )
}

/** What people who are not Soci see while a members-only activity is on stage. */
export function SociOnly() {
  return (
    <Centered
      art={<LockedArt />}
      kicker="Solo Soci"
      title="Questa è per i Soci"
      text="A questa possono rispondere solo i Soci di PoliNetwork. Tieni aperta la pagina: il prossimo gioco potrebbe essere aperto a tutti. Se sei Socio, esci e rientra."
      footer={
        <button
          type="button"
          onClick={() => void logout()}
          className="text-sm font-medium text-pn underline underline-offset-4"
        >
          Esci
        </button>
      }
    />
  )
}

/** Fits a phone next to the wordmark: the name gives way first, and admins only see their picture there. */
function UserMenu({ user }: { user: Me }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-sm sm:gap-2.5">
      {user.isAdmin && (
        <a
          href="/admin"
          className="shrink-0 rounded-full px-2 py-1.5 font-medium text-pn hover:bg-white/70 sm:px-3"
        >
          Admin
        </a>
      )}
      <button
        type="button"
        onClick={() => void logout()}
        className={cx(
          "glass flex min-w-9 items-center gap-2 rounded-full! py-1 pl-1 text-slate-700 hover:bg-white/80",
          user.isAdmin ? "pr-1 sm:pr-3" : "pr-3",
        )}
        title={`Connesso come ${user.name}. Tocca per uscire`}
      >
        {user.picture ? (
          <img src={user.picture} alt="" className="size-7 shrink-0 rounded-full" />
        ) : (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-pn font-display text-xs font-semibold text-white">
            {user.name.slice(0, 1)}
          </span>
        )}
        <span className={cx("max-w-32 min-w-0 truncate font-medium", user.isAdmin && "max-sm:hidden")}>
          {user.name.split(" ")[0]}
        </span>
      </button>
    </div>
  )
}

function Centered({
  emblem,
  art,
  kicker,
  title,
  text,
  footer,
}: {
  /** The logo in its glass rings, for the screens people look at the longest. */
  emblem?: boolean
  /** A picture in place of the emblem. */
  art?: ReactNode
  kicker: string
  title: ReactNode
  text: string
  footer?: ReactNode
}) {
  return (
    <div className="animate-pop-in text-center">
      {emblem && <Orbit className="mx-auto mb-10 w-52" />}
      {art}
      <p className="kicker mb-3">{kicker}</p>
      <h1 className="font-display text-[2.375rem] leading-[1.08] font-medium tracking-tight text-balance text-slate-800">
        {title}
      </h1>
      <div className="mx-auto mt-6 h-1 w-14 rounded-full bg-gradient-to-r from-sky-300 to-blue-400" />
      <p className="mt-6 font-headline text-pretty text-slate-600">{text}</p>
      {footer && <div className="pt-8">{footer}</div>}
    </div>
  )
}

function StatusPill({ open, carded }: { open: boolean; carded: boolean }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase",
        open
          ? carded
            ? "bg-sky-100 text-pn"
            : "bg-emerald-600 text-white"
          : "bg-white/70 text-slate-600 ring-[1.5px] ring-slate-300 ring-inset",
      )}
    >
      {open ? (
        <span className="relative flex size-2">
          <span
            className={cx(
              "absolute inset-0 motion-safe:animate-ping rounded-full",
              carded ? "bg-pn/30" : "bg-white/80",
            )}
          />
          <span className={cx("relative size-2 rounded-full", carded ? "bg-pn" : "bg-white")} />
        </span>
      ) : (
        <Icon name="lock" className="size-3.5" />
      )}
      {open ? (carded ? "Aperta" : "Live") : "Chiusa"}
    </span>
  )
}

function ConnectionDot({ connected }: { connected: boolean }) {
  return connected ? null : (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
      <span className="size-1.5 motion-safe:animate-pulse rounded-full bg-amber-400" /> Riconnessione…
    </span>
  )
}

function Spinner() {
  return (
    <div className="flex justify-center">
      <span className="size-8 motion-safe:animate-spin rounded-full border-2 border-white border-t-blue-400" />
    </div>
  )
}
