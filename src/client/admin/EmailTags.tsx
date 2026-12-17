import {
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { cx } from "../ui.tsx"
import { splitEmails } from "./emails.ts"

const SEPARATOR = /[\s,;]$/

/**
 * Email addresses as tags: type one and press space, comma or Enter and it becomes a tag. Pasting a
 * list (one per line, or copied from a mail client) adds them all. What is not an email stays in
 * the field, with a note, until it is fixed or deleted.
 */
export function EmailTags({
  id,
  value,
  onChange,
  onPendingChange,
  placeholder,
}: {
  /** For the label: `<Field htmlFor={id}>`. */
  id: string
  value: string[]
  onChange: (emails: string[]) => void
  /** Whether text that is not a tag yet sits in the field: saving now would leave it out. */
  onPendingChange?: (pending: boolean) => void
  placeholder?: string
}) {
  const t = useT()
  const input = useRef<HTMLInputElement>(null)
  const [text, setTextState] = useState("")
  // Told in the same update as the text, so a click on Save right after leaving the field sees it.
  const setText = (next: string) => {
    setTextState(next)
    onPendingChange?.(next.trim() !== "")
  }
  const [invalid, setInvalid] = useState<string[]>([])
  // Where the caret goes after the field is rewritten, so typing in the middle stays in place.
  const caret = useRef<number | null>(null)
  const noteId = `${id}-note`
  const [announcement, setAnnouncement] = useState("")

  useLayoutEffect(() => {
    if (caret.current !== null && input.current && document.activeElement === input.current) {
      input.current.setSelectionRange(caret.current, caret.current)
    }
    caret.current = null
  })

  const pending = text.trim() !== ""

  /** Adds the addresses found in `done` as tags; returns what was not an address. */
  const take = (done: string) => {
    const { emails, rest } = splitEmails(done)
    const added = emails.filter((email) => !value.includes(email))
    if (added.length) {
      onChange([...value, ...added])
      setAnnouncement(
        added.length === 1
          ? t({ it: `Aggiunta ${added[0]}`, en: `Added ${added[0]}` })
          : t({ it: `Aggiunte ${added.length} email`, en: `Added ${added.length} emails` }),
      )
    }
    return rest
  }

  /** Enter, blur, paste: everything in the field is done. */
  const commitAll = (typed: string) => {
    const rest = take(typed)
    setInvalid(rest)
    setText(rest.join(" "))
  }

  const onInput = (event: ChangeEvent<HTMLInputElement>) => {
    const typed = event.target.value
    const at = event.target.selectionStart ?? typed.length
    const before = typed.slice(0, at)
    // Typing fixes a mistake: the note comes back only at the next Enter or when leaving the field.
    setInvalid([])
    // A separator just typed closes the word before it; the text after the caret stays as it is.
    // (Phone keyboards often send no key events, so this works from the text alone.)
    if (!SEPARATOR.test(before)) {
      setText(typed)
      return
    }
    // Words that are not an address yet (a name before "<…", a typo) stay, to be fixed or completed.
    const kept = take(before).join(" ")
    const head = kept ? `${kept} ` : ""
    const after = typed.slice(at).replace(/^[\s,;]+/, "")
    caret.current = head.length
    setText(head + after)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter that confirms a suggestion of an input method is not ours.
    if (event.nativeEvent.isComposing) return
    if (event.key === "Enter") {
      event.preventDefault()
      commitAll(text)
    } else if (event.key === "Backspace" && text === "" && value.length) {
      // Back over the last tag: it comes back as text, to fix a typo.
      event.preventDefault()
      const last = value[value.length - 1] as string
      onChange(value.slice(0, -1))
      setText(last)
    }
  }

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text")
    if (!/[\s,;<]/.test(pasted)) return
    event.preventDefault()
    const target = event.currentTarget
    const start = target.selectionStart ?? text.length
    const end = target.selectionEnd ?? text.length
    commitAll(`${text.slice(0, start)} ${pasted} ${text.slice(end)}`)
  }

  const remove = (email: string) => {
    onChange(value.filter((other) => other !== email))
    setAnnouncement(t({ it: `Tolta ${email}`, en: `Removed ${email}` }))
    input.current?.focus()
  }

  return (
    <div className="space-y-1.5">
      {/* Clicking anywhere in the box types in it. */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the input inside is the keyboard target */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the input inside handles the keyboard */}
      <div
        onClick={() => input.current?.focus()}
        className={cx(
          "flex max-h-56 w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 overflow-y-auto rounded-xl border-[1.5px] bg-white px-2 py-1.5 shadow-[inset_0_1px_2px_rgb(17_86_174/0.06)] transition focus-within:ring-4",
          invalid.length
            ? "border-rose-300 focus-within:border-rose-400 focus-within:ring-rose-400/20"
            : "border-slate-200 hover:border-slate-300 focus-within:border-blue-400 focus-within:ring-blue-400/20",
        )}
      >
        {value.map((email) => (
          <span
            key={email}
            className="inline-flex max-w-full items-center gap-1 rounded-full bg-pn/10 py-0.5 pr-1 pl-2.5 text-sm text-pn-deep"
          >
            <span className="truncate">{email}</span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                remove(email)
              }}
              aria-label={t({ it: `Togli ${email}`, en: `Remove ${email}` })}
              className="grid size-5 shrink-0 place-items-center rounded-full text-pn/70 hover:bg-pn/15 hover:text-pn-deep focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:outline-none [&>svg]:size-3.5"
            >
              <Icon name="x" />
            </button>
          </span>
        ))}
        <input
          ref={input}
          id={id}
          type="text"
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={text}
          placeholder={value.length ? "" : placeholder}
          aria-invalid={invalid.length > 0}
          aria-describedby={noteId}
          onChange={onInput}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => pending && commitAll(text)}
          className="min-w-[12rem] flex-1 bg-transparent px-1 py-1 text-base text-slate-900 outline-none placeholder:text-slate-400 sm:text-sm"
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <div id={noteId} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        {invalid.length > 0 && (
          <span className="text-rose-600">
            {t({
              it: `Non sembra un'email: ${invalid.join(", ")}`,
              en: `Not an email: ${invalid.join(", ")}`,
            })}
          </span>
        )}
        {value.length > 0 && (
          <>
            <span className="text-slate-500">
              {value.length === 1
                ? t({ it: "1 email", en: "1 email" })
                : t({ it: `${value.length} email`, en: `${value.length} emails` })}
            </span>
            <button
              type="button"
              onClick={() => {
                if (
                  value.length < 5 ||
                  confirm(
                    t({
                      it: `Togliere tutte le ${value.length} email?`,
                      en: `Remove all ${value.length} emails?`,
                    }),
                  )
                ) {
                  onChange([])
                  setAnnouncement(t({ it: "Tolte tutte le email", en: "Removed all emails" }))
                  input.current?.focus()
                }
              }}
              className="text-pn hover:underline"
            >
              {t({ it: "Togli tutte", en: "Remove all" })}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
