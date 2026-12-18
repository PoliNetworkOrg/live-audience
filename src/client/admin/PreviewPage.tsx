import { type ReactNode, useEffect, useState } from "react"
import { REVEAL_KINDS, type RevealKind } from "../../activities/reveal.ts"
import { activityUIs } from "../../activities/ui-registry.ts"
import { THEMES, type ThemeId } from "../../shared/themes.ts"
import { cardBackground, SociOnly, Waiting } from "../audience/AudiencePage.tsx"
import { CountsToLeaderboard, Leaderboard, type LeaderboardView, useReducedMotion } from "../audience-ui.tsx"
import { Backdrop } from "../brand.tsx"
import { type Text, useLang, useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { preloadAllReveals, REVEAL_INFO } from "../reveals/index.tsx"
import { AudienceLook, hasLook, useLook, useThemeLook } from "../themes/index.ts"
import { Button, cx, Select } from "../ui.tsx"
import { PageHeader } from "./AdminLayout.tsx"

/**
 * Every animation of the phones, played with made-up data in phone-sized frames: what the audience
 * sees, in each theme, without opening an activity. Nothing here is saved nor sent to anyone.
 */

const ME = { name: "Tu" }
const NAMES = ["Sara", "Luca", "Giulia", "Marco", "Chiara", "Davide", "Elena", "Paolo", "Marta", "Filippo"]
const WORDS = [
  "community",
  "amicizia",
  "aiuto",
  "progetti",
  "esami",
  "gruppi",
  "politecnico",
  "volontariato",
  "appunti",
  "telegram",
  "eventi",
  "open source",
]
type Kind = RevealKind

export function PreviewPage() {
  const t = useT()
  const { lang } = useLang()
  const [theme, setTheme] = useState<ThemeId>("default")
  const look = useThemeLook(theme)
  const reduced = useReducedMotion()
  useEffect(preloadAllReveals, [])
  return (
    <div className="space-y-8">
      <PageHeader kicker="Live admin" title={t({ it: "Anteprima animazioni", en: "Animation preview" })}>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">{t({ it: "Tema", en: "Theme" })}</legend>
          {THEMES.map((option) => (
            <Button
              key={option.id}
              variant={option.id === theme ? "primary" : "secondary"}
              aria-pressed={option.id === theme}
              // Drafts can be previewed before they can be picked in Settings.
              disabled={!hasLook(option.id)}
              title={
                !hasLook(option.id)
                  ? t({ it: "In arrivo", en: "Coming soon" })
                  : option.ready
                    ? undefined
                    : t({
                        it: "Bozza: non ancora sceglibile in Impostazioni",
                        en: "Draft: not yet pickable in Settings",
                      })
              }
              onClick={() => setTheme(option.id)}
            >
              {option.label[lang]}
              {hasLook(option.id) && !option.ready && (
                <span className="text-xs opacity-70">({t({ it: "bozza", en: "draft" })})</span>
              )}
            </Button>
          ))}
        </fieldset>
      </PageHeader>
      <p className="max-w-3xl text-sm text-slate-600">
        {t({
          it: "Quello che vedono i telefoni del pubblico, con dati finti: prova i pulsanti sotto ogni telefono. Qui non si salva niente e il tema scelto vale solo per questa pagina (quello del pubblico si cambia in Impostazioni).",
          en: "What the audience's phones show, with made-up data: try the buttons under each phone. Nothing is saved here and the theme only applies to this page (the audience's is set in Settings).",
        })}
      </p>
      {reduced && (
        <p className="rounded-2xl border-[1.5px] border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t({
            it: "Il tuo sistema chiede meno animazioni: qui vedi i risultati fermi, come li vedrebbe chi ha la stessa impostazione sul telefono.",
            en: "Your system asks for reduced motion: you see results still, as people with the same setting on their phone would.",
          })}
        </p>
      )}
      <AudienceLook.Provider value={look}>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(22rem,1fr))] justify-items-center gap-x-6 gap-y-10">
          <WheelScene />
          <WordCloudScene />
          <DrawScene type="number-lottery" />
          <DrawScene type="number-estimate" />
          <DrawScene type="memory-quiz" />
          <ClosingScene type="poll" />
          <ClosingScene type="purchase-interest" />
          <LeaderboardScene />
          <ScreenScene screen="waiting" />
          <ScreenScene screen="soci" />
        </div>
      </AudienceLook.Provider>
    </div>
  )
}

