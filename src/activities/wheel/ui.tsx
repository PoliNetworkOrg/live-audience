import { useEffect, useRef, useState } from "react"
import {
  Hint,
  Question,
  Saved,
  ShownAs,
  SubmitButton,
  useReducedMotion,
  useRevealing,
  Verdict,
} from "../../client/audience-ui.tsx"
import { useT } from "../../client/i18n.tsx"
import { Hub, Motif, mix, Pin, sphere } from "../../client/themes/art.tsx"
import { useLook } from "../../client/themes/index.ts"
import { cx, Field, Textarea } from "../../client/ui.tsx"
import { type AudienceOutcome, defineActivityUI } from "../ui-types.ts"
import {
  type WheelAudienceResults,
  type WheelConfig,
  type WheelResponse,
  type WheelResults,
  wheel,
} from "./definition.ts"

function Editor({ config, onChange }: { config: WheelConfig; onChange: (config: WheelConfig) => void }) {
  const t = useT()
  return (
    <Field
      label={t({ it: "Testo per il pubblico", en: "Text for the audience" })}
      hint={t({
        it: "Cosa si vince o perché partecipare: si legge sul telefono, sopra il pulsante per entrare nella ruota.",
        en: "What's to win or why to join: shown on phones, above the button to join the wheel.",
      })}
    >
      <Textarea
        value={config.prompt}
        placeholder={t({
          it: "Gira la ruota e vinci una felpa PoliNetwork!",
          en: "Spin the wheel and win a PoliNetwork hoodie!",
        })}
        onChange={(event) => onChange({ prompt: event.target.value })}
      />
    </Field>
  )
}

/** How long the phone's wheel spins before it stops on the winner. */
const SPIN_MS = 6500
/** One slow turn of the waiting wheel. */
const IDLE_TURN_MS = 40_000
/** Lights round the rim. */
const BULBS = 20

/** Where the pointer sits on circle of radius `r`, `degrees` clockwise from the top. */
function point(degrees: number, r = 100) {
  const radians = (degrees * Math.PI) / 180
  return `${(r * Math.sin(radians)).toFixed(3)} ${(-r * Math.cos(radians)).toFixed(3)}`
}

function shorten(name: string, max: number) {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name
}

/**
 * The wheel on the phone: the latest names to join turn slowly while entries are open; once the
 * server draws, it spins and stops with the winner under the pointer, as on the big screen.
 */
