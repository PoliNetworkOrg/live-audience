import { type ReactNode, useEffect, useState } from "react"
import {
  audienceField,
  ChoiceButton,
  Hint,
  Question,
  Saved,
  ShowHide,
  ShownAs,
  SortableList,
  SubmitButton,
  useOneOf,
  useRevealing,
  useSawUndecided,
  Verdict,
} from "../../client/audience-ui.tsx"
import { plural, useT } from "../../client/i18n.tsx"
import { MAGIC_MS, MagicReveal, RevealField, usePreloadReveals } from "../../client/reveals/index.tsx"
import { Field, Select, Textarea } from "../../client/ui.tsx"
import type { Reveal } from "../reveal.ts"
import { defineActivityUI } from "../ui-types.ts"
import {
  type MemoryQuizConfig,
  type MemoryQuizDraw,
  type MemoryQuizResponse,
  type MemoryQuizResults,
  memoryQuiz,
  normalizeAnswer,
  quizScoring,
} from "./definition.ts"

function Editor({
  config,
  onChange,
}: {
  config: MemoryQuizConfig
  onChange: (config: MemoryQuizConfig) => void
}) {
  const t = useT()
  return (
    <div className="space-y-6">
      <Field label={t({ it: "Domanda", en: "Question" })}>
        <Textarea
          value={config.question}
          placeholder={t({ it: "In che anno è nata PoliNetwork?", en: "What year was PoliNetwork founded?" })}
          onChange={(event) => onChange({ ...config, question: event.target.value })}
        />
      </Field>
      <Field label={t({ it: "Punteggio", en: "Scoring" })}>
        <Select
          className="w-auto"
          value={quizScoring(config)}
          onChange={(scoring) => onChange({ ...config, scoring: scoring as "points" | "first" })}
          options={[
            {
              value: "points",
              label: t({
                it: "Punti: ogni risposta giusta vale, quelle più veloci di più",
                en: "Points: every correct answer scores, faster ones more",
              }),
            },
            {
              value: "first",
              label: t({
                it: "La prima risposta giusta vince e chiude il quiz",
                en: "First correct answer wins and closes the quiz",
              }),
            },
          ]}
        />
      </Field>
      <Field label={t({ it: "Come si risponde", en: "Answer format" })}>
        <Select
          className="w-auto"
          value={config.answerMode ?? "text"}
          onChange={(mode) =>
            onChange({
              ...config,
              answerMode: mode === "text" ? undefined : (mode as "choice" | "order"),
              choices: mode === "text" ? undefined : (config.choices ?? []),
            })
          }
          options={[
            { value: "text", label: t({ it: "Testo libero", en: "Free text" }) },
            { value: "choice", label: t({ it: "Scegliendo una risposta", en: "Choose an option" }) },
            { value: "order", label: t({ it: "Mettendo in ordine", en: "Put items in order" }) },
          ]}
        />
      </Field>
      {config.answerMode && (
        <Field
          label={
            config.answerMode === "order"
              ? t({ it: "Elementi da ordinare", en: "Items to order" })
              : t({ it: "Risposte tra cui scegliere", en: "Options" })
          }
          hint={
            config.answerMode === "order"
              ? t({
                  it: "Uno per riga, da 2 a 6, al massimo 32 caratteri ciascuno, nell'ordine in cui li vede il pubblico. Le righe vuote non contano.",
                  en: "One per line, 2 to 6, up to 32 characters each, in the order the audience sees them. Blank lines are ignored.",
                })
              : t({
                  it: "Una per riga, da 2 a 4, al massimo 32 caratteri ciascuna. Le righe vuote non contano.",
                  en: "One per line, 2 to 4, up to 32 characters each. Blank lines are ignored.",
                })
          }
        >
          <Textarea
            value={(config.choices ?? []).join("\n")}
            onChange={(event) => onChange({ ...config, choices: event.target.value.split("\n") })}
          />
        </Field>
      )}
      <Field
        label={t({
          it: "Risposte giuste (il pubblico non le vede)",
          en: "Accepted answers (hidden from participants)",
        })}
        hint={t({
          it: "Una per riga, esatta; le righe vuote non contano. Per l'ordine, separa gli elementi con →. Maiuscole, spazi e . ! ? finali non contano.",
          en: "One exact answer per line; blank lines are ignored. For ordering, separate the items with →. Case, whitespace and trailing . ! ? are ignored.",
        })}
      >
        <Textarea
          value={config.acceptedAnswers.join("\n")}
          onChange={(event) => onChange({ ...config, acceptedAnswers: event.target.value.split("\n") })}
        />
      </Field>
      <p className="text-sm text-slate-500">
        {quizScoring(config) === "points"
          ? t({
              it: "Le risposte restano nascoste finché non le riveli. Ogni risposta giusta vale fino a 1.000 punti, che scendono fino a 500 nei primi 30 secondi; vince la più veloce.",
              en: "Answers stay hidden until you reveal them. Each correct one scores up to 1,000 points, down to 500 over the first 30 seconds; the fastest wins.",
            })
          : t({
              it: "Vince la prima risposta giusta che arriva al server, e il quiz si chiude subito.",
              en: "The first correct answer received by the server wins and immediately closes the quiz.",
            })}
      </p>
      <RevealField value={config.reveal} onChange={(reveal) => onChange({ ...config, reveal })} />
    </div>
  )
}