/** A phone with one scene inside, and its title and buttons below. */
function Phone({
  title,
  what,
  controls,
  children,
}: {
  title: Text
  /** Which animations to look for. */
  what: Text
  controls: ReactNode
  children: ReactNode
}) {
  const t = useT()
  const look = useLook()
  const { Scene, cards } = look
  return (
    <figure className="flex w-full max-w-[22rem] flex-col gap-3">
      <div
        // The transform makes the frame the box of fixed children too: confetti and snow stay inside.
        className="relative h-[40rem] overflow-hidden rounded-[2.75rem] border-[10px] border-slate-800 bg-white shadow-[0_30px_60px_-30px_rgb(15_23_42/0.6)] [transform:translateZ(0)]"
        style={cardBackground(look)}
      >
        {Scene ? <Scene /> : <Backdrop />}
        <div className="relative z-10 h-full overflow-y-auto px-4 pt-8 pb-6 text-left text-slate-950">
          <div
            className={cx(
              "space-y-4",
              cards &&
                "rounded-[24px] border-[1.5px] border-white bg-(--card-bg) p-4 shadow-[0_20px_50px_-30px_rgb(17_86_174/0.35)]",
            )}
          >
            {children}
          </div>
        </div>
      </div>
      <figcaption className="space-y-2.5 px-1">
        <div>
          <p className="font-headline text-slate-800">{t(title)}</p>
          <p className="text-sm text-pretty text-slate-500">{t(what)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">{controls}</div>
      </figcaption>
    </figure>
  )
}

function Replay({ onClick, label, disabled }: { onClick: () => void; label?: Text; disabled?: boolean }) {
  const t = useT()
  return (
    <Button variant="primary" onClick={onClick} disabled={disabled}>
      <Icon name="play" /> {t(label ?? { it: "Riproduci", en: "Replay" })}
    </Button>
  )
}

function Restart({ onClick }: { onClick: () => void }) {
  const t = useT()
  return (
    <Button onClick={onClick}>
      <Icon name="rotate-ccw" /> {t({ it: "Da capo", en: "Start over" })}
    </Button>
  )
}

/** Whether "you" win the draw: both verdicts have their own animation. */
function WinToggle({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  const t = useT()
  return (
    <Button onClick={() => onChange(!value)} aria-pressed={value}>
      <Icon name={value ? "trophy" : "circle-x"} />
      {value ? t({ it: "Vinci tu", en: "You win" }) : t({ it: "Vince un altro", en: "Someone else wins" })}
    </Button>
  )
}

/** Renders the real audience component of `type`. */
function Audience(props: {
  type: string
  config: unknown
  outcome: unknown
  response: unknown
  open: boolean
  submit: (response: unknown) => Promise<void>
  live: unknown
}) {
  const ui = activityUIs[props.type]
  if (!ui) return null
  return (
    <CountsToLeaderboard.Provider value={true}>
      <ui.Audience
        config={props.config}
        me={ME}
        // Each scene builds the outcome its type expects.
        outcome={props.outcome as never}
        response={props.response}
        open={props.open}
        submit={props.submit}
        live={props.live}
      />
    </CountsToLeaderboard.Provider>
  )
}

function WheelScene() {
  const [run, setRun] = useState(0)
  const [joined, setJoined] = useState(false)
  const [youWin, setYouWin] = useState(false)
  /** The spins so far, the latest last: spinning again picks someone who hasn't won yet. */
  const [draws, setDraws] = useState<{ winner: string; drawnAt: number }[]>([])
  const draw = draws.at(-1) ?? null
  const earlier = draws.slice(0, -1).map(({ winner }) => winner)
  const onWheel = joined || draws.some(({ winner }) => winner === ME.name)
  const names = onWheel ? [...NAMES.slice(0, 9), ME.name] : NAMES.slice(0, 9)
  const restart = () => {
    setJoined(false)
    setDraws([])
    setRun((n) => n + 1)
  }
  const won = new Set(draws.map(({ winner }) => winner))
  /** Who can still win: everyone on the wheel who hasn't won yet (you too, with «you win»). */
  const left = (youWin ? [...NAMES.slice(0, 9), ME.name] : names).filter((name) => !won.has(name))
  const spin = () => {
    const pool = youWin && left.includes(ME.name) ? [ME.name] : left.filter((name) => name !== ME.name)
    const winner = pool[Math.floor(Math.random() * pool.length)] ?? left[0]
    if (winner) setDraws((current) => [...current, { winner, drawnAt: Date.now() }])
  }
  return (
    <Phone
      title={{ it: "Ruota della fortuna", en: "Wheel of fortune" }}
      what={{
        it: "La ruota gira piano con i nomi di chi entra (tocca «Entra nella ruota»: il tuo nome ci vola sopra), poi parte quando la fai girare dall'admin; si ferma sul vincitore, con coriandoli se sei tu. Girala di nuovo per un altro premio: riparte da dove si era fermata.",
        en: "The wheel turns slowly with the names of who joins (tap «Entra nella ruota»: your name flies onto it), then spins when the admin draws; it stops on the winner, with confetti if it is you. Spin it again for another prize: it carries on from where it stopped.",
      }}
      controls={
        <>
          <Replay
            onClick={spin}
            disabled={left.length === 0}
            label={
              draw ? { it: "Gira di nuovo", en: "Spin again" } : { it: "Gira la ruota", en: "Spin the wheel" }
            }
          />
          <WinToggle value={youWin} onChange={setYouWin} />
          <Restart onClick={restart} />
        </>
      }
    >
      <Audience
        key={run}
        type="wheel"
        config={{ prompt: "Chi vince la felpa di PoliNetwork?" }}
        outcome={
          draw && {
            draw: {
              winner: { name: draw.winner },
              index: names.indexOf(draw.winner),
              drawnAt: draw.drawnAt,
              earlier: earlier.map((name) => ({ name, index: names.indexOf(name) })),
            },
            youWon: draw.winner === ME.name,
            youWonBefore: earlier.includes(ME.name),
            points: null,
          }
        }
        response={onWheel ? {} : null}
        open={!draw}
        submit={async () => setJoined(true)}
        live={{
          total: names.length + 31,
          names,
          winner: draw?.winner ?? null,
          winnerAt: draw ? names.indexOf(draw.winner) : null,
          earlier,
        }}
      />
    </Phone>
  )
}

function WordCloudScene() {
  const t = useT()
  const [run, setRun] = useState(0)
  const [open, setOpen] = useState(true)
  const [counts, setCounts] = useState<Record<string, number>>(() => seedWords())
  const [response, setResponse] = useState<{ words: string[] } | null>(null)
  const reduced = useReducedMotion()
  // Words keep arriving from "the others" while the page is open.
  useEffect(() => {
    if (!open || reduced) return
    const timer = setInterval(() => {
      const word = WORDS[Math.floor(Math.random() * WORDS.length)] as string
      setCounts((current) => ({ ...current, [word]: (current[word] ?? 0) + 1 }))
    }, 1500)
    return () => clearInterval(timer)
  }, [open, reduced])
  const restart = () => {
    setOpen(true)
    setCounts(seedWords())
    setResponse(null)
    setRun((n) => n + 1)
  }
  const words = Object.entries(counts)
    .map(([text, count]) => ({ text, count }))
    .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text))
  return (
    <Phone
      title={{ it: "Nuvola di parole", en: "Word cloud" }}
      what={{
        it: "Le parole degli altri arrivano e crescono; scrivine una e invia: salgono le bolle e la tua resta evidenziata. Chiudendo, la nuvola si allarga.",
        en: "The others' words arrive and grow; write one and send it: bubbles rise and yours stays highlighted. Once closed, the cloud grows big.",
      }}
      controls={
        <>
          <Button variant="primary" onClick={() => setOpen(!open)}>
            <Icon name={open ? "lock" : "play"} />
            {open ? t({ it: "Chiudi le risposte", en: "Close answers" }) : t({ it: "Riapri", en: "Reopen" })}
          </Button>
          <Restart onClick={restart} />
        </>
      }
    >
      <Audience
        key={run}
        type="word-cloud"
        config={{ prompt: "Una parola per PoliNetwork?", maxWords: 3 }}
        outcome={null}
        response={response}
        open={open}
        submit={async (sent) => {
          const next = sent as { words: string[] }
          setCounts((current) => {
            const updated = { ...current }
            for (const word of next.words) updated[word] = (updated[word] ?? 0) + 1
            for (const word of response?.words ?? []) {
              const left = (updated[word] ?? 1) - 1
              if (left > 0) updated[word] = left
              else delete updated[word]
            }
            return updated
          })
          setResponse(next)
        }}
        live={{ totalRespondents: 40, words }}
      />
    </Phone>
  )
}

