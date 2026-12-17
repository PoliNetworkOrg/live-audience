import { type ClipboardEvent, type KeyboardEvent, useRef, useState } from "react"
import { useT } from "../i18n.tsx"
import { Icon } from "../icons.tsx"
import { cx } from "../ui.tsx"
import { splitEmails } from "./emails.ts"

/**
 * Email addresses as tags: type one and press space, comma or Enter and it becomes a tag. Pasting a
 * list (one per line, or copied from a mail client) adds them all. What is not an email stays in
 * the field, with a note, until it is fixed or deleted.
 */
export function EmailTags({
  id,
  value,
  onChange,
  placeholder,
}: {
  /** For the label: `<Field htmlFor={id}>`. */
  id: string
  value: string[]
  onChange: (emails: string[]) => void
  placeholder?: string
}) {
  const t = useT()
  const input = useRef<HTMLInputElement>(null)
  const [text, setText] = useState("")
  const [invalid, setInvalid] = useState<string[]>([])

  /** Turns the addresses in `typed` into tags and leaves the rest in the field. */
  const commit = (typed: string, keepTail = false) => {
    // While typing, the last word may still be growing: only what precedes a separator is done.
    const tail = keepTail ? (typed.match(/[^\s,;]*$/)?.[0] ?? "") : ""
    const done = typed.slice(0, typed.length - tail.length)
    const { emails, rest } = splitEmails(done)
    const added = emails.filter((email) => !value.includes(email))
    if (added.length) onChange([...value, ...added])
    // While typing, a name before an address ("Mario Rossi <…") is not a mistake yet.
    if (!keepTail || rest.length === 0) setInvalid(rest)
    const kept = rest.join(" ")
    setText(keepTail ? (kept ? `${kept} ${tail}` : tail) : kept)
  }

  const remove = (email: string) => {
    onChange(value.filter((other) => other !== email))
    input.current?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault()
      commit(text)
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
    commit(`${text.slice(0, start)} ${pasted} ${text.slice(end)}`)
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
          onChange={(event) => {
            const typed = event.target.value
            if (/[\s,;]/.test(typed)) commit(typed, true)
            else {
              setText(typed)
              if (invalid.length && !typed) setInvalid([])
            }
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => text.trim() && commit(text)}
          className="min-w-[12rem] flex-1 bg-transparent px-1 py-1 text-base text-slate-900 outline-none placeholder:text-slate-400 sm:text-sm"
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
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
                )
                  onChange([])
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