function Audience({
  config,
  me,
  outcome,
  response,
  open,
  submit,
}: {
  config: MemoryQuizConfig
  me: { name: string }
  outcome: { draw: MemoryQuizDraw; youWon: boolean; points: number | null } | null
  response: MemoryQuizResponse | null
  open: boolean
  submit: (response: MemoryQuizResponse) => Promise<void>
}) {
  const sawUndecided = useSawUndecided(outcome !== null)
  usePreloadReveals(config.reveal)
  const [answer, setAnswer] = useState(
    response?.answer ?? (config.answerMode === "order" ? (config.choices?.join(" → ") ?? "") : ""),
  )
  const [saving, setSaving] = useState(false)
  /** The last answer this person tried to send, even if it arrived too late. */
  const [tried, setTried] = useState<string | null>(null)
  const nope = useOneOf([
    "No, non è questa. Riprova!",
    "Non proprio! Fai un altro tentativo.",
    "Sbagliato… ma non mollare.",
  ])
  const withPoints = quizScoring(config) === "points"
  useEffect(() => {
    setAnswer(response?.answer ?? (config.answerMode === "order" ? (config.choices?.join(" → ") ?? "") : ""))
  }, [response, config.answerMode, config.choices])
  const parsed = memoryQuiz.responseSchema(config).safeParse({ answer })
  const dirty = parsed.success && parsed.data.answer !== response?.answer
  const send = async () => {
    if (!open || saving || !parsed.success) return
    setTried(parsed.data.answer)
    setSaving(true)
    try {
      await submit(parsed.data)
    } catch {
      /* The audience page displays submission errors. */
    } finally {
      setSaving(false)
    }
  }
  const answerArea =
    config.answerMode === "choice" ? (
      <fieldset className="space-y-2.5" disabled={!open || saving}>
        {config.choices?.map((choice) => (
          <ChoiceButton key={choice} selected={answer === choice} onClick={() => setAnswer(choice)}>
            {choice}
          </ChoiceButton>
        ))}
      </fieldset>
    ) : config.answerMode === "order" ? (
      <SortableList
        items={answer.split(" → ")}
        onChange={(items) => setAnswer(items.join(" → "))}
        disabled={!open || saving}
      />
    ) : (
      <label className="block space-y-2.5">
        <span className="block text-sm text-slate-500">La tua risposta</span>
        <input
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          maxLength={120}
          autoComplete="off"
          disabled={!open || saving}
          className={audienceField}
        />
      </label>
    )
  // Once answers close, the verdict comes first and the answer given waits behind a button.
  if (!open) {
    return (
      <div className="space-y-3 tall:space-y-4">
        <Question>{config.question}</Question>
        {outcome ? (
          <AnswerReveal
            drawnAt={outcome.draw.drawnAt}
            answer={outcome.draw.answer}
            reveal={config.reveal}
            sawUndecided={sawUndecided}
          >
            {withPoints ? (
              <PointsVerdict {...outcome} />
            ) : (
              <QuizVerdict {...outcome} tried={tried ?? response?.answer} />
            )}
          </AnswerReveal>
        ) : (
          <Verdict tone="info" icon="hourglass" title="Risposte bloccate">
            {withPoints ? "Rullo di tamburi… sta per arrivare la risposta." : "Occhi sulla presentazione…"}
          </Verdict>
        )}
        {response && <ShowHide label="la tua risposta">{answerArea}</ShowHide>}
      </div>
    )
  }
  return (
    <div className="space-y-3 tall:space-y-4">
      <Question>{config.question}</Question>
      <ShownAs name={me.name} />
      {answerArea}
      <SubmitButton disabled={!dirty || saving} onClick={() => void send()}>
        {saving ? "Invio in corso…" : response ? "Aggiorna la risposta" : "Invia la risposta"}
      </SubmitButton>
      <Hint>
        {withPoints
          ? "Ogni risposta corretta fa punti, di più se arriva prima. La soluzione si scopre alla fine."
          : "Vince la prima risposta corretta, e il quiz si chiude."}
      </Hint>
      {response && !dirty && withPoints ? (
        <Saved id={response}>Registrata! Puoi cambiarla finché non viene svelata la risposta.</Saved>
      ) : response && !dirty ? (
        // A right answer closes the quiz on the spot: still open means this one was wrong.
        <p key={JSON.stringify(response)} className="animate-wobble text-center font-medium text-rose-600">
          {nope}
        </p>
      ) : (
        <Hint className="text-center">
          {config.answerMode === "choice"
            ? "Scegli una risposta."
            : config.answerMode === "order"
              ? "Trascina le voci dalla prima all'ultima, poi invia."
              : "Scrivi la tua risposta."}
        </Hint>
      )}
    </div>
  )
}