function seedWords(): Record<string, number> {
  return { community: 6, amicizia: 4, aiuto: 3, progetti: 2, esami: 2, gruppi: 1 }
}

const DRAW_SCENES = {
  "number-lottery": {
    title: { it: "Scegli un numero", en: "Pick a number" },
    config: (reveal: Kind) => ({ prompt: "Scegli un numero da 0 a 100", reveal }),
    response: { number: 42 },
    draw: (youWin: boolean, drawnAt: number) => {
      const number = youWin ? 42 : 77
      const entry = { name: youWin ? ME.name : "Giulia", number }
      return { number, distance: 0, closest: [entry], winners: [entry], drawnAt }
    },
    points: 100,
  },
  "number-estimate": {
    title: { it: "Indovina il numero", en: "Guess the number" },
    config: (reveal: Kind) => ({
      prompt: "Quanti iscritti ha il gruppo Telegram del Poli?",
      target: 0,
      reveal,
    }),
    response: { number: 12_000 },
    draw: (youWin: boolean, drawnAt: number) => {
      const number = youWin ? 12_000 : 18_500
      return {
        number,
        distance: youWin ? 0 : 400,
        tied: 1,
        winner: { name: youWin ? ME.name : "Marco", number: youWin ? 12_000 : 18_100 },
        drawnAt,
      }
    },
    points: 90,
  },
  "memory-quiz": {
    title: { it: "Quiz", en: "Quiz" },
    config: (reveal: Kind) => ({
      question: "In che anno è nata PoliNetwork?",
      scoring: "points",
      answerMode: "choice",
      choices: ["2010", "2014", "2018", "2021"],
      acceptedAnswers: ["2010"],
      reveal,
    }),
    response: { answer: "2010" },
    draw: (youWin: boolean, drawnAt: number) => ({
      answer: "2010",
      winner: { name: youWin ? ME.name : "Chiara", answer: "2010" },
      correct: 12,
      drawnAt,
    }),
    points: 80,
  },
} as const

