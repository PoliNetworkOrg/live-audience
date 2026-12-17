import { Link } from "wouter"
import { useApi } from "../../client/api.ts"
import { useT } from "../../client/i18n.tsx"
import { Field, Input, Toggle } from "../../client/ui.tsx"
import { defineActivityUI } from "../ui-types.ts"
import { SecretSantaAdmin } from "./admin.tsx"
import { Snowfall, StringLights, TreeIllustration, XMAS } from "./decorations.tsx"
import {
  GADGET_NAME,
  type SecretSantaConfig,
  type SecretSantaResults,
  type SecretSantaView,
  secretSanta,
} from "./definition.ts"
import { SECRET_SANTA_PATH } from "./page.tsx"

// ---- admin -------------------------------------------------------------------------------

function Editor({
  config,
  onChange,
}: {
  config: SecretSantaConfig
  onChange: (c: SecretSantaConfig) => void
}) {
  const set = (patch: Partial<SecretSantaConfig>) => onChange({ ...config, ...patch })
  const setGadget = (patch: Partial<SecretSantaConfig["gadget"]>) =>
    set({ gadget: { ...config.gadget, ...patch } })
  const t = useT()
  const when = t({ it: "Data e ora, nel tuo fuso orario.", en: "Date and time, your time zone." })
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        {t({
          it: 'Il Secret Santa non va mai sul palco e non dà punti: compare nella home di chi ha fatto l\'accesso (solo i Soci, con "Solo Soci" acceso) finché non lo nascondi. I regali si consegnano di persona.',
          en: 'Secret Santa never goes on stage and never scores points: it shows up on the home page for anyone signed in (only Soci with "Soci only" on) until you hide it. Gifts are handed over in person.',
        })}
      </p>
      <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
        <Toggle
          label={t({ it: "Mostra nella home", en: "Show on the home page" })}
          checked={config.visible}
          onChange={(visible) => set({ visible })}
        />
        <Toggle
          label={t({ it: "Iscrizioni aperte", en: "Sign-ups open" })}
          hint={t({
            it: "Spegnilo per chiuderle prima. Si chiudono comunque alla data qui sotto e con l'estrazione.",
            en: "Turn it off to close them early. They also close at the date below and with the draw.",
          })}
          checked={config.signupsOpen}
          onChange={(signupsOpen) => set({ signupsOpen })}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label={t({ it: "Chiusura iscrizioni", en: "Sign-ups close" })}
          hint={`${when} ${t({ it: "Vuoto: solo a mano.", en: "Empty: only by hand." })}`}
        >
          <Input
            type="datetime-local"
            value={toLocalInput(config.signupsCloseAt)}
            onChange={(e) => set({ signupsCloseAt: fromLocalInput(e.target.value) })}
          />
        </Field>
        <Field
          label={t({ it: "Estrazione automatica", en: "Automatic gift draw" })}
          hint={`${when} ${t({ it: "Vuoto: a mano.", en: "Empty: by hand." })}`}
        >
          <Input
            type="datetime-local"
            value={toLocalInput(config.drawAt)}
            onChange={(e) => set({ drawAt: fromLocalInput(e.target.value) })}
          />
        </Field>
      </div>
      <Field
        label={t({ it: "Invio email dell'estrazione", en: "Draw emails go out" })}
        hint={t({
          it: "Fino a questo momento gli abbinamenti sono una bozza: solo gli admin li vedono e possono modificarli, senza mandare email. Vuoto: le email partono subito dopo l'estrazione.",
          en: "Until then the pairings are a draft: only admins see and can change them, and no email goes out. Empty: emails go out right after the draw.",
        })}
      >
        <Input
          type="datetime-local"
          value={toLocalInput(config.revealAt)}
          onChange={(e) => set({ revealAt: fromLocalInput(e.target.value) })}
        />
      </Field>
      <Field
        label={t({ it: "Conferma del regalo entro", en: "Gift confirmation due" })}
        hint={t({
          it: "Alla scadenza mandiamo l'ultimo avviso; chi non ha confermato viene tolto alla mezzanotte italiana dello stesso giorno. Vuoto: nessuna rimozione automatica.",
          en: "At the deadline we send a last reminder; whoever has not confirmed is removed at midnight Italian time that day. Empty: nobody is removed automatically.",
        })}
      >
        <Input
          type="datetime-local"
          value={toLocalInput(config.confirmationDueAt)}
          onChange={(e) => set({ confirmationDueAt: fromLocalInput(e.target.value) })}
        />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label={t({ it: "Scambio dei regali", en: "Gift exchange" })}
          hint={t({ it: "Quando e dove, di persona.", en: "When and where, in person." })}
        >
          <Input
            value={config.exchange}
            placeholder={t({ it: "19 dicembre, ore 18, aula studio", en: "19 December, 6 pm, study room" })}
            maxLength={200}
            onChange={(e) => set({ exchange: e.target.value })}
          />
        </Field>
        <Field
          label={t({ it: "Budget", en: "Budget" })}
          hint={t({ it: "Per esempio: circa 10 €", en: "e.g. around €10" })}
        >
          <Input value={config.budget} maxLength={60} onChange={(e) => set({ budget: e.target.value })} />
        </Field>
      </div>
      <hr className="border-t border-slate-200/80" />
      <Toggle
        label={t({ it: `Raccogli adesioni per ${GADGET_NAME}`, en: `Collect sign-ups for ${GADGET_NAME}` })}
        hint={t({
          it: "Per ora raccogliamo solo le adesioni al gadget. L'estrazione è sospesa.",
          en: "For now only gadget sign-ups are collected. The draw is on hold.",
        })}
        checked={config.gadget.enabled}
        onChange={(enabled) => setGadget({ enabled })}
      />
    </div>
  )
}