/** The answer turns over first, if it was just revealed; then the verdict. */
function AnswerReveal({
  drawnAt,
  answer,
  reveal,
  sawUndecided,
  children,
}: {
  drawnAt: number
  answer: string
  reveal: Reveal | undefined
  sawUndecided: boolean
  children: ReactNode
}) {
  const revealing = useRevealing(drawnAt, MAGIC_MS, sawUndecided)
  return revealing ? <MagicReveal key={drawnAt} reveal={reveal} drawnAt={drawnAt} value={answer} /> : children
}

/** Points quizzes: everyone right celebrates, the fastest most. */
function PointsVerdict({
  draw,
  youWon,
  points,
}: {
  draw: MemoryQuizDraw
  youWon: boolean
  points: number | null
}) {
  const cheer = useOneOf(["Giusto!", "Esatto!", "Centrato!"])
  const correct = draw.correct ?? 0
  const others = correct - 1
  if (youWon) {
    return (
      <Verdict solution tone="win" icon="zap" title="Risposta giusta più veloce!" points={points}>
        “{draw.answer}” era giusta, e nessuno ti ha battuto sul tempo.
      </Verdict>
    )
  }
  if (points) {
    return (
      <Verdict solution tone="win" icon="circle-check" title={cheer} points={points}>
        “{draw.answer}” era giusta
        {others === 0
          ? "."
          : others === 1
            ? ": l'ha indovinata anche un'altra persona."
            : `: l'hanno indovinata anche altre ${others} persone.`}{" "}
        {draw.winner && `La più veloce: ${draw.winner.name}.`}
      </Verdict>
    )
  }
  const rightLine =
    correct === 0
      ? "Nessuno l'ha indovinata!"
      : correct === 1
        ? "Una persona l'ha indovinata."
        : `${correct} persone l'hanno indovinata.`
  return points === 0 ? (
    <Verdict solution tone="lose" icon="circle-x" title="Non proprio" points={points}>
      La risposta era “{draw.answer}”. {rightLine}
    </Verdict>
  ) : (
    <Verdict solution tone="info" icon="lightbulb" title="Ecco la risposta">
      La risposta era “{draw.answer}”. {rightLine} Gioca anche tu alla prossima!
    </Verdict>
  )
}

function QuizVerdict({
  draw,
  youWon,
  points,
  tried,
}: {
  draw: MemoryQuizDraw
  youWon: boolean
  points: number | null
  tried: string | undefined
}) {
  const cheer = useOneOf(["Prima risposta giusta!", "Che cervello!", "Dita più veloci della sala!"])
  if (youWon) {
    return (
      <Verdict solution points={points} tone="win" icon="trophy" title={cheer}>
        “{draw.answer}” era giusta, e nessuno ti ha battuto sul tempo. Hai vinto!
      </Verdict>
    )
  }
  if (!draw.winner) {
    return (
      <Verdict solution points={points} tone="info" icon="lightbulb" title="Nessuno l'ha indovinata!">
        La risposta era “{draw.answer}”.
      </Verdict>
    )
  }
  const hadIt = tried !== undefined && normalizeAnswer(tried) === normalizeAnswer(draw.answer)
  return (
    <Verdict solution points={points} tone="lose" icon="hourglass" title="Troppo tardi!">
      {hadIt
        ? `Avevi la risposta giusta, ma ${draw.winner.name} ti ha battuto sul tempo.`
        : `${draw.winner.name} ha risposto prima: la risposta era “${draw.answer}”.`}
    </Verdict>
  )
}

function Results({ results }: { config: MemoryQuizConfig; results: MemoryQuizResults }) {
  const t = useT()
  const winner = results.draw?.winner
  const first = results.draw?.correct === undefined
  return (
    <div className="space-y-3 text-sm text-slate-700">
      <p className="text-slate-500">
        {t(
          plural(
            results.totalParticipants,
            { it: "partecipante", en: "participant" },
            { it: "partecipanti", en: "participants" },
          ),
        )}
      </p>
      {results.draw && (
        <>
          <p className="label-caps">{t({ it: "Risposta", en: "Answer" })}</p>
          <p className="font-display text-2xl font-medium tracking-tight text-pn">{results.draw.answer}</p>
          <p className="font-medium">
            {winner
              ? t({
                  it: `${first ? "Prima" : "Più veloce"} risposta corretta: ${winner.name}`,
                  en: `${first ? "First" : "Fastest"} correct answer: ${winner.name}`,
                })
              : t({ it: "Nessuna risposta corretta.", en: "No correct answer." })}
          </p>
          {results.draw.correct !== undefined && (
            <p className="text-slate-500">
              {t(
                plural(
                  results.draw.correct,
                  { it: "risposta corretta", en: "correct answer" },
                  { it: "risposte corrette", en: "correct answers" },
                ),
              )}
            </p>
          )}
        </>
      )}
    </div>
  )
}

export const memoryQuizUI = defineActivityUI({ definition: memoryQuiz, Editor, Audience, Results })