/** Games decided by a draw, revealed by one of the reveals in `reveals/`. */
function DrawScene({ type }: { type: keyof typeof DRAW_SCENES }) {
  const t = useT()
  const scene = DRAW_SCENES[type]
  const [kind, setKind] = useState<Kind>("bag")
  const [youWin, setYouWin] = useState(true)
  const [drawnAt, setDrawnAt] = useState<number | null>(null)
  // The quiz's points depend on whether you answered right: the loser picked a wrong answer.
  const response = type === "memory-quiz" && drawnAt !== null && !youWin ? { answer: "2014" } : scene.response
  return (
    <Phone
      title={scene.title}
      what={{
        it: "Il numero o la risposta esce da un sacchetto, una carta magica, uno scrigno, una slot machine… (scegli qui sotto; nell'attività si sceglie nel modulo). Poi il verdetto.",
        en: "The number or answer comes out of a bag, a magic card, a treasure chest, a slot machine… (pick below; activities pick it in their form). Then the verdict.",
      }}
      controls={
        <>
          <Replay onClick={() => setDrawnAt(Date.now())} label={{ it: "Estrai", en: "Draw" }} />
          <Select
            value={kind}
            onChange={(value) => setKind(value as Kind)}
            className="w-48"
            options={REVEAL_KINDS.map((reveal) => ({ value: reveal, label: t(REVEAL_INFO[reveal].short) }))}
          />
          <WinToggle value={youWin} onChange={setYouWin} />
          {drawnAt !== null && <Restart onClick={() => setDrawnAt(null)} />}
        </>
      }
    >
      <Audience
        key={`${drawnAt}-${kind}-${youWin}`}
        type={type}
        config={scene.config(kind)}
        outcome={
          drawnAt === null
            ? null
            : { draw: scene.draw(youWin, drawnAt), youWon: youWin, points: youWin ? scene.points : 0 }
        }
        response={response}
        open={false}
        submit={async () => {}}
        live={null}
      />
    </Phone>
  )
}