/** `<input type="datetime-local">` speaks local time without a zone; the config stores ISO instants. */
function toLocalInput(iso: string) {
  if (!iso) return ""
  const date = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function fromLocalInput(value: string) {
  return value ? new Date(value).toISOString() : ""
}

function Results({ config, results }: { config: SecretSantaConfig; results: SecretSantaResults }) {
  const t = useT()
  return (
    <ul className="space-y-1 text-sm">
      <li>{t({ it: `${results.participants} iscritti`, en: `${results.participants} signed up` })}</li>
      <li>
        {results.drawn
          ? t({ it: "Estrazione fatta", en: "Gift draw done" })
          : t({ it: "Estrazione non ancora fatta", en: "Gift draw not done yet" })}
      </li>
      {config.gadget.enabled && (
        <li>
          {t({
            it: `${results.gadgetEntries} adesioni al gadget`,
            en: `${results.gadgetEntries} gadget sign-ups`,
          })}
        </li>
      )}
    </ul>
  )
}

/** Shown only if an admin puts it on stage anyway: everything happens on the home page. */
function Audience() {
  return (
    <p className="text-center font-headline text-slate-600">
      Il Secret Santa ha una pagina tutta sua:{" "}
      <Link href={SECRET_SANTA_PATH} className="font-medium text-pn underline underline-offset-4">
        aprila qui
      </Link>
    </p>
  )
}

export const secretSantaUI = defineActivityUI({
  definition: secretSanta,
  Editor,
  Audience,
  Results,
  Admin: SecretSantaAdmin,
})

// ---- home page ---------------------------------------------------------------------------

/** Every visible Secret Santa for whoever is signed in; `null` while loading. */
export function useSecretSantas(): SecretSantaView[] | null {
  const list = useApi<SecretSantaView[]>("/api/secret-santa")
  return list.data ?? (list.loading ? null : [])
}

/** Festive invitations stay full-size even while another activity is open. */
export function SecretSantaTeasers({ santas }: { santas: SecretSantaView[] }) {
  return (
    <div className="space-y-4">
      {santas.map((santa) => (
        <Link
          key={santa.id}
          href={SECRET_SANTA_PATH}
          className="animate-pop-in group relative block overflow-hidden rounded-[20px] border-[1.5px] border-white bg-white px-5 pt-12 pb-5 shadow-[0_30px_60px_-36px_rgb(17_86_174/0.45)] transition active:scale-[0.98]"
          style={{ color: XMAS.navy }}
        >
          <StringLights className="absolute inset-x-0 top-0" />
          <Snowfall fixed={false} />
          <span className="relative flex items-center gap-4">
            <TreeIllustration className="h-20 w-16 shrink-0" />
            <span className="min-w-0 flex-1">
              <span
                className="block text-xs font-semibold tracking-[0.25em] uppercase"
                style={{ color: XMAS.blue }}
              >
                Secret Santa
              </span>
              <span className="block text-xl font-semibold tracking-tight text-balance">{santa.title}</span>
              <span className="mt-1 block text-sm" style={{ color: XMAS.muted }}>
                {teaserStatus(santa)}
              </span>
            </span>
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-200 ease-out group-hover:translate-x-1"
              style={{ background: XMAS.blue }}
            >
              <ArrowIcon className="size-5" />
            </span>
          </span>
        </Link>
      ))}
    </div>
  )
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function teaserStatus(santa: SecretSantaView) {
  if (santa.removed) return "Sei stato rimosso per mancata conferma del regalo"
  if (!santa.entry)
    return santa.canJoin ? "Scrivi la tua letterina per partecipare" : "Le iscrizioni sono chiuse"
  if (!santa.drawn) return "Ci sei! In attesa dell'estrazione"
  if (santa.match) return "Estrazione fatta: apri la tua lettera dorata"
  return "Apri per le novità sul tuo abbinamento"
}
