import { Snowfall, StringLights, XMAS } from "../../activities/secret-santa/decorations.tsx"
import { activityUIs } from "../../activities/ui-registry.ts"
import { Icon, type IconName } from "../icons.tsx"
import { cx } from "../ui.tsx"

/** One activity this person can answer now: the one on stage, or one on the home board. */
export interface ShownActivity {
  activity: {
    id: string
    type: string
    /** The public name; null falls back to its question or prompt. */
    name: string | null
    config: unknown
    membersOnly: boolean
    countsToLeaderboard: boolean
  }
  status: "open" | "closed"
  myResponse: unknown
  outcome: { draw: object; youWon: boolean; points: number | null } | null
  /** On stage, where the presenter is talking about it right now. */
  live: boolean
}

const TYPE_ICONS: Record<string, IconName> = {
  poll: "list",
  "word-cloud": "cloud",
  wheel: "shuffle",
  "number-lottery": "target",
  "number-estimate": "target",
  "memory-quiz": "lightbulb",
  "purchase-interest": "cart",
}

/** What the card calls it: its public name, else its question or prompt, else its type. */
export function activityName(shown: ShownActivity): string {
  const config = (shown.activity.config ?? {}) as { question?: unknown; prompt?: unknown }
  for (const candidate of [shown.activity.name, config.question, config.prompt]) {
    if (typeof candidate === "string" && candidate.trim()) return candidate.trim()
  }
  return activityUIs[shown.activity.type]?.definition.label ?? "Activity"
}

function statusText(shown: ShownActivity): string {
  if (shown.status === "open")
    return shown.myResponse === null ? "Open: tap to answer" : "Answered: you can still change it"
  return shown.outcome ? "Closed: see how it went" : "Answers are closed"
}

/** The activities this person can answer, as cards: tapping one opens it. */
export function ActivityCards({
  items,
  christmas,
  onOpen,
}: {
  items: ShownActivity[]
  christmas: boolean
  onOpen: (id: string) => void
}) {
  return (
    <div className="space-y-4">
      <p className="kicker text-center">{items.length} activities for you</p>
      {items.map((shown) =>
        christmas ? (
          <ChristmasCard key={shown.activity.id} shown={shown} onOpen={onOpen} />
        ) : (
          <PlainCard key={shown.activity.id} shown={shown} onOpen={onOpen} />
        ),
      )}
    </div>
  )
}

function PlainCard({ shown, onOpen }: { shown: ShownActivity; onOpen: (id: string) => void }) {
  const label = activityUIs[shown.activity.type]?.definition.label ?? shown.activity.type
  return (
    <button
      type="button"
      onClick={() => onOpen(shown.activity.id)}
      className="glass animate-pop-in group flex w-full items-center gap-4 px-5 py-4 text-left transition active:scale-[0.98]"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/80 text-xl text-pn ring-[1.5px] ring-white">
        <Icon name={TYPE_ICONS[shown.activity.type] ?? "radio"} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="kicker">{label}</span>
          <Badges shown={shown} />
        </span>
        <span className="mt-1 block font-headline text-lg leading-snug font-medium text-balance text-slate-800">
          {activityName(shown)}
        </span>
        <span className="mt-0.5 block text-sm text-slate-600">{statusText(shown)}</span>
      </span>
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pn text-white transition-transform duration-200 ease-out group-hover:translate-x-1"
      >
        <Icon name="arrow-right" className="size-5" />
      </span>
    </button>
  )
}

/** As the Secret Santa card: garland, snow, frosted white. */
function ChristmasCard({ shown, onOpen }: { shown: ShownActivity; onOpen: (id: string) => void }) {
  const label = activityUIs[shown.activity.type]?.definition.label ?? shown.activity.type
  return (
    <button
      type="button"
      onClick={() => onOpen(shown.activity.id)}
      className="animate-pop-in group relative block w-full overflow-hidden rounded-[20px] border-[1.5px] border-white bg-white px-5 pt-12 pb-5 text-left shadow-[0_30px_60px_-36px_rgb(17_86_174/0.45)] transition active:scale-[0.98]"
      style={{ color: XMAS.navy }}
    >
      <StringLights className="absolute inset-x-0 top-0" />
      <Snowfall fixed={false} />
      <span className="relative flex items-center gap-4">
        <span
          className="flex size-14 shrink-0 items-center justify-center rounded-full text-2xl"
          style={{ background: XMAS.ice, color: XMAS.blue, boxShadow: `inset 0 0 0 1.5px ${XMAS.frost}` }}
        >
          <Icon name={TYPE_ICONS[shown.activity.type] ?? "radio"} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="text-xs font-semibold tracking-[0.25em] uppercase" style={{ color: XMAS.blue }}>
              {label}
            </span>
            <Badges shown={shown} />
          </span>
          <span className="block text-xl font-semibold tracking-tight text-balance">
            {activityName(shown)}
          </span>
          <span className="mt-1 block text-sm" style={{ color: XMAS.muted }}>
            {statusText(shown)}
          </span>
        </span>
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-200 ease-out group-hover:translate-x-1"
          style={{ background: XMAS.blue }}
        >
          <Icon name="arrow-right" className="size-5" />
        </span>
      </span>
    </button>
  )
}

function Badges({ shown }: { shown: ShownActivity }) {
  if (shown.live)
    return (
      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.12em] text-white uppercase">
        On stage
      </span>
    )
  if (shown.status === "closed")
    return (
      <span
        className={cx(
          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.12em] uppercase",
          "bg-white/70 text-slate-600 ring-[1px] ring-slate-300 ring-inset",
        )}
      >
        <Icon name="lock" className="size-3" /> Closed
      </span>
    )
  return null
}