const CLOSING_SCENES = {
  poll: {
    title: { it: "Sondaggio", en: "Poll" },
    what: {
      it: "Vota: la scheda cade nell'urna (a Natale una letterina nella cassetta rossa). Quando chiudi le risposte le barre crescono fino ai risultati (a righe di zucchero a Natale).",
      en: "Vote: the ballot drops into the box (at Christmas a letter into the red postbox). When answers close the bars grow to the results (candy-striped at Christmas).",
    },
    config: {
      question: "Quale evento vorresti il prossimo semestre?",
      maxChoices: 1,
      options: [
        { id: "a", label: "Torneo di calcetto" },
        { id: "b", label: "Hackathon" },
        { id: "c", label: "Aperitivo di benvenuto" },
        { id: "d", label: "Gita in montagna" },
      ],
    },
    response: { choices: ["b"] },
    live: {
      question: "Quale evento vorresti il prossimo semestre?",
      totalVoters: 120,
      options: [
        { id: "a", label: "Torneo di calcetto", votes: 30, percent: 25 },
        { id: "b", label: "Hackathon", votes: 48, percent: 40 },
        { id: "c", label: "Aperitivo di benvenuto", votes: 30, percent: 25 },
        { id: "d", label: "Gita in montagna", votes: 12, percent: 10 },
      ],
    },
  },
  "purchase-interest": {
    title: { it: "Interesse d'acquisto", en: "Purchase interest" },
    what: {
      it: "Rispondi sì con un prezzo: una moneta cade nel salvadanaio (a Natale nella calza); con no, la scheda nell'urna. Alla chiusura crescono le barre delle fasce di prezzo.",
      en: "Answer yes with a price: a coin drops into the piggy bank (at Christmas into a stocking); with no, the ballot into the box. At closing the price bands' bars grow.",
    },
    config: { question: "Compreresti la felpa di PoliNetwork?" },
    response: { buy: true, price: 25 },
    live: {
      question: "Compreresti la felpa di PoliNetwork?",
      totalRespondents: 80,
      yes: 60,
      no: 20,
      noPercent: 25,
      bands: [
        { min: 10, max: 19, label: "10–19 €", count: 12, percent: 20 },
        { min: 20, max: 29, label: "20–29 €", count: 30, percent: 50 },
        { min: 30, max: 39, label: "30–39 €", count: 14, percent: 23 },
        { min: 40, max: 49, label: "40–49 €", count: 4, percent: 7 },
      ],
    },
  },
} as const

