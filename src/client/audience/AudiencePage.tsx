import { type ReactNode, useEffect, useRef, useState } from "react"
import { StringLights, WinterBackdrop } from "../../activities/secret-santa/decorations.tsx"
import { SecretSantaTeasers, useSecretSantas } from "../../activities/secret-santa/ui.tsx"
import { activityUIs } from "../../activities/ui-registry.ts"
import { api, loginUrl, logout, type Me, useEventStream, useMe } from "../api.ts"
import { CountsToLeaderboard, Leaderboard, type LeaderboardView, MyPlace } from "../audience-ui.tsx"
import { Backdrop, Orbit, Wordmark } from "../brand.tsx"
import { Icon } from "../icons.tsx"
import { cx } from "../ui.tsx"
import { ActivityCards, activityName, type ShownActivity } from "./ActivityCards.tsx"

interface AudienceStage {
  status: "open" | "closed"
  changedAt: number
  activity: ShownActivity["activity"] | null
  myResponse: unknown
  outcome: ShownActivity["outcome"]
  /** The running presentation's points, if one is running. */
  leaderboard: LeaderboardView | null
  /** What else this person can answer right now, open alongside the stage. */
  board: Omit<ShownActivity, "live">[]
}

/** How often an open page asks whether the admins switched Christmas mode on or off. */
const THEME_RECHECK_MS = 60_000

/**
 * Whether the admins switched the audience page to Christmas mode ("Modalità Natale"). Asked on
 * load and every minute, so phones that stay open follow the switch without a reload.
 */