function PhoneWheel({
  names,
  winnerIndex,
  drawnAt,
  round,
  spinning,
  mine,
}: {
  names: string[]
  winnerIndex: number | null
  drawnAt: number | undefined
  /** How many spins came before this one without a reset: each spins on from the last. */
  round: number
  spinning: boolean
  mine: string | null
}) {
  const segments = names.length ? names : Array.from({ length: 8 }, () => "")
  const size = 360 / segments.length
  // Six turns, then the winner's segment under the pointer; a touch off its centre, as wheels do.
  // Each spin again adds six more turns, so it carries on from where the last one stopped.
  const jitter = drawnAt === undefined ? 0 : ((drawnAt % 1000) / 1000 - 0.5) * 0.6 * size
  const start = 360 * 6 * round
  const target = winnerIndex === null ? 0 : start + 360 * 6 - (winnerIndex + 0.5) * size + jitter
  const reduced = useReducedMotion()
  const wheelRef = useRef<SVGSVGElement>(null)
  // While people join it turns slowly, written straight to the element: when the draw comes, the
  // spin carries on from wherever it is, without a jump.
  const idle = winnerIndex === null && names.length > 0 && !reduced
  useEffect(() => {
    if (!idle) return
    let angle = 0
    let last = performance.now()
    let frame = requestAnimationFrame(function turn(now) {
      angle = (angle + ((now - last) * 360) / IDLE_TURN_MS) % 360
      last = now
      if (wheelRef.current) wheelRef.current.style.transform = `rotate(${angle}deg)`
      frame = requestAnimationFrame(turn)
    })
    return () => cancelAnimationFrame(frame)
  }, [idle])
  // A page opened mid-spin has nothing to turn from: one still frame first, then the spin.
  const [still, setStill] = useState(spinning)
  useEffect(() => {
    if (!still) return
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setStill(false))
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [still])
  const fontSize = segments.length <= 6 ? 11 : segments.length <= 10 ? 9 : 7.5
  const maxChars = segments.length <= 6 ? 14 : 12
  const look = useLook()
  const empty = [mix(look.colors.light, "white", 12), mix(look.colors.light, "white", 24)]
  return (
    <div className="relative mx-auto w-60 tall:w-68" aria-hidden>
      {/* The pointer, fixed at the top. */}
      <Pin
        look={look}
        className="absolute -top-4 left-1/2 z-10 w-8 -translate-x-1/2 drop-shadow-[0_3px_4px_rgb(0_0_0/0.3)]"
      />
      {/* The shadow stays on the wrapper: on the turning wheel it would swing round with it. */}
      <div className="rounded-full drop-shadow-[0_18px_30px_rgb(17_86_174/0.35)]">
        <svg
          ref={wheelRef}
          aria-hidden
          viewBox="-110 -110 220 220"
          className="block w-full"
          // No transform while idle: the loop above owns it then.
          style={
            winnerIndex === null
              ? undefined
              : {
                  transform: `rotate(${still ? start : target}deg)`,
                  transition:
                    spinning && !still ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.6, 0.08, 1)` : "none",
                }
          }
        >
          <circle r="109.5" fill={look.wheel.rim} />
          <circle r="101.5" fill="none" stroke={look.colors.accent} strokeWidth="2" />
          {segments.map((name, index) => {
            const from = index * size
            const colors = !names.length
              ? { fill: empty[index % 2] as string, text: "transparent" }
              : name === mine
                ? look.wheel.mine
                : (look.wheel.segments[index % look.wheel.segments.length] as { fill: string; text: string })
            const centre = from + size / 2
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: equal names are separate entries
              <g key={index}>
                {segments.length === 1 ? (
                  <circle r="100" fill={colors.fill} />
                ) : (
                  <path
                    d={`M0 0L${point(from)}A100 100 0 ${size > 180 ? 1 : 0} 1 ${point(from + size)}Z`}
                    fill={colors.fill}
                    stroke={look.wheel.seam}
                    strokeWidth="1"
                  />
                )}
                {name && (
                  <text
                    transform={`rotate(${centre - 90}) translate(60 0)`}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={fontSize}
                    fontWeight={600}
                    fill={colors.text}
                  >
                    {shorten(name, maxChars)}
                  </text>
                )}
              </g>
            )
          })}
          {/* Lights round the rim: they blink slowly, and chase each other while it spins. */}
          {Array.from({ length: BULBS }, (_, index) => {
            const [x, y] = point((index * 360) / BULBS, 104.5).split(" ")
            return (
              <circle
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed decoration
                key={index}
                cx={x}
                cy={y}
                r="2.6"
                fill={look.wheel.bulbs[index % look.wheel.bulbs.length]}
                // A day of remembrance keeps the lights still.
                className={look.quiet ? undefined : spinning ? "animate-bulb-fast" : "animate-bulb"}
                style={{ animationDelay: `${(index % 4) * (spinning ? 90 : 350)}ms` }}
              />
            )
          })}
          <Hub look={look} />
        </svg>
      </div>
    </div>
  )
}

/** How long the name takes to fly from the button onto the wheel. */
const FLY_MS = 1300

/** This person's name, flying up from the button into the wheel on a tag in the theme's gold. */
function FlyingName({ name }: { name: string }) {
  const look = useLook()
  return (
    <span
      aria-hidden
      className="animate-name-fly pointer-events-none absolute top-1/2 left-1/2 z-10 flex max-w-48 items-center gap-1.5 rounded-full border-2 border-white py-1.5 pr-3.5 pl-2 font-display text-base font-semibold whitespace-nowrap shadow-[0_10px_20px_-8px_rgb(15_23_42/0.5)]"
      style={{ background: sphere(look.colors.accent), color: look.colors.accentInk }}
    >
      <Motif look={look} color="white" className="size-4 shrink-0" />
      <span className="truncate">{name}</span>
    </span>
  )
}

function Audience({
  config,
  me,
  outcome,
  response,
  open,
  submit,
  live,
}: {
  config: WheelConfig
  me: { name: string }
  outcome: AudienceOutcome<WheelResults> | null
  response: WheelResponse | null
  open: boolean
  submit: (response: WheelResponse) => Promise<void>
  live: WheelAudienceResults | null
}) {
  const [saving, setSaving] = useState(false)
  const reduced = useReducedMotion()
  /** When this person joined from this page: their name flies onto the wheel. */
  const [joinedAt, setJoinedAt] = useState<number | null>(null)
  useEffect(() => {
    if (joinedAt === null) return
    const timer = setTimeout(() => setJoinedAt(null), FLY_MS)
    return () => clearTimeout(timer)
  }, [joinedAt])
  const join = async () => {
    if (!open || saving || response) return
    setSaving(true)
    try {
      await submit({})
      if (!reduced) setJoinedAt(Date.now())
    } catch {
      /* The audience page displays submission errors. */
    } finally {
      setSaving(false)
    }
  }
  const winner = outcome?.draw.winner.name ?? live?.winner ?? null
  const drawnAt = outcome?.draw.drawnAt
  // From the same source as the winner: live results may run a moment ahead of the outcome.
  const earlier = outcome ? (outcome.draw.earlier?.map(({ name }) => name) ?? []) : (live?.earlier ?? [])
  const round = earlier.length
  const spinning = useRevealing(winner === null ? undefined : drawnAt, SPIN_MS + 400)
  // The first draw spins on from the slow turn, and each spin again from where the last one
  // stopped. Another first draw without a reset seen in between (missed while offline) gets a
  // fresh wheel, or it would only nudge from where the last spin stopped.
  const seen = useRef({ drawnAt, round, key: "first" })
  if (drawnAt !== seen.current.drawnAt) {
    const fresh = drawnAt !== undefined && seen.current.drawnAt !== undefined && round <= seen.current.round
    seen.current = { drawnAt, round, key: fresh ? String(drawnAt) : seen.current.key }
  }
  const wheelKey = seen.current.key
  // The winner is always on the phone's wheel, even if they joined long before the latest names.
  const names = [...(live?.names ?? [])]
  if (winner !== null && !names.includes(winner)) names.splice(0, names.length ? 1 : 0, winner)
  const winnerIndex = winner === null ? null : names.indexOf(winner)
  const total = live?.total ?? 0
  return (
    <div className="space-y-3 tall:space-y-4">
      <Question>{config.prompt}</Question>
      <div className="relative">
        {/* Not keyed: a remount would restart the wheel's slow turn. */}
        <div className={joinedAt ? "animate-wheel-gulp" : undefined}>
          <PhoneWheel
            key={wheelKey}
            names={names}
            winnerIndex={winnerIndex}
            drawnAt={drawnAt}
            round={round}
            spinning={spinning}
            mine={response ? me.name : null}
          />
        </div>
        {joinedAt && <FlyingName key={joinedAt} name={me.name} />}
      </div>
      {winner === null && (
        <p className="text-center text-sm text-slate-500">
          {total === 0 ? (
            "Ancora nessuno sulla ruota"
          ) : (
            <>
              <b className="font-display text-base font-medium text-pn tabular-nums">{total}</b>{" "}
              {total === 1 ? "persona sulla ruota" : "persone sulla ruota"}
            </>
          )}
        </p>
      )}
      {open && !response && <ShownAs name={me.name} />}
      {open && !response && (
        <SubmitButton disabled={saving} onClick={() => void join()}>
          {saving ? "Un attimo…" : "Entra nella ruota"}
        </SubmitButton>
      )}
      {winner !== null ? (
        spinning ? (
          <p role="status" className="text-center font-headline text-lg text-slate-700">
            La ruota gira…
          </p>
        ) : outcome?.youWon ? (
          <Verdict tone="win" icon="trophy" title="Hai vinto!">
            La ruota si è fermata su di te: <b>{winner}</b>. Complimenti!
          </Verdict>
        ) : outcome?.youWonBefore ? (
          <Verdict tone="win" icon="trophy" title="Hai già vinto">
            La ruota si era fermata su di te al giro prima. Stavolta ha vinto <b>{winner}</b>.
          </Verdict>
        ) : response ? (
          <Verdict tone="lose" icon="circle-x" title="Non stavolta">
            Ha vinto <b>{winner}</b>. Andrà meglio la prossima volta!
          </Verdict>
        ) : (
          <Verdict tone="info" icon="trophy" title={`Ha vinto ${winner}`}>
            La prossima volta entra anche tu nella ruota!
          </Verdict>
        )
      ) : !open ? (
        response ? (
          <Verdict tone="info" icon="eye" title="Sei sulla ruota">
            Dita incrociate 🤞 Guarda lo schermo: tra poco gira.
          </Verdict>
        ) : (
          <Verdict tone="info" icon="hourglass" title="Troppo tardi!">
            Le iscrizioni sono chiuse: stavolta la ruota gira senza di te.
          </Verdict>
        )
      ) : response ? (
        <Saved id={response}>Ci sei. In bocca al lupo!</Saved>
      ) : (
        <Hint className="text-center">Una sola iscrizione a persona.</Hint>
      )}
      {winner !== null && !spinning && earlier.length > 0 && (
        <p className="text-center text-sm text-pretty text-slate-500">
          {earlier.length === 1 ? "Al giro prima aveva vinto" : "Ai giri prima avevano vinto"}{" "}
          <b className="font-medium text-slate-700">{earlier.join(", ")}</b>
        </p>
      )}
    </div>
  )
}

function Results({ results }: { config: WheelConfig; results: WheelResults }) {
  const t = useT()
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        <b className="font-display text-lg font-medium text-pn">{results.totalParticipants}</b>{" "}
        {results.totalParticipants === 1
          ? t({ it: "partecipante", en: "participant" })
          : t({ it: "partecipanti", en: "participants" })}
      </p>
      {results.draw && (
        <p className="font-medium text-slate-800">
          {t({ it: "Vincitore", en: "Winner" })}: {results.draw.winner.name}
        </p>
      )}
      {results.draw?.earlier?.length ? (
        <p className="text-sm text-slate-500">
          {t({ it: "Giri prima", en: "Earlier spins" })}:{" "}
          {results.draw.earlier.map(({ name }) => name).join(", ")}
        </p>
      ) : null}
      <ol className="max-h-80 list-decimal space-y-1.5 overflow-auto pl-6 text-sm text-slate-700 marker:font-display marker:text-slate-400">
        {results.names.map((name, index) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: equal display names are separate participants
            key={index}
            className={cx("break-words", results.draw?.index === index && "font-semibold text-pn")}
          >
            {name}
          </li>
        ))}
      </ol>
    </div>
  )
}

export const wheelUI = defineActivityUI({ definition: wheel, Editor, Audience, Results })