/** Activities whose results show once answers close. */
function ClosingScene({ type }: { type: keyof typeof CLOSING_SCENES }) {
  const scene = CLOSING_SCENES[type]
  const [run, setRun] = useState(0)
  const [open, setOpen] = useState(true)
  const [response, setResponse] = useState<unknown>(null)
  return (
    <Phone
      title={scene.title}
      what={scene.what}
      controls={
        <>
          <Replay
            onClick={() => {
              setOpen(false)
              setRun((n) => n + 1)
            }}
            label={{ it: "Chiudi e mostra i risultati", en: "Close and show results" }}
          />
          <Restart
            onClick={() => {
              setOpen(true)
              setResponse(null)
              setRun((n) => n + 1)
            }}
          />
        </>
      }
    >
      <Audience
        key={run}
        type={type}
        config={scene.config}
        outcome={null}
        response={open ? response : (response ?? scene.response)}
        open={open}
        submit={async (sent) => setResponse(sent)}
        live={open ? null : scene.live}
      />
    </Phone>
  )
}

function LeaderboardScene() {
  const t = useT()
  const [run, setRun] = useState(0)
  const [board, setBoard] = useState(BOARD)
  const bump = () => {
    // Third place catches up a bit at each press, then overtakes.
    setBoard((current) => {
      const top = current.top.map((entry) => ({ ...entry }))
      const third = top[2]
      if (third) third.points += 220
      top.sort((a, b) => b.points - a.points)
      top.forEach((entry, index) => {
        entry.rank = index + 1
      })
      return { ...current, top }
    })
  }
  return (
    <Phone
      title={{ it: "Classifica", en: "Leaderboard" }}
      what={{
        it: "Tra un gioco e l'altro: i gradini del podio salgono uno dopo l'altro, i punti contano e il primo riceve la corona (una stella a Natale). Quando i punti cambiano, contano dal valore di prima.",
        en: "Between games: the podium's steps rise one after the other, points count up and first place gets a crown (a star at Christmas). When points change, they count from the old value.",
      }}
      controls={
        <>
          <Replay onClick={() => setRun((n) => n + 1)} />
          <Button onClick={bump}>
            <Icon name="arrow-up" /> {t({ it: "+220 al terzo", en: "+220 to third" })}
          </Button>
          <Restart
            onClick={() => {
              setBoard(BOARD)
              setRun((n) => n + 1)
            }}
          />
        </>
      }
    >
      <Leaderboard key={run} board={board} />
    </Phone>
  )
}

const BOARD: LeaderboardView = {
  title: "Assemblea di Natale",
  top: [
    { rank: 1, name: "Sara", points: 1240 },
    { rank: 2, name: "Luca", points: 1105 },
    { rank: 3, name: "Giulia", points: 980 },
  ],
  me: { rank: 7, points: 610 },
  players: 54,
}

const SCREENS = {
  waiting: {
    title: { it: "In attesa", en: "Waiting" },
    what: {
      it: "Quando sul palco non c'è niente: dal logo partono onde di segnale. A Natale un pupazzo di neve saluta.",
      en: "When nothing is on stage: signal waves go out from the logo. At Christmas a snowman waves.",
    },
  },
  soci: {
    title: { it: "Solo Soci", en: "Soci only" },
    what: {
      it: "Chi non è Socio, durante un'attività riservata: il lucchetto ogni tanto fa clic. A Natale è un regalo chiuso col lucchetto.",
      en: "People who are not Soci, during a members-only activity: the padlock clicks now and then. At Christmas a present locked with it.",
    },
  },
} as const

/** The screens without an activity. */
function ScreenScene({ screen }: { screen: keyof typeof SCREENS }) {
  const [run, setRun] = useState(0)
  return (
    <Phone
      title={SCREENS[screen].title}
      what={SCREENS[screen].what}
      controls={<Replay onClick={() => setRun((n) => n + 1)} />}
    >
      {/* Inert: the real screen's "Esci" would sign the admin out. */}
      <div key={run} inert className="py-6">
        {screen === "waiting" ? <Waiting between={false} /> : <SociOnly />}
      </div>
    </Phone>
  )
}