function useChristmas() {
  const [christmas, setChristmas] = useState(false)
  useEffect(() => {
    let cancelled = false
    const check = () => {
      api<{ christmas: boolean }>("/api/theme")
        .then((theme) => !cancelled && setChristmas(theme.christmas))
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
  return christmas
}

/**
 * Christmas mode's backdrop, in place of the usual shapes: the winter sky of the Secret Santa page
 * with its garland, snow, hills and sleigh. Fixed behind everything, never scrolls nor takes taps;
 * under reduced motion the snow and sleigh are gone and the rest holds still (see styles.css).
 */
function ChristmasScene() {
  return (
    <WinterBackdrop>
      {/* Only where the screen is tall enough to give the garland its own strip above the header. */}
      <div className="absolute inset-x-0 top-[env(safe-area-inset-top)] hidden tall:block">
        <StringLights />
      </div>
    </WinterBackdrop>
  )
}

export function AudiencePage() {
  const me = useMe()
  const user = me.data?.user
  const christmas = useChristmas()

  let content: ReactNode
  if (me.loading && !me.data) content = <Spinner />
  else if (!user) content = <SignIn />
  else content = <SignedIn me={user} christmas={christmas} />

  return (
    <div className="relative flex min-h-dvh flex-col text-slate-950">
      {christmas ? <ChristmasScene /> : <Backdrop />}
      <header
        className={cx(
          "relative z-10 flex items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 tall:pb-3 sm:px-5",
          christmas
            ? "tall:pt-[calc(env(safe-area-inset-top)+2.5rem)]"
            : "tall:pt-[max(1.25rem,env(safe-area-inset-top))]",
        )}
      >
        {/* On the narrowest phones "Live" makes room for the menu. */}
        <Wordmark suffix="Live" className="shrink-0 max-[22.5rem]:[&>.kicker]:hidden" />
        {user && <UserMenu user={user} />}
      </header>
      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {/* In Christmas mode a frosted panel sits behind the content, reaching into the padding
            around it: text never lies on trees or snow, and the layout does not move by a pixel. */}
        <div className="relative">
          {christmas && (
            <div
              aria-hidden
              className="absolute -inset-x-3 -inset-y-3 -z-10 rounded-[28px] border-[1.5px] border-white bg-white/80 shadow-[0_30px_60px_-36px_rgb(17_86_174/0.45)] backdrop-blur-sm"
            />
          )}
          {content}
        </div>
      </main>
    </div>
  )
}

/**
 * Secret Santa runs off stage, for days: while one is visible its card takes the place of the idle
 * screen and, for people who are not Soci, of the Soci-only lock. Above a live activity it shrinks to
 * one line, so the activity still fits one phone screen.
 */
function SignedIn({ me, christmas }: { me: Me; christmas: boolean }) {
  const santas = useSecretSantas()
  const santa = Boolean(santas?.length)
  const [playing, setPlaying] = useState(false)
  // Same tree with or without a Secret Santa, so the live feed is not reconnected once they load.
  return (
    <div className={playing ? "space-y-3" : "space-y-6 tall:space-y-8"}>
      {santas && santa && <SecretSantaTeasers santas={santas} compact={playing} />}
      <Live me={me} santa={santa} christmas={christmas} onPlaying={setPlaying} />
    </div>
  )
}

function Live({
  me,
  santa = false,
  christmas = false,
  onPlaying,
}: {
  me: Me
  santa?: boolean
  christmas?: boolean
  /** Whether an activity this person can answer is on screen. */
  onPlaying?: (playing: boolean) => void
}) {
  const [stage, setStage] = useState<AudienceStage | null>(null)
  // With several things to answer, the one opened from its card.
  const [selected, setSelected] = useState<string | null>(null)
  const connected = useEventStream("/api/audience/events", {
    stage: (data: AudienceStage) => setStage(data),
  })

  const stageUI = stage?.activity && activityUIs[stage.activity.type]
  const locked = Boolean(stage?.activity?.membersOnly && !me.canParticipate && !me.isAdmin)
  const items: ShownActivity[] = stage
    ? [
        ...(stage.activity && stageUI && !locked
          ? [
              {
                activity: stage.activity,
                status: stage.status,
                myResponse: stage.myResponse,
                outcome: stage.outcome,
                live: true,
              },
            ]
          : []),
        ...stage.board
          .filter((item) => activityUIs[item.activity.type])
          .map((item) => ({ ...item, live: false })),
      ]
    : []
  const only = items.length === 1 ? items[0] : undefined
  const shown = items.find((item) => item.activity.id === selected) ?? only

  // The one thing to answer stays open when a second one arrives: no lost typing.
  const onlyId = only?.activity.id
  useEffect(() => {
    if (onlyId) setSelected(onlyId)
  }, [onlyId])

  // Whatever the presenter puts on stage comes to the front, even from the list of cards.
  const stageId = stage?.activity?.id ?? null
  const seenStage = useRef<string | null>(null)
  useEffect(() => {
    if (stageId && stageId !== seenStage.current) setSelected(stageId)
    seenStage.current = stageId
  }, [stageId])

  const playing = Boolean(shown)
  useEffect(() => onPlaying?.(playing), [onPlaying, playing])

  if (!stage) return <Spinner />

  if (shown) {
    return (
      <ActivityView
        key={shown.activity.id}
        me={me}
        shown={shown}
        connected={connected}
        leaderboard={stage.leaderboard}
        onBack={items.length > 1 ? () => setSelected(null) : undefined}
        onSaved={setStage}
      />
    )
  }

  if (items.length > 1) {
    return (
      <div className="space-y-6">
        <div className="flex justify-end">
          <ConnectionDot connected={connected} />
        </div>
        <ActivityCards items={items} christmas={christmas} onOpen={setSelected} />
        {stage.leaderboard && <Leaderboard board={stage.leaderboard} />}
      </div>
    )
  }

  if (stage.activity && stageUI && locked) {
    if (santa) return stage.leaderboard ? <Leaderboard board={stage.leaderboard} /> : null
    return (
      <div key={stage.activity.id} className="space-y-10">
        <SociOnly />
        {stage.leaderboard && <Leaderboard board={stage.leaderboard} />}
      </div>
    )
  }

  if (santa) return stage.leaderboard ? <Leaderboard board={stage.leaderboard} /> : null
  return (
    <div className="space-y-10">
      <Centered
        emblem
        kicker={stage.leaderboard ? "Between games" : "You're in"}
        title={stage.leaderboard ? "Catch your breath" : "Nothing to answer right now"}
        text="Keep this page open: questions show up here as soon as the presenter asks them."
        footer={<ConnectionDot connected={connected} />}
      />
      {stage.leaderboard && <Leaderboard board={stage.leaderboard} />}
    </div>
  )
}

/** One activity, answered right here; `onBack` returns to the cards when there are several. */
function ActivityView({
  me,
  shown,
  connected,
  leaderboard,
  onBack,
  onSaved,
}: {
  me: Me
  shown: ShownActivity
  connected: boolean
  leaderboard: LeaderboardView | null
  onBack?: () => void
  onSaved: (stage: AudienceStage) => void
}) {
  const [error, setError] = useState<string | null>(null)
  const ui = activityUIs[shown.activity.type]
  if (!ui) return null
  const open = shown.status === "open"
  const submit = async (response: unknown) => {
    try {
      const saved = await api<{ response: unknown; stage: AudienceStage }>("/api/audience/respond", {
        body: { activityId: shown.activity.id, response },
      })
      onSaved(saved.stage)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong")
      throw e
    }
  }

  return (
    <div className="animate-pop-in space-y-3 tall:space-y-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex max-w-full items-center gap-1.5 rounded-full py-1 pr-3 text-sm font-medium text-pn"
        >
          <Icon name="arrow-left" className="size-4 shrink-0" />
          <span className="truncate">All activities</span>
        </button>
      )}
      <div className="flex items-center justify-between gap-3">
        <StatusPill open={open} />
        {onBack && !shown.live && (
          <span className="min-w-0 truncate text-xs font-medium text-slate-500">{activityName(shown)}</span>
        )}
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
        />
      </CountsToLeaderboard.Provider>
      {/* Once answers are locked the activity itself explains why (too slow, closed…). */}
      {error && open && (
        <p className="rounded-2xl border-[1.5px] border-rose-200 bg-rose-50/80 px-4 py-3 text-center text-sm text-rose-700">
          {error}
        </p>
      )}
      {!open && leaderboard && <MyPlace board={leaderboard} className="glass animate-pop-in px-5 py-3" />}
    </div>
  )
}

function SignIn() {
  return (
    <Centered
      emblem
      kicker="Live questions"
      title={
        <>
          Join the <span className="text-gradient">presentation</span>
        </>
      }
      text="Sign in with your PoliNetwork account to vote, answer and play along."
      footer={
        <a
          href={loginUrl("/")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-pn px-6 py-4 font-headline text-lg font-medium text-white shadow-[0_16px_32px_-16px_rgb(17_86_174/0.8)] transition hover:bg-pn-deep active:scale-[0.98]"
        >
          Sign in with PoliNetwork
          <Icon name="arrow-right" className="size-5" />
        </a>
      }
    />
  )
}

/** What people who are not Soci see while a members-only activity is on stage. */
function SociOnly() {
  return (
    <Centered
      icon="lock"
      kicker="Soci only"
      title="This one is for Soci"
      text="Only PoliNetwork members (Soci) can answer this one. Keep this page open: the next game may be open to everyone. If you are a Socio, sign out and in again."
      footer={
        <button
          type="button"
          onClick={() => void logout()}
          className="text-sm font-medium text-pn underline underline-offset-4"
        >
          Sign out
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
        title={`Signed in as ${user.name}. Sign out`}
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
  icon,
  kicker,
  title,
  text,
  footer,
}: {
  /** The logo in its glass rings, for the screens people look at the longest. */
  emblem?: boolean
  icon?: "lock"
  kicker: string
  title: ReactNode
  text: string
  footer?: ReactNode
}) {
  return (
    <div className="animate-pop-in text-center">
      {emblem && <Orbit className="mx-auto mb-10 w-52" />}
      {icon && (
        <div className="glass mx-auto mb-6 flex size-16 items-center justify-center rounded-full! text-3xl text-sky-700">
          <Icon name={icon} />
        </div>
      )}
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

function StatusPill({ open }: { open: boolean }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase",
        open
          ? "bg-emerald-600 text-white"
          : "bg-white/70 text-slate-600 ring-[1.5px] ring-slate-300 ring-inset",
      )}
    >
      {open ? (
        <span className="relative flex size-2">
          <span className="absolute inset-0 motion-safe:animate-ping rounded-full bg-white/80" />
          <span className="relative size-2 rounded-full bg-white" />
        </span>
      ) : (
        <Icon name="lock" className="size-3.5" />
      )}
      {open ? "Live" : "Closed"}
    </span>
  )
}

function ConnectionDot({ connected }: { connected: boolean }) {
  return connected ? null : (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
      <span className="size-1.5 motion-safe:animate-pulse rounded-full bg-amber-400" /> Reconnecting…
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
