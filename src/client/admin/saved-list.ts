import { useEffect, useState } from "react"
import { sameList } from "../../shared/theme-calendar.ts"
import { api } from "../api.ts"
import type { Text } from "../i18n.tsx"
import { shortId } from "../ui.tsx"

/** A row being edited, with a key of its own so rows keep their focus while they move. */
export type Keyed<T> = T & { key: string }

const withKeys = <T extends object>(items: T[]): Keyed<T>[] =>
  items.map((item) => ({ ...item, key: shortId() }))
const withoutKeys = <T extends object>(rows: Keyed<T>[]): T[] =>
  rows.map(({ key: _, ...item }) => item as unknown as T)

/**
 * An ordered list kept on the server and edited here (the automatic calendar, the feast-day
 * wishes): `GET` loads `{ [field]: items, custom }`, `PUT` saves the draft and `DELETE` brings the
 * default back. Both send the list this editor started from, so the server refuses them if
 * another admin changed it meanwhile.
 */
export function useSavedList<T extends object>(
  url: string,
  field: string,
  messages: { load: Text; save: Text; reset: Text },
  onSaved: () => void,
) {
  type Saved = { items: T[]; custom: boolean }
  const [saved, setSaved] = useState<Saved | null>(null)
  const [rows, setRows] = useState<Keyed<T>[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Text | null>(null)
  const read = (answer: Record<string, unknown>): Saved => ({
    items: answer[field] as T[],
    custom: answer.custom === true,
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies: loaded once; the messages are constants.
  useEffect(() => {
    let cancelled = false
    api<Record<string, unknown>>(url)
      .then((answer) => {
        if (cancelled) return
        const list = read(answer)
        setSaved(list)
        setRows(withKeys(list.items))
      })
      .catch(() => !cancelled && setError(messages.load))
    return () => {
      cancelled = true
    }
  }, [url])

  const draft = withoutKeys(rows)
  const changed = saved !== null && !sameList(draft, saved.items)

  const send = async (method: "PUT" | "DELETE", body: Record<string, unknown>, failure: Text) => {
    setBusy(true)
    setError(null)
    try {
      const list = read(await api<Record<string, unknown>>(url, { method, body }))
      setSaved(list)
      setRows(withKeys(list.items))
      onSaved()
    } catch (e) {
      // The server answers in English: say it in the admin's language, its words in brackets.
      const detail = e instanceof Error && e.message ? ` (${e.message})` : ""
      setError({ it: `${failure.it}${detail}`, en: `${failure.en}${detail}` })
    } finally {
      setBusy(false)
    }
  }

  return {
    saved,
    rows,
    draft,
    changed,
    busy,
    error,
    save: () => send("PUT", { [field]: draft, previous: saved?.items }, messages.save),
    reset: () => send("DELETE", { previous: saved?.items }, messages.reset),
    discard: () => saved && setRows(withKeys(saved.items)),
    update: (key: string, next: T) =>
      setRows((current) => current.map((row) => (row.key === key ? { ...next, key } : row))),
    move: (index: number, by: number) =>
      setRows((current) => {
        const next = [...current]
        const [row] = next.splice(index, 1)
        if (row) next.splice(index + by, 0, row)
        return next
      }),
    remove: (key: string) => setRows((current) => current.filter((row) => row.key !== key)),
    add: (item: T) => setRows((current) => [...current, { ...item, key: shortId() }]),
  }
}
